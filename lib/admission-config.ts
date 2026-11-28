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
};

export type BankAccount = {
  /** VietQR bank BIN, e.g. "970422" for MB Bank */
  bin: string;
  bankName: string;
  account: string;
  holder: string;
};

export const ADMISSION = {
  status: "soon" as SaleStatus,

  /** ISO date; `dateTentative` shows "(dự kiến)" next to it */
  date: "2026-12-19",
  dateTentative: true,
  /** from the event brief: 90 minutes */
  durationMin: 90,

  /** "18:30" once confirmed */
  time: null as string | null,
  venue: null as { vi: string; en: string } | null,

  /** filled in when prices are decided; the ticket section lists these */
  tiers: [] as TicketTier[],
  maxPerOrder: 4,

  /** the account buyers transfer to; the QR is built from it on the page */
  bank: null as BankAccount | null,
};

/** the Apps Script web app that records orders (docs/admission-sheet.gs) */
export const ADM_FORM_URL = process.env.NEXT_PUBLIC_ADM_FORM_URL ?? "";

/** "19/12/2026" or "19 Dec 2026" */
export function admissionDate(locale: "vi" | "en"): string {
  const [y, m, d] = ADMISSION.date.split("-").map(Number);
  if (locale === "vi") return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${MON[m - 1]} ${y}`;
}

export function vnd(n: number): string {
  return n.toLocaleString("vi-VN") + "đ";
}
