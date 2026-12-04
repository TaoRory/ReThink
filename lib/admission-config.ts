/**
 * The Admission — the facts about "now" that the page depends on.
 * Opening ticket sales = fill in the TBD fields below, set `status: "open"`,
 * and set NEXT_PUBLIC_ADM_FORM_URL on Vercel (see docs/admission-tickets.md).
 *
 * Nothing here may be guessed: a field the organisers have not confirmed stays
 * `null` and the page shows "to be announced".
 */

export type SaleStatus = "soon" | "open" | "soldout" | "closed";

export type TicketTier = {
  id: string;
  name: { vi: string; en: string };
  note: { vi: string; en: string };
  /** VND per seat */
  price: number;
  /** total seats of this tier; the sheet script enforces it */
  capacity: number;
  /** cheaper price per seat when one order takes at least `minQty` seats */
  combo?: { minQty: number; price: number };
};

/** price per seat for an order of `qty` seats */
export function unitPrice(tier: TicketTier, qty: number): number {
  return tier.combo && qty >= tier.combo.minQty ? tier.combo.price : tier.price;
}

export type BankAccount = {
  /** VietQR bank BIN, e.g. "970422" for MB Bank */
  bin: string;
  bankName: string;
  account: string;
  /** account holder's name; the row is left out of the payment panel while it is empty */
  holder?: string;
};

export const ADMISSION = {
  status: "open" as SaleStatus,

  /** ISO date; `dateTentative` shows "(dự kiến)" next to it */
  date: "2026-12-18",
  /* confirmed by the owner on 04/12/2026 */
  dateTentative: false,
  /**
   * Length in minutes. The organisers' feedback of 29/11/2026 says it changed
   * from the brief's 90 and the new figure is still to come: while null, no
   * length is shown anywhere. Set the number and it appears on the Jury Card,
   * the ticket and the figures of the summons.
   */
  durationMin: null as number | null,

  /** from the owner, 01/12/2026 */
  time: "17:30 – 19:00" as string | null,
  venue: { vi: "Student Hub VinUniversity", en: "Student Hub, VinUniversity" } as { vi: string; en: string } | null,

  /**
   * One ticket type, from the owner (30/11/2026): 50.000đ, 50 tickets.
   * Keep in step with TIERS in docs/admission-sheet.gs — that script is what
   * charges and stops overselling.
   */
  tiers: [
    {
      id: "standard",
      name: { vi: "Vé tham dự", en: "Admission ticket" },
      note: { vi: "", en: "" },
      price: 50000,
      capacity: 50,
      // owner, 02/12/2026: "combo 3" — 45.000đ a seat from 3 seats in one order (confirmed 03/12: 3 or more)
      combo: { minQty: 3, price: 45000 },
    },
  ] as TicketTier[],
  maxPerOrder: 4,

  /** the account buyers transfer to; the QR is built from it on the page */
  /**
   * Techcombank, read from the owner's own VietQR image (01/12/2026): BIN 970407,
   * account 6818687068. The holder's name is not in that QR; add `holder` when
   * the owner sends it.
   */
  bank: { bin: "970407", bankName: "Techcombank", account: "6818687068" } as BankAccount | null,
};

/** the Apps Script web app that records orders (docs/admission-sheet.gs) */
export const ADM_FORM_URL = process.env.NEXT_PUBLIC_ADM_FORM_URL ?? "";

/** "18/12/2026" or "18 Dec 2026" */
export function admissionDate(locale: "vi" | "en"): string {
  const [y, m, d] = ADMISSION.date.split("-").map(Number);
  if (locale === "vi") return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${MON[m - 1]} ${y}`;
}

export function vnd(n: number): string {
  return n.toLocaleString("vi-VN") + "đ";
}
