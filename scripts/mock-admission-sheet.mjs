/*
 * Local stand-in for docs/admission-sheet.gs, so the ticket flow can be tested
 * without writing to the real Sheet. Same API, in memory, CORS open.
 *   node scripts/mock-admission-sheet.mjs [port=4011]
 * Build the site against it:
 *   NEXT_PUBLIC_ADM_FORM_URL=http://localhost:4011 npm run build
 * (and give lib/admission-config.ts a test tier + bank, locally only).
 * GET /orders lists what was "written".
 */
import http from "node:http";
import { createHash } from "node:crypto";

const PORT = Number(process.argv[2] || 4011);
const TIERS = { standard: { price: 50000, capacity: 50, combo: { minQty: 3, price: 45000 } } };
const MAX_PER_ORDER = 10;
// same as PROMOS in docs/admission-sheet.gs: SHA-256 of the code in capitals → price per seat
const PROMOS = { "29115a2504ccd783d87c17b819091ffffff4a089dce523000dbc3c65b6ec79d2": 45000 };
const hash = (c) => createHash("sha256").update(c, "utf8").digest("hex");
const EMAIL_RE = /^[^\s@,;<>()]+@[^\s@,;<>()]+\.[a-z]{2,}$/i;
const PHONE_RE = /^0(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-46-9])\d{7}$/;
const orders = [];

const left = () =>
  Object.fromEntries(
    Object.entries(TIERS).map(([id, t]) => [
      id,
      t.capacity - orders.filter((o) => o.tier === id && o.status !== "cancelled").reduce((a, o) => a + o.qty, 0),
    ]),
  );

const send = (res, obj) => {
  res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
  res.end(JSON.stringify(obj));
};

http
  .createServer((req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (req.method === "GET" && url.searchParams.get("action") === "availability") return send(res, { ok: true, v: 3, open: true, left: left() });
    if (req.method === "GET" && url.pathname === "/orders") return send(res, orders);
    if (req.method === "POST") {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        // a little latency, like the real script
        setTimeout(() => {
          try {
            const d = JSON.parse(body);
            if (d.action === "proof") {
              const o = orders.find((x) => x.order === d.order && x.email === String(d.email || "").toLowerCase() && x.status !== "cancelled");
              if (!d.proof?.data) return send(res, { ok: false, error: "proof" });
              if (d.proof.data.length > 1500000) return send(res, { ok: false, error: "proof_big" });
              if (!/^image\/(jpeg|png)$/.test(d.proof.mime)) return send(res, { ok: false, error: "proof_type" });
              if (!o) return send(res, { ok: false, error: "not_found" });
              o.proof = { mime: d.proof.mime, kb: Math.round(d.proof.data.length / 1024), head: d.proof.data.slice(0, 8) };
              return send(res, { ok: true });
            }
            if (d.website) return send(res, { ok: false, error: "bad_request" });
            const tier = TIERS[d.tier];
            const qty = Number(d.qty);
            if (!tier || !Number.isInteger(qty) || qty < 1 || qty > MAX_PER_ORDER || !String(d.name || "").trim()) return send(res, { ok: false, error: "bad_request" });
            const email = String(d.email || "").toLowerCase();
            if (!EMAIL_RE.test(email)) return send(res, { ok: false, error: "email" });
            if (!PHONE_RE.test(String(d.phone || ""))) return send(res, { ok: false, error: "phone" });
            const promo = String(d.promo || "").trim().toUpperCase();
            const promoPrice = promo ? PROMOS[hash(promo)] : null;
            if (promo && !promoPrice) return send(res, { ok: false, error: "promo" });
            if (orders.some((o) => o.email === email && o.status === "pending")) return send(res, { ok: false, error: "pending" });
            const l = left();
            if (l[d.tier] < qty) return send(res, { ok: false, error: "soldout", left: l });
            const order = "ADM" + String(orders.length + 1).padStart(4, "0");
            let unit = tier.price;
            if (tier.combo && qty >= tier.combo.minQty) unit = Math.min(unit, tier.combo.price);
            if (promoPrice) unit = Math.min(unit, promoPrice);
            orders.push({ order, tier: d.tier, qty, email, name: d.name, school: d.school, phone: d.phone, promo, status: "pending", unit, amount: unit * qty });
            send(res, { ok: true, order, amount: unit * qty });
          } catch {
            send(res, { ok: false, error: "bad_request" });
          }
        }, 400);
      });
      return;
    }
    send(res, { ok: true });
  })
  .listen(PORT, () => console.log(`mock admission sheet on http://localhost:${PORT}`));
