/**
 * VietQR (NAPAS 247, EMVCo merchant-presented QR) payload, built in the
 * browser — no external QR service sees the order. A banking app that scans
 * it fills in the receiving account, the amount and the transfer memo.
 *
 * Layout (each field is ID + 2-digit length + value):
 *   00 "01"                 payload format
 *   01 "12"                 dynamic QR (one-off amount)  ("11" = static)
 *   38 [ 00 "A000000727"    NAPAS GUID
 *        01 [ 00 bank BIN, 01 account number ]
 *        02 "QRIBFTTA" ]    transfer to an account
 *   53 "704"                currency VND
 *   54 amount               (whole đồng)
 *   58 "VN"                 country
 *   62 [ 08 memo ]          purpose of transaction = the transfer content
 *   63 CRC16-CCITT-FALSE of everything before it, "6304" included
 */

const tlv = (id: string, value: string) => `${id}${String(value.length).padStart(2, "0")}${value}`;

/** CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF), as 4 upper-case hex digits */
export function crc16(s: string): string {
  let crc = 0xffff;
  for (let i = 0; i < s.length; i++) {
    crc ^= s.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/** banks accept A–Z, 0–9 and spaces in the memo; keep it short */
export function cleanMemo(memo: string): string {
  return memo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "D")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 25);
}

export function vietQrPayload(p: { bin: string; account: string; amount?: number; memo?: string }): string {
  const bin = p.bin.replace(/\D/g, "");
  const account = p.account.replace(/[^0-9A-Za-z]/g, "");
  const merchant = tlv("00", "A000000727") + tlv("01", tlv("00", bin) + tlv("01", account)) + tlv("02", "QRIBFTTA");
  const amount = p.amount && p.amount > 0 ? String(Math.round(p.amount)) : "";
  const memo = p.memo ? cleanMemo(p.memo) : "";
  let s =
    tlv("00", "01") +
    tlv("01", amount ? "12" : "11") +
    tlv("38", merchant) +
    tlv("53", "704") +
    (amount ? tlv("54", amount) : "") +
    tlv("58", "VN") +
    (memo ? tlv("62", tlv("08", memo)) : "");
  s += "6304";
  return s + crc16(s);
}
