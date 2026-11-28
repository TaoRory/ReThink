import { Playfair_Display } from "next/font/google";
import "@/app/admission.css";
import { ADMISSION, admissionDate } from "@/lib/admission-config";
import { dict, type Locale } from "@/lib/i18n";
import { CaseFile } from "./CaseFile";
import { FlowClock } from "./FlowClock";
import { HeroScene } from "./HeroScene";
import { LookingEyes } from "./LookingEyes";
import { Summons } from "./Summons";
import { Verdict } from "./Verdict";
import { Weighing } from "./Weighing";

/** the event's display serif — loaded on this route only */
const serif = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
  variable: "--font-adm-serif",
  display: "swap",
});

const FACEBOOK = "https://www.facebook.com/rethink.vinuni";

/**
 * The Admission — scroll story in scenes (docs/theadmission-plan.md):
 * 0 lids open · 1 hero, push into the pupil · 2 summons + Jury Card ·
 * 3 case file · 4 the questions weighed · 5 ninety minutes · 6 highlights ·
 * 7 your verdict · 8 tickets.
 */
export function AdmissionPage({ locale }: { locale: Locale }) {
  const t = dict[locale].admission;
  const date = admissionDate(locale);
  const dateFull = `${date}${ADMISSION.dateTentative ? ` (${t.tentative})` : ""}`;
  const venue = ADMISSION.venue ? ADMISSION.venue[locale] : t.tba;
  const time = ADMISSION.time ?? t.tba;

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
      {/* the eye opens once on arrival */}
      <div className="adm-lid adm-lid-top" aria-hidden="true" />
      <div className="adm-lid adm-lid-bot" aria-hidden="true" />

      <HeroScene
        copy={{
          presents: t.presents,
          format: t.format,
          formatAlt: t.formatAlt,
          dateLine: `${dateFull} · ${t.duration}`,
          ctaTickets: t.ctaTickets,
          ctaCase: t.ctaCase,
          scrollCue: t.scrollCue,
        }}
      />

      <Summons
        copy={{
          kicker: t.summons.kicker,
          headingLines: t.summons.headingLines,
          body: t.summons.body,
          cardTitle: t.summons.cardTitle,
          rows: [
            [t.summons.cardRows.format, t.format],
            [t.summons.cardRows.duration, t.duration],
            [t.summons.cardRows.date, dateFull],
            [t.summons.cardRows.time, time],
            [t.summons.cardRows.venue, venue],
          ],
        }}
      />

      <CaseFile copy={t.case} />

      <Weighing copy={t.questions} />

      <FlowClock copy={t.flow} />

      {/* ============ 6. HIGHLIGHTS — watched by the KV's eyes ============ */}
      <section className="adm-sec">
        <div className="adm-wrap">
          <div className="flex flex-wrap items-end justify-between gap-8" data-reveal>
            <div>
              <p className="adm-kicker">{t.highlights.kicker}</p>
              <h2 className="adm-h2 adm-serif mt-4 max-w-2xl">{t.highlights.heading}</h2>
            </div>
            <LookingEyes />
          </div>
          <div className="stagger mt-12 grid gap-6 md:grid-cols-2" data-reveal>
            {t.highlights.items.map((h, i) => (
              <div key={h.name} data-tilt className="adm-card p-7 sm:p-8">
                <p className="adm-serif text-sm text-[color:var(--adm-pink)]">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="adm-serif mt-2 text-2xl italic text-white sm:text-3xl">{h.name}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[color:var(--adm-text-2)]">{h.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Verdict copy={t.verdict} />

      {/* ============ 8. TICKETS (the sale form comes in the next step) ============ */}
      <section id="tickets" className="adm-sec scroll-mt-16">
        <div className="adm-wrap">
          <div className="adm-card mx-auto max-w-3xl p-8 text-center sm:p-12" data-reveal>
            <p className="adm-kicker">{t.tickets.kicker}</p>
            <h2 className="adm-h2 adm-serif mt-4">{t.tickets.heading}</h2>
            <p className="mt-6 inline-block rounded-full border border-[color:var(--adm-pink)] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.24em] text-[color:var(--adm-pink)]">
              {ADMISSION.status === "soldout" ? t.tickets.soldout : ADMISSION.status === "closed" ? t.tickets.closed : t.tickets.soonBadge}
            </p>
            <p className="adm-lead mx-auto mt-6 max-w-xl">{t.tickets.soonBody}</p>
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-line mt-8">
              {t.tickets.follow} ↗
            </a>
          </div>
          <p className="mt-12 text-center text-sm text-[color:var(--adm-text-2)]">{t.credits}</p>
        </div>
      </section>
    </div>
  );
}
