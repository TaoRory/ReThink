import Image from "next/image";
import { Playfair_Display } from "next/font/google";
import "@/app/admission.css";
import { ADMISSION, admissionDate, vnd } from "@/lib/admission-config";
import { dict, type Locale } from "@/lib/i18n";
import { CaseFile } from "./CaseFile";
import { HeroScene } from "./HeroScene";
import { LookingEyes } from "./LookingEyes";
import { MotionFlag } from "./MotionFlag";
import { Summons } from "./Summons";
import { Tickets } from "./Tickets";
import { Verdict } from "./Verdict";

/** the event's display serif — loaded on this route only */
const serif = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
  variable: "--font-adm-serif",
  display: "swap",
});

/** the piece of the KV each highlight card carries */
const HL_ART = [
  { src: "/theadmission/character.webp", w: 420, h: 1341, cls: "adm-hl-art-linh" },
  { src: "/theadmission/papers-right.webp", w: 1100, h: 691, cls: "adm-hl-art-papers" },
  { src: "/theadmission/scales.webp", w: 900, h: 631, cls: "adm-hl-art-scales" },
  { src: "/theadmission/eye-center.webp", w: 1100, h: 1101, cls: "adm-hl-art-eye" },
];

/**
 * The Admission — scroll story in scenes (docs/theadmission-plan.md):
 * 0 lids open · 1 hero, push into the pupil · 2 summons + Jury Card ·
 * 3 case file · 4 highlights · 5 your verdict · 6 tickets + disclaimer. (The minute-by-minute programme was removed on the organisers'
 * request: it gave away what the audience is meant to discover in court.)
 */
export function AdmissionPage({ locale }: { locale: Locale }) {
  const t = dict[locale].admission;
  const date = admissionDate(locale);
  const dateFull = `${date}${ADMISSION.dateTentative ? ` (${t.tentative})` : ""}`;
  const venue = ADMISSION.venue ? ADMISSION.venue[locale] : t.tba;
  const time = ADMISSION.time ?? t.tba;
  // "2026-12-18" → "18·12·26": the date doubles as the serial printed on the card and the ticket
  const [yy, mm, dd] = ADMISSION.date.split("-");
  const serial = `${dd}·${mm}·${yy.slice(2)}`;
  // the length appears only once it is confirmed (lib/admission-config.ts)
  const minutes = ADMISSION.durationMin;
  const durationRows: [string, string][] = minutes
    ? [[t.summons.cardRows.duration, t.durationUnit.replace("{n}", String(minutes))]]
    : [];
  // price and stock come from the ticket types (one today); a price range if there are several
  const prices = ADMISSION.tiers.map((x) => x.price);
  const saleRows: [string, string][] = prices.length
    ? [
        [
          t.tickets.priceRow,
          Math.min(...prices) === Math.max(...prices) ? vnd(prices[0]) : `${vnd(Math.min(...prices))} – ${vnd(Math.max(...prices))}`,
        ],
        [t.tickets.stockRow, t.tickets.stockValue.replace("{n}", String(ADMISSION.tiers.reduce((a, x) => a + x.capacity, 0)))],
      ]
    : [];
  const facts = minutes ? [{ n: String(minutes), label: t.summons.durationFact }, ...t.summons.facts] : t.summons.facts;

  return (
    <div className={`adm ${serif.variable}`}>
      {/* Set before the sections below are parsed, so the tall scroll layouts
          exist from the first frame (no jump when GSAP arrives a moment later).
          No JS / reduced motion: the flag is never set and the page is static. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `if(!matchMedia("${"(prefers-reduced-motion: reduce)"}").matches)document.documentElement.setAttribute("data-adm-motion","on")`,
        }}
      />
      <MotionFlag />
      {/* the eye opens once on arrival */}
      <div className="adm-lid adm-lid-top" aria-hidden="true" />
      <div className="adm-lid adm-lid-bot" aria-hidden="true" />

      <HeroScene
        copy={{
          presents: t.presents,
          format: t.format,
          formatAlt: t.formatAlt,
          scrollCue: t.scrollCue,
        }}
      />

      <Summons
        copy={{
          kicker: t.summons.kicker,
          headingLines: t.summons.headingLines,
          body: t.summons.body,
          facts,
          cardTitle: t.summons.cardTitle,
          cardFormat: t.format,
          rows: [
            [t.summons.cardSeat, t.summons.cardYou],
            [t.summons.cardRows.date, dateFull],
            ...durationRows,
            [t.summons.cardRows.time, time],
            [t.summons.cardRows.venue, venue],
          ],
          serial,
        }}
      />

      <CaseFile copy={t.case} />

      {/* ============ 4. HIGHLIGHTS — each with a piece of the KV, watched by its eyes ============ */}
      <section className="adm-sec adm-shafts">
        <div className="adm-wrap">
          <div className="flex flex-wrap items-end justify-between gap-8" data-reveal>
            <div>
              <p className="adm-kicker adm-kicker-rule">{t.highlights.kicker}</p>
              <h2 className="adm-hl-heading adm-serif mt-5">{t.highlights.heading}</h2>
            </div>
            <LookingEyes />
          </div>
          <div className="stagger mt-12 grid gap-6 md:grid-cols-2" data-reveal>
            {t.highlights.items.map((h, i) => {
              const art = HL_ART[i % HL_ART.length];
              return (
                <div key={h.name} data-tilt className="adm-hl">
                  <div className={`adm-hl-art ${art.cls}`} aria-hidden="true">
                    <Image src={art.src} alt="" width={art.w} height={art.h} sizes="(min-width: 768px) 30vw, 60vw" />
                  </div>
                  <div className="adm-hl-text">
                    <p className="adm-hl-no adm-serif">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="adm-serif mt-3 text-[1.7rem] italic leading-tight text-white sm:text-4xl">{h.name}</h3>
                    <p className="mt-4 text-[15px] leading-relaxed text-[color:var(--adm-text-2)] sm:text-base">{h.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Verdict copy={t.verdict} />

      {/* ============ 6. TICKETS + DISCLAIMER ============ */}
      <section id="tickets" className="adm-sec adm-tickets-sec scroll-mt-16">
        <div className="adm-wrap">
          <Tickets
            copy={t.tickets}
            locale={locale}
            face={{
              rows: [
                [t.summons.cardRows.date, dateFull],
                ...durationRows,
                [t.summons.cardRows.time, time],
                [t.summons.cardRows.venue, venue],
                ...saleRows,
              ],
              serial,
            }}
          />
          <div className="adm-disclaimer">
            <h3 className="adm-disclaimer-head">{t.disclaimer.heading}</h3>
            <ul>
              {t.disclaimer.items.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <p className="mt-10 text-center text-sm text-[color:var(--adm-text-2)]">{t.credits}</p>
        </div>
      </section>
    </div>
  );
}
