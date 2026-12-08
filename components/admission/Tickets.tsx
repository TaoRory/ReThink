"use client";

import Image from "next/image";
import qrcode from "qrcode-generator";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ADM_FORM_URL, ADMISSION, findPromo, unitPrice, vnd, type Promo } from "@/lib/admission-config";
import type { AdmissionCopy } from "@/lib/i18n-admission";
import { normalizePhone } from "@/lib/halloween-games";
import { vietQrPayload } from "@/lib/vietqr";
import { ProofUpload } from "./ProofUpload";

/**
 * Scene 8 — tickets. Sale model (docs/admission-tickets.md):
 *  1. pick a ticket type + number of seats, give name / school / email / phone
 *  2. the order is POSTed to the Google Apps Script (docs/admission-sheet.gs),
 *     which re-checks the price and the seats under a lock, writes a
 *     "waiting for payment" row and answers with an order code
 *  3. the page shows a VietQR with the amount and the order code as transfer
 *     note (built here, lib/vietqr.ts); after paying, the buyer uploads a
 *     screenshot, which the script puts in a cell of the order's row
 *  4. the organisers tick "paid" in the Sheet → the script emails the tickets.
 * Until ADMISSION.status is "open", the bank account and the script URL are
 * set, and at least one tier exists, this shows the "on sale soon" card.
 */

type Copy = AdmissionCopy["tickets"];
type Order = { order: string; amount: number; email: string; tier: string; qty: number; proofSent?: boolean };

const FACEBOOK = "https://www.facebook.com/rethink.vinuni";
const ORDER_KEY = "adm-order";
const EMAIL_RE = /^[^\s@,;<>()]+@[^\s@,;<>()]+\.[a-z]{2,}$/i;

/** what is printed on the ticket: [label, value] rows (date, length, time, venue) and the serial */
export type TicketFace = { rows: [string, string][]; serial: string };

export function Tickets({ copy, locale, face }: { copy: Copy; locale: "vi" | "en"; face: TicketFace }) {
  const open =
    ADMISSION.status === "open" && !!ADM_FORM_URL && ADMISSION.tiers.length > 0 && !!ADMISSION.bank;

  if (!open) {
    const label =
      ADMISSION.status === "soldout" ? copy.soldout : ADMISSION.status === "closed" ? copy.closed : copy.soonBadge;
    return (
      <div data-reveal>
        <div className="adm-ticket" data-tilt>
          {/* the KV on the ticket's face */}
          <div className="adm-ticket-art" aria-hidden="true">
            <Image src="/theadmission/avatar.webp" alt="" fill sizes="(min-width: 1024px) 360px, 100vw" className="object-cover object-[50%_52%]" />
            <span className="adm-ticket-admit">{copy.admit}</span>
          </div>

          <div className="adm-ticket-body">
            <p className="adm-kicker adm-kicker-rule">{copy.kicker}</p>
            <h2 className="adm-serif mt-4 text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05]">{copy.heading}</h2>
            <dl className="adm-ticket-rows">
              {face.rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {ADMISSION.status === "soon" && <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[color:var(--adm-text-2)]">{copy.soonBody}</p>}
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-solid mt-7">
              {copy.follow} ↗
            </a>
            {/* the state of the sale, stamped across the ticket */}
            <p className="adm-ticket-stamp">{label}</p>
          </div>

          <div className="adm-ticket-stub" aria-hidden="true">
            <span className="adm-ticket-stub-label">{copy.juror}</span>
            <span className="adm-barcode adm-barcode-v" />
            <span className="adm-ticket-stub-no">Nº {face.serial}</span>
          </div>
          <span className="adm-ticket-sheen" aria-hidden="true" />
        </div>
      </div>
    );
  }
  return <Sale copy={copy} locale={locale} />;
}

function Sale({ copy, locale }: { copy: Copy; locale: "vi" | "en" }) {
  const tiers = ADMISSION.tiers;
  const [tierId, setTierId] = useState(tiers[0].id);
  const [qty, setQty] = useState(1);
  const [left, setLeft] = useState<Record<string, number> | null>(null);
  const [leftFailed, setLeftFailed] = useState(false);
  const fetching = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [order, setOrder] = useState<Order | null>(null);
  // discount code: what is typed, and the code once it has been checked
  const [promoText, setPromoText] = useState("");
  const [promo, setPromo] = useState<(Promo & { code: string }) | null>(null);
  const [promoErr, setPromoErr] = useState(false);

  const tier = tiers.find((t) => t.id === tierId) ?? tiers[0];
  const leftFor = (id: string) => (left ? Math.max(0, left[id] ?? 0) : null);
  const maxQty = Math.max(1, Math.min(ADMISSION.maxPerOrder, leftFor(tier.id) ?? ADMISSION.maxPerOrder));

  const loadLeft = useCallback(async () => {
    if (fetching.current) return;
    fetching.current = true;
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 20000);
    try {
      const res = await fetch(`${ADM_FORM_URL}${ADM_FORM_URL.includes("?") ? "&" : "?"}action=availability`, {
        signal: stop.signal,
        cache: "no-store",
      });
      const json = await res.json();
      if (!json?.ok || !json.left) throw new Error("no counts");
      setLeft(json.left as Record<string, number>);
      setLeftFailed(false);
      // the organisers paused sales in the sheet script (SALES_OPEN = false)
      if (json.open === false) setErrors({ form: copy.errClosed });
    } catch {
      // keep the last numbers if we have them; the script still refuses an order that does not fit
      setLeftFailed(true);
    } finally {
      clearTimeout(timer);
      fetching.current = false;
    }
  }, [copy.errClosed]);

  // keep the meter honest: once a minute while the form is on screen and the tab
  // is in front, and again as soon as the visitor comes back to the tab
  useEffect(() => {
    const el = formRef.current;
    if (!el) return;
    let onScreen = false;
    const seen = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    seen.observe(el);
    const every = setInterval(() => {
      if (onScreen && document.visibilityState === "visible") void loadLeft();
    }, 60000);
    const back = () => {
      if (document.visibilityState === "visible") void loadLeft();
    };
    document.addEventListener("visibilitychange", back);
    return () => {
      seen.disconnect();
      clearInterval(every);
      document.removeEventListener("visibilitychange", back);
    };
  }, [loadLeft, order]);

  useEffect(() => {
    void loadLeft();
    try {
      const saved = localStorage.getItem(ORDER_KEY);
      if (saved) setOrder(JSON.parse(saved) as Order);
    } catch {}
  }, [loadLeft]);

  const total = unitPrice(tier, qty, promo) * qty;

  const applyPromo = async () => {
    const code = promoText.trim().toUpperCase();
    if (!code) return;
    const found = await findPromo(code);
    setPromo(found ? { ...found, code } : null);
    setPromoErr(!found);
  };
  const capacity = tiers.reduce((a, t) => a + t.capacity, 0);
  const remaining = left ? tiers.reduce((a, t) => a + Math.min(t.capacity, Math.max(0, left[t.id] ?? 0)), 0) : null;
  const soldOut = remaining === 0;

  // a smaller stock can make the chosen number too big
  useEffect(() => {
    if (qty > maxQty) setQty(maxQty);
  }, [qty, maxQty]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const errs: Record<string, string> = {};
    if (!v("name")) errs.name = copy.errRequired;
    if (!v("school")) errs.school = copy.errRequired;
    if (!v("email")) errs.email = copy.errRequired;
    else if (!EMAIL_RE.test(v("email"))) errs.email = copy.errEmail;
    const phone = normalizePhone(v("phone"));
    if (!v("phone")) errs.phone = copy.errRequired;
    else if (!phone) errs.phone = copy.errPhone;
    const available = leftFor(tier.id);
    if (available !== null && qty > available) errs.form = copy.errSoldNow;
    setErrors(errs);
    if (Object.keys(errs).length) return;

    // a code typed but not applied yet is checked now
    let usePromo = promo;
    if (!usePromo && promoText.trim()) {
      const code = promoText.trim().toUpperCase();
      const found = await findPromo(code);
      if (!found) {
        setPromoErr(true);
        return;
      }
      usePromo = { ...found, code };
      setPromo(usePromo);
    }

    setStatus("sending");
    try {
      const res = await fetch(ADM_FORM_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" }, // a "simple" request: no CORS preflight
        body: JSON.stringify({
          tier: tier.id,
          qty,
          name: v("name"),
          school: v("school"),
          email: v("email"),
          promo: usePromo?.code ?? "",
          phone,
          website: v("website"), // honeypot: people never see this field
          locale,
          at: new Date().toISOString(),
        }),
      });
      const json = await res.json();
      if (json?.ok) {
        const o: Order = { order: String(json.order), amount: Number(json.amount), email: v("email"), tier: tier.id, qty };
        setOrder(o);
        try {
          localStorage.setItem(ORDER_KEY, JSON.stringify(o));
        } catch {}
      } else if (json?.error === "soldout") {
        if (json.left) setLeft(json.left as Record<string, number>);
        else void loadLeft();
        setErrors({ form: copy.errSoldNow });
      } else if (json?.error === "email") setErrors({ email: copy.errEmail });
      else if (json?.error === "phone") setErrors({ phone: copy.errPhone });
      else if (json?.error === "pending") setErrors({ form: copy.errTooMany });
      else if (json?.error === "closed") setErrors({ form: copy.errClosed });
      else if (json?.error === "promo") setErrors({ form: copy.errPromo });
      else setErrors({ form: copy.errNetwork });
    } catch {
      setErrors({ form: copy.errNetwork });
    } finally {
      setStatus("idle");
    }
  };

  if (order) {
    return (
      <Payment
        copy={copy}
        order={order}
        tierName={tiers.find((t) => t.id === order.tier)?.name[locale] ?? order.tier}
        onProofSent={() => {
          const next = { ...order, proofSent: true };
          setOrder(next);
          try {
            localStorage.setItem(ORDER_KEY, JSON.stringify(next));
          } catch {}
        }}
        onAgain={() => {
          setOrder(null);
          try {
            localStorage.removeItem(ORDER_KEY);
          } catch {}
          void loadLeft();
        }}
      />
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      // a field's error goes away as soon as it is edited
      onInput={(e) => {
        const n = (e.target as HTMLInputElement).name;
        if (errors[n] || errors.form) setErrors(({ [n]: _gone, form: _f, ...rest }) => rest);
      }}
      noValidate
      className="adm-panel mx-auto grid max-w-5xl gap-10 p-6 sm:p-10 lg:grid-cols-2"
      data-reveal
    >
      <div>
        <p className="adm-kicker">{copy.kicker}</p>
        <h2 className="adm-serif mt-4 text-[clamp(2rem,3.4vw,2.9rem)] leading-tight">{copy.heading}</h2>

        <SeatsLeft copy={copy} remaining={remaining} capacity={capacity} failed={leftFailed} onRetry={loadLeft} />

        <fieldset className="mt-6">
          <legend className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--adm-cyan)]">{copy.tierLegend}</legend>
          <div className="mt-3 grid gap-3">
            {tiers.map((t) => {
              const l = leftFor(t.id);
              const out = l === 0;
              return (
                <label key={t.id} className={`adm-tier ${tierId === t.id ? "is-on" : ""} ${out ? "is-out" : ""}`}>
                  <input
                    type="radio"
                    name="tier"
                    value={t.id}
                    checked={tierId === t.id}
                    disabled={out}
                    onChange={() => setTierId(t.id)}
                    className="sr-only"
                  />
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="font-semibold text-white">{t.name[locale]}</span>
                    <span className="adm-serif text-xl text-[color:var(--adm-pink)]">{vnd(t.price)}</span>
                  </span>
                  {t.note[locale] && <span className="mt-1 block text-sm text-[color:var(--adm-text-2)]">{t.note[locale]}</span>}
                  {t.combo && (
                    <span className={`adm-combo ${tierId === t.id && qty >= t.combo.minQty ? "is-on" : ""}`}>
                      {copy.comboNote.replace("{n}", String(t.combo.minQty)).replace("{price}", vnd(t.combo.price))}
                    </span>
                  )}
                  {/* with one ticket type the meter above already says this */}
                  {tiers.length > 1 && (
                    <span className="mt-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--adm-cyan)]">
                      {l === null ? copy.leftLoading : out ? copy.tierSoldout : copy.left.replace("{n}", String(l))}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6 flex items-center justify-between gap-6">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--adm-cyan)]">{copy.qty}</span>
          <div className="flex items-center gap-2">
            <button type="button" className="adm-step" aria-label={copy.qtyLess} disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>
              −
            </button>
            <output className="adm-serif w-10 text-center text-2xl text-white" aria-live="polite">
              {qty}
            </output>
            <button type="button" className="adm-step" aria-label={copy.qtyMore} disabled={qty >= maxQty} onClick={() => setQty((q) => Math.min(maxQty, q + 1))}>
              +
            </button>
          </div>
        </div>
        <div className="mt-6">
          <label htmlFor="adm-f-promo" className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--adm-cyan)]">
            {copy.promoLabel}
          </label>
          {promo ? (
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="adm-combo is-on !mt-0" role="status">
                {copy.promoOn.replace("{code}", promo.code).replace("{price}", vnd(promo.price))}
              </span>
              <button
                type="button"
                className="text-sm font-semibold text-[color:var(--adm-text-2)] underline underline-offset-4 hover:text-white"
                onClick={() => {
                  setPromo(null);
                  setPromoText("");
                }}
              >
                {copy.promoRemove}
              </button>
            </div>
          ) : (
            <>
              <div className="mt-2 flex gap-2">
                <input
                  id="adm-f-promo"
                  name="promo"
                  className="adm-input min-w-0 flex-1 uppercase"
                  placeholder={copy.promoPlaceholder}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={40}
                  value={promoText}
                  aria-invalid={promoErr}
                  aria-describedby={promoErr ? "adm-f-promo-err" : undefined}
                  onChange={(e) => {
                    setPromoText(e.target.value);
                    setPromoErr(false);
                  }}
                  onKeyDown={(e) => {
                    // Enter here applies the code instead of placing the order
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void applyPromo();
                    }
                  }}
                />
                <button type="button" className="adm-btn adm-btn-line shrink-0 !px-5" disabled={!promoText.trim()} onClick={() => void applyPromo()}>
                  {copy.promoApply}
                </button>
              </div>
              {promoErr && (
                <p id="adm-f-promo-err" className="mt-1.5 text-sm text-[color:var(--adm-pink)]">
                  {copy.promoBad}
                </p>
              )}
            </>
          )}
        </div>
        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-white/15 pt-5">
          <span className="whitespace-nowrap text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--adm-text-2)]">{copy.total}</span>
          <span className="ml-auto flex items-baseline gap-3">
            {total < tier.price * qty && <s className="text-base text-[color:var(--adm-text-2)]">{vnd(tier.price * qty)}</s>}
            <span className="adm-serif text-3xl text-white">{vnd(total)}</span>
          </span>
        </div>
      </div>

      <div className="grid content-start gap-5">
        <Field name="name" label={copy.name} autoComplete="name" error={errors.name} />
        <Field name="school" label={copy.school} autoComplete="organization" maxLength={120} error={errors.school} />
        <Field name="email" label={copy.email} type="email" autoComplete="email" hint={copy.emailHint} error={errors.email} />
        <Field name="phone" label={copy.phone} type="tel" autoComplete="tel" inputMode="tel" error={errors.phone} />
        {/* honeypot — hidden from people and from assistive tech */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        {errors.form && (
          <p role="alert" className="rounded-xl border border-[color:var(--adm-pink)]/50 bg-[color:var(--adm-pink)]/10 px-4 py-3 text-sm text-white">
            {errors.form}
          </p>
        )}
        <button type="submit" className="adm-btn adm-btn-solid w-full" disabled={status === "sending" || soldOut}>
          {soldOut ? copy.soldout : status === "sending" ? copy.sending : `${copy.submit} · ${vnd(total)}`}
        </button>
      </div>
    </form>
  );
}

/** how many tickets are left, as counted by the order sheet */
function SeatsLeft({
  copy,
  remaining,
  capacity,
  failed,
  onRetry,
}: {
  copy: Copy;
  remaining: number | null;
  capacity: number;
  failed: boolean;
  onRetry: () => void;
}) {
  const out = remaining === 0;
  const low = remaining !== null && !out && remaining <= Math.max(5, Math.round(capacity * 0.2));
  const share = remaining === null || !capacity ? 0 : remaining / capacity;
  return (
    <div className={`adm-seats ${low || out ? "is-low" : ""}`} role="status">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="adm-seats-title">{copy.seatsTitle}</span>
        {(out || low) && <span className="adm-seats-note">{out ? copy.soldout : copy.seatsLow}</span>}
      </div>
      <p className="mt-2 flex items-baseline gap-3">
        <span className="adm-seats-n adm-serif">{remaining ?? "–"}</span>
        <span className="text-base font-semibold text-[color:var(--adm-text-2)]">{copy.seatsOf.replace("{total}", String(capacity))}</span>
      </p>
      <div className="adm-seats-bar" aria-hidden="true">
        <div style={{ transform: `scaleX(${share})` }} />
      </div>
      {remaining === null && !failed && <p className="mt-2 text-sm text-[color:var(--adm-text-2)]">{copy.leftLoading}</p>}
      {remaining === null && failed && (
        <p className="mt-2 flex flex-wrap items-center gap-3 text-sm text-[color:var(--adm-text-2)]">
          {copy.seatsError}
          <button type="button" className="adm-copy" onClick={onRetry}>
            {copy.seatsRetry}
          </button>
        </p>
      )}
    </div>
  );
}

function Field({
  name,
  label,
  error,
  hint,
  ...rest
}: { name: string; label: string; error?: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `adm-f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--adm-cyan)]">
        {label}
      </label>
      <input
        id={id}
        name={name}
        className="adm-input mt-2"
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        {...rest}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-[color:var(--adm-text-2)]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-sm text-[color:var(--adm-pink)]">
          {error}
        </p>
      )}
    </div>
  );
}

function Payment({
  copy,
  order,
  tierName,
  onAgain,
  onProofSent,
}: {
  copy: Copy;
  order: Order;
  tierName: string;
  onAgain: () => void;
  onProofSent: () => void;
}) {
  const bank = ADMISSION.bank!;
  const svg = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(vietQrPayload({ bin: bank.bin, account: bank.account, amount: order.amount, memo: order.order }));
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 3, scalable: true });
  }, [bank, order]);

  const rows: [string, string, boolean][] = [
    [copy.order, order.order, true],
    [copy.amount, vnd(order.amount), false],
    [copy.memo, order.order, true],
    [copy.bank, bank.bankName, false],
    [copy.account, bank.account, true],
    [copy.holder, bank.holder ?? "", false],
  ].filter(([, v]) => v) as [string, string, boolean][];

  return (
    <div className="adm-panel mx-auto grid max-w-5xl gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" aria-live="polite">
      <div className="mx-auto w-full max-w-[320px]">
        {/* QR codes need a light quiet zone to scan */}
        <div
          role="img"
          aria-label={copy.qrAlt.replace("{order}", order.order)}
          className="adm-qr rounded-2xl bg-white p-3"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
        <p className="mt-3 text-center text-sm text-[color:var(--adm-text-2)]">
          {tierName} × {order.qty}
        </p>
      </div>
      <div>
        <p className="adm-kicker">{copy.kicker}</p>
        <h2 className="adm-serif mt-3 text-3xl sm:text-4xl">{copy.payTitle}</h2>
        <p className="adm-lead mt-4">{copy.payLead}</p>
        <dl className="mt-6 grid gap-3">
          {rows.map(([k, v, copyable]) => (
            <div key={k} className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
              <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--adm-cyan)]">{k}</dt>
              <dd className="flex items-center gap-3 text-right font-semibold text-white">
                <span>{v}</span>
                {copyable && <CopyButton text={v} copy={copy} />}
              </dd>
            </div>
          ))}
        </dl>
        <ProofUpload copy={copy} order={order.order} email={order.email} sent={!!order.proofSent} onSent={onProofSent} />
        <p className="mt-6 text-sm leading-relaxed text-[color:var(--adm-text-2)]">{copy.after.replace("{email}", order.email)}</p>
        <button type="button" onClick={onAgain} className="adm-btn adm-btn-line mt-6">
          {copy.again}
        </button>
      </div>
    </div>
  );
}

function CopyButton({ text, copy }: { text: string; copy: Copy }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="adm-copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch {}
      }}
    >
      {done ? copy.copied : copy.copy}
    </button>
  );
}
