/**
 * The Admission — ticket orders → Google Sheet, and ticket emails.
 * Paste this whole file into the Apps Script project attached to the Sheet
 * (Extensions → Apps Script), run `setup` once, deploy as a Web app.
 * Steps and daily use: docs/admission-tickets.md
 *
 * GET  ?action=availability
 *   → {ok:true, v:3, open:true|false, left:{<tier id>: seats left}}
 * POST (body = JSON, sent as text/plain by the page)
 *   {tier, qty, name, school, email, phone, promo, website, locale, at}
 *   → {ok:true, order:"ADM0007", amount:300000}
 *   | {ok:false, error:"soldout", left:{...}} | "closed" | "email" | "phone"
 *   | "pending" (this email already has an unpaid order) | "promo" (unknown code)
 *   | "bad_request"
 *   {action:"proof", order, email, proof:{mime, data(base64)}}
 *   → {ok:true} | {ok:false, error:"not_found" | "proof" | "proof_big" | "proof_type"}
 *   The picture is saved in a private Drive folder of this account and shown in
 *   a cell of the order's row.
 *
 * Seats: an order holds its seats from the moment it is written ("Chờ
 * thanh toán") until an organiser cancels it ("Đã huỷ"). A paid order keeps them.
 * Tickets: when an organiser sets "Trạng thái" to "Đã thanh toán", the
 * installable edit trigger made by `setup` gives the order one code per seat
 * (ADM-001, ADM-002, … one running number) and emails them. Menu
 * "The Admission → Gửi lại vé" re-sends the selected row.
 */

// Leave "" when this script was opened from the Sheet (Extensions → Apps Script).
const SHEET_ID = "";

// Pause sales here without touching the site (the page then says sales are paused).
const SALES_OPEN = true;

// Keep in step with lib/admission-config.ts → ADMISSION.tiers and maxPerOrder.
// The page shows these; THIS is what is charged and enforced.
const TIERS = {
  // combo: from `minQty` seats in one order, each seat costs combo.price
  standard: { name: "Vé tham dự", price: 50000, capacity: 50, combo: { minQty: 3, price: 45000 } },
};
const MAX_PER_ORDER = 10;

// Discount codes → price per seat. Keep in step with lib/admission-config.ts → promos.
// The repository is public, so a code is stored as the SHA-256 of the code in
// capitals, never as the code itself. To add one: run `promoHash` below from the
// editor with your code, copy the hash from the log, and add a line here.
const PROMOS = {
  // owner, 08/12/2026: 45.000đ a seat, any quantity
  "29115a2504ccd783d87c17b819091ffffff4a089dce523000dbc3c65b6ec79d2": 45000,
};

// Printed on the ticket email. Fill in when confirmed (empty = line left out).
const EVENT = {
  name: "The Admission — Interactive Social Court",
  date: "18/12/2026",
  time: "17:30 – 19:00",
  venue: "Student Hub VinUniversity",
  organiser: "ReThink — VinUniversity",
};

const TAB = "Đơn vé";
// New columns are only ever added at the END, so rows already in the sheet stay aligned.
// Do not insert, delete or reorder columns in the sheet.
const HEADERS = ["Thời gian đặt", "Mã đơn", "Hạng vé", "Số vé", "Đơn giá (đ)", "Tổng tiền (đ)", "Họ tên", "Email", "SĐT", "Trạng thái", "Mã vé", "Đã gửi vé lúc", "Ghi chú", "Trường / Đại học", "Link ảnh CK", "Ảnh chuyển khoản", "Mã giảm giá"];
const COL = { time: 1, order: 2, tier: 3, qty: 4, unit: 5, total: 6, name: 7, email: 8, phone: 9, status: 10, tickets: 11, sent: 12, note: 13, school: 14, proofLink: 15, proofImg: 16, promo: 17 };
const PROOF_FOLDER = "The Admission — ảnh chuyển khoản";
const MAX_PROOF_B64 = 1500000; // the page sends about 100–400 KB; this is a safety cap
const ST = { pending: "Chờ thanh toán", paid: "Đã thanh toán", cancelled: "Đã huỷ" };
const EMAIL_RE = /^[^\s@,;<>()]+@[^\s@,;<>()]+\.[a-z]{2,}$/i;

/* ---------------- helpers ---------------- */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// a cell starting with = + - @ would be run as a formula in Sheets
function safe_(v) {
  const s = String(v == null ? "" : v).trim().slice(0, 300);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function ss_() {
  return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function tab_() {
  const ss = ss_();
  let sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
    sh.setFrozenRows(1);
    // the status column is a dropdown, so "Đã thanh toán" is always spelled the same
    const rule = SpreadsheetApp.newDataValidation().requireValueInList([ST.pending, ST.paid, ST.cancelled], true).setAllowInvalid(false).build();
    sh.getRange(2, COL.status, sh.getMaxRows() - 1, 1).setDataValidation(rule);
    sh.getRange(2, COL.phone, sh.getMaxRows() - 1, 1).setNumberFormat("@"); // keep the leading 0
  }
  addMissingHeaders_(sh);
  return sh;
}

/** a tab made by an earlier version of this script gets the new columns at its end */
let headersChecked = false; // once per request: tab_() is called several times in one
function addMissingHeaders_(sh) {
  if (headersChecked) return;
  headersChecked = true;
  if (sh.getMaxColumns() < HEADERS.length) sh.insertColumnsAfter(sh.getMaxColumns(), HEADERS.length - sh.getMaxColumns());
  if (sh.getRange(1, HEADERS.length).getValue() === HEADERS[HEADERS.length - 1]) return;
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
  sh.setColumnWidth(COL.school, 180);
  sh.setColumnWidth(COL.proofImg, 160);
}

/** SHA-256 of the code in capitals, as hex */
function hash_(code) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(code).trim().toUpperCase(), Utilities.Charset.UTF_8)
    .map(function (b) {
      return ((b + 256) % 256).toString(16).padStart(2, "0");
    })
    .join("");
}

/** run from the editor to get the hash of a new code (change the text first) */
function promoHash() {
  Logger.log(hash_("MACUABAN"));
}

function proofFolder_() {
  const it = DriveApp.getFoldersByName(PROOF_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PROOF_FOLDER); // private: only this account can open it
}

function rows_() {
  const sh = tab_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, HEADERS.length).getDisplayValues();
}

function normalizePhone_(raw) {
  let d = String(raw || "").replace(/[\s.\-()]/g, "");
  if (d.indexOf("+84") === 0) d = "0" + d.slice(3);
  else if (d.indexOf("0084") === 0) d = "0" + d.slice(4);
  else if (d.indexOf("84") === 0 && d.length === 11) d = "0" + d.slice(2);
  return /^0(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-46-9])\d{7}$/.test(d) ? d : null;
}

/** seats still free per tier (pending + paid orders hold seats, cancelled ones do not) */
function left_() {
  const taken = {};
  rows_().forEach(function (r) {
    if (r[COL.status - 1] === ST.cancelled) return;
    const id = r[COL.tier - 1];
    taken[id] = (taken[id] || 0) + (Number(r[COL.qty - 1]) || 0);
  });
  const left = {};
  Object.keys(TIERS).forEach(function (id) {
    left[id] = Math.max(0, TIERS[id].capacity - (taken[id] || 0));
  });
  return left;
}

function nextOrder_() {
  let max = 0;
  rows_().forEach(function (r) {
    const m = /^ADM(\d+)$/.exec(r[COL.order - 1]);
    if (m) max = Math.max(max, Number(m[1]));
  });
  return "ADM" + String(max + 1).padStart(4, "0");
}

function nextTicketNumber_() {
  let max = 0;
  rows_().forEach(function (r) {
    String(r[COL.tickets - 1] || "").split(/[,\s]+/).forEach(function (code) {
      const m = /^ADM-(\d+)$/.exec(code);
      if (m) max = Math.max(max, Number(m[1]));
    });
  });
  return max + 1;
}

/* ---------------- web app ---------------- */

function doGet(e) {
  if (e && e.parameter && e.parameter.action === "availability") {
    return json_({ ok: true, v: 3, open: SALES_OPEN, left: left_() });
  }
  return json_({ ok: true });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // one writer at a time, so the seat check is honest
  try {
    const d = JSON.parse(e.postData.contents);
    // a proof can still be sent while sales are paused: it belongs to an order already placed
    if (d.action === "proof") return saveProof_(d);
    if (d.website) return json_({ ok: false, error: "bad_request" }); // honeypot filled = a bot
    if (!SALES_OPEN) return json_({ ok: false, error: "closed" });

    const tier = TIERS[d.tier];
    const qty = Number(d.qty);
    const name = String(d.name || "").trim();
    const email = String(d.email || "").trim().toLowerCase();
    if (!tier || qty !== Math.floor(qty) || qty < 1 || qty > MAX_PER_ORDER || !name || name.length > 120) {
      return json_({ ok: false, error: "bad_request" });
    }
    if (!EMAIL_RE.test(email)) return json_({ ok: false, error: "email" });
    const phone = normalizePhone_(d.phone);
    if (!phone) return json_({ ok: false, error: "phone" });
    const promo = String(d.promo || "").trim().toUpperCase().slice(0, 40);
    const promoPrice = promo ? PROMOS[hash_(promo)] : null;
    if (promo && !promoPrice) return json_({ ok: false, error: "promo" });

    // one unpaid order per email: stops one person (or a script) holding every seat
    const pending = rows_().some(function (r) {
      return r[COL.email - 1].toLowerCase() === email && r[COL.status - 1] === ST.pending;
    });
    if (pending) return json_({ ok: false, error: "pending" });

    const left = left_();
    if ((left[d.tier] || 0) < qty) return json_({ ok: false, error: "soldout", left: left });

    const order = nextOrder_();
    // the cheapest of list price, combo and code
    let unit = tier.price;
    if (tier.combo && qty >= tier.combo.minQty) unit = Math.min(unit, tier.combo.price);
    if (promoPrice) unit = Math.min(unit, promoPrice);
    const total = unit * qty;
    tab_().appendRow([
      new Date(),
      order,
      d.tier,
      qty,
      unit,
      total,
      safe_(name),
      safe_(email),
      phone, // the column is formatted as text (see tab_), so the leading 0 stays
      ST.pending,
      "",
      "",
      "",
      safe_(d.school),
      "",
      "",
      safe_(promo),
    ]);
    return json_({ ok: true, order: order, amount: total });
  } catch (err) {
    return json_({ ok: false, error: "bad_request" });
  } finally {
    lock.releaseLock();
  }
}

/* ---------------- proof of transfer ---------------- */

/** called from doPost, inside its lock. Only the person who knows both the order code and its email can attach a picture. */
function saveProof_(d) {
  const order = String(d.order || "").trim();
  const email = String(d.email || "").trim().toLowerCase();
  const proof = d.proof;
  if (!proof || !proof.data) return json_({ ok: false, error: "proof" });
  if (String(proof.data).length > MAX_PROOF_B64) return json_({ ok: false, error: "proof_big" });
  if (!/^image\/(jpeg|png)$/.test(String(proof.mime))) return json_({ ok: false, error: "proof_type" });

  let row = 0;
  rows_().forEach(function (r, i) {
    if (r[COL.order - 1] === order && r[COL.email - 1].toLowerCase() === email && r[COL.status - 1] !== ST.cancelled) row = i + 2;
  });
  if (!row) return json_({ ok: false, error: "not_found" });

  const sh = tab_();
  const ext = proof.mime === "image/png" ? "png" : "jpg";
  const stamp = Utilities.formatDate(new Date(), ss_().getSpreadsheetTimeZone(), "yyyyMMdd-HHmmss");
  const blob = Utilities.newBlob(Utilities.base64Decode(proof.data), proof.mime, order + " - " + stamp + "." + ext);
  const url = proofFolder_().createFile(blob).getUrl();
  sh.getRange(row, COL.proofLink).setFormula('=HYPERLINK("' + url + '","Mở ảnh")');
  try {
    // the picture itself, inside the cell (a data: URL, so the Drive file can stay private)
    const img = SpreadsheetApp.newCellImage()
      .setSourceUrl("data:" + proof.mime + ";base64," + proof.data)
      .setAltTextTitle("Ảnh chuyển khoản " + order)
      .build();
    sh.getRange(row, COL.proofImg).setValue(img);
    sh.setRowHeight(row, 160);
  } catch (imgErr) {
    /* the link in the column before still works */
  }
  return json_({ ok: true });
}

/* ---------------- tickets ---------------- */

/** installable "on edit" trigger (made by setup): paid → issue codes + email */
function onStatusEdit_(e) {
  const range = e && e.range;
  if (!range || range.getSheet().getName() !== TAB || range.getColumn() > COL.status || range.getLastColumn() < COL.status) return;
  for (let row = range.getRow(); row <= range.getLastRow(); row++) {
    if (row < 2) continue;
    const sh = range.getSheet();
    if (sh.getRange(row, COL.status).getValue() === ST.paid && !sh.getRange(row, COL.sent).getValue()) {
      issueAndSend_(row);
    }
  }
}

function issueAndSend_(row) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = tab_();
    const r = sh.getRange(row, 1, 1, HEADERS.length).getDisplayValues()[0];
    let codes = String(r[COL.tickets - 1] || "").split(/[,\s]+/).filter(Boolean);
    if (!codes.length) {
      let n = nextTicketNumber_();
      const qty = Number(r[COL.qty - 1]) || 1;
      for (let i = 0; i < qty; i++) codes.push("ADM-" + String(n++).padStart(3, "0"));
      sh.getRange(row, COL.tickets).setValue(codes.join(", "));
    }
    sendTickets_(r, codes);
    sh.getRange(row, COL.sent).setValue(new Date());
    sh.getRange(row, COL.note).setValue("");
  } catch (err) {
    tab_().getRange(row, COL.note).setValue("Lỗi gửi vé: " + err.message);
  } finally {
    lock.releaseLock();
  }
}

function esc_(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}

function sendTickets_(r, codes) {
  const name = r[COL.name - 1];
  const order = r[COL.order - 1];
  const tierName = (TIERS[r[COL.tier - 1]] || {}).name || r[COL.tier - 1];
  const facts = [
    ["Ngày / Date", EVENT.date],
    ["Giờ / Time", EVENT.time],
    ["Địa điểm / Venue", EVENT.venue],
    ["Hạng vé / Ticket", tierName],
  ].filter(function (f) {
    return f[1];
  });
  const card = function (code) {
    return (
      '<table role="presentation" width="100%" style="margin:14px 0;border-collapse:collapse;background:#0b0f55;border:1px solid #f7a6ff;border-radius:14px">' +
      '<tr><td style="padding:18px 20px;color:#eef0ff;font-family:Georgia,serif">' +
      '<div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#68dfff">Jury Card · The Admission</div>' +
      '<div style="font-size:30px;margin:6px 0 10px;color:#ffffff">' + esc_(code) + "</div>" +
      facts.map(function (f) {
        return '<div style="font-family:Arial,sans-serif;font-size:13px;color:#c9cdf5">' + esc_(f[0]) + ": <b style=\"color:#fff\">" + esc_(f[1]) + "</b></div>";
      }).join("") +
      "</td></tr></table>"
    );
  };
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1b1d3a;max-width:560px">' +
    "<p>Xin chào " + esc_(name) + ",</p>" +
    "<p>ReThink đã nhận thanh toán cho đơn <b>" + esc_(order) + "</b>. Dưới đây là " + codes.length + " vé của bạn cho <b>" + esc_(EVENT.name) + "</b>. Vui lòng xuất trình mã vé tại cửa.</p>" +
    '<p style="color:#555">We have received your payment for order <b>' + esc_(order) + "</b>. Your " + codes.length + " ticket(s) are below — please show the ticket code at the door.</p>" +
    codes.map(card).join("") +
    '<p style="color:#555;font-size:13px">' + esc_(EVENT.organiser) + "</p></div>";
  MailApp.sendEmail({
    to: r[COL.email - 1],
    subject: "Vé The Admission — " + order + " (" + codes.join(", ") + ")",
    htmlBody: html,
    name: "ReThink — The Admission",
  });
}

/* ---------------- setup & menu ---------------- */

/** run once from the editor: makes the tab and the "paid → email" trigger */
function setup() {
  tab_();
  proofFolder_(); // also makes Google ask for Drive permission now rather than on a buyer's upload
  const ss = ss_();
  const exists = ScriptApp.getProjectTriggers().some(function (t) {
    return t.getHandlerFunction() === "onStatusEdit_";
  });
  if (!exists) ScriptApp.newTrigger("onStatusEdit_").forSpreadsheet(ss).onEdit().create();
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("The Admission").addItem("Gửi lại vé (dòng đang chọn)", "resendSelected_").addToUi();
}

function resendSelected_() {
  const sh = SpreadsheetApp.getActiveSheet();
  const row = sh.getActiveRange().getRow();
  if (sh.getName() !== TAB || row < 2) return;
  if (sh.getRange(row, COL.status).getValue() !== ST.paid) {
    SpreadsheetApp.getUi().alert('Chỉ gửi vé cho đơn ở trạng thái "' + ST.paid + '".');
    return;
  }
  sh.getRange(row, COL.sent).setValue("");
  issueAndSend_(row);
}
