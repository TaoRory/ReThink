import { Playfair_Display } from "next/font/google";
import "@/app/admission.css";
import { ADMISSION, admissionDate } from "@/lib/admission-config";
import { dict, type Locale } from "@/lib/i18n";
import { HeroScene } from "./HeroScene";

/** the event's display serif — loaded on this route only */
const serif = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
  variable: "--font-adm-serif",
  display: "swap",
});

const FACEBOOK = "https://www.facebook.com/rethink.vinuni";

export function AdmissionPage({ locale }: { locale: Locale }) {
  const t = dict[locale].admission;
  const date = admissionDate(locale);
  const dateLine = `${date}${ADMISSION.dateTentative ? ` (${t.tentative})` : ""} · ${t.duration}`;
  const venue = ADMISSION.venue ? ADMISSION.venue[locale] : t.tba;
  const time = ADMISSION.time ?? t.tba;
  const longest = Math.max(...t.flow.items.map((s) => s.min));

  return (
    <div className={`adm ${serif.variable}`}>
      {/* the eye opens once on arrival */}
      <div className="adm-lid adm-lid-top" aria-hidden="true" />
      <div className="adm-lid adm-lid-bot" aria-hidden="true" />

      <HeroScene
        copy={{
          presents: t.presents,
          format: t.format,
          formatAlt: t.formatAlt,
          dateLine,
          ctaTickets: t.ctaTickets,
          ctaCase: t.ctaCase,
          scrollCue: t.scrollCue,
        }}
      />

      {/* ============ SUMMONS ============ */}
      <section id="summons" className="adm-sec">
        <div className="adm-wrap grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div data-reveal>
            <p className="adm-kicker">{t.summons.kicker}</p>
            <h2 className="adm-h2 adm-serif mt-4">{t.summons.heading}</h2>
            <p className="adm-lead mt-6 max-w-xl">{t.summons.body}</p>
          </div>
          <div data-reveal style={{ "--reveal-delay": "0.15s" } as React.CSSProperties}>
            <div className="adm-card p-7 sm:p-9">
              <div className="flex items-baseline justify-between gap-4 border-b border-white/15 pb-4">
                <p className="adm-serif text-3xl italic">{t.summons.cardTitle}</p>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--adm-text-2)]">The Admission</p>
              </div>
              <dl className="mt-5 grid gap-4 text-[15px]">
                {(
                  [
                    [t.summons.cardRows.format, t.format],
                    [t.summons.cardRows.duration, t.duration],
                    [t.summons.cardRows.date, `${date}${ADMISSION.dateTentative ? ` (${t.tentative})` : ""}`],
                    [t.summons.cardRows.time, time],
                    [t.summons.cardRows.venue, venue],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-6">
                    <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--adm-cyan)]">{k}</dt>
                    <dd className="text-right text-white">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CASE FILE ============ */}
      <section id="case" className="adm-sec scroll-mt-16">
        <div className="adm-wrap">
          <div data-reveal>
            <p className="adm-kicker">{t.case.kicker}</p>
            <h2 className="adm-h2 adm-serif mt-4">{t.case.heading}</h2>
            <p className="adm-lead mt-5 max-w-2xl">{t.case.lead}</p>
          </div>
          <ol className="stagger mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" data-reveal>
            {t.case.steps.map((s, i) => (
              <li key={s.no} className="adm-sheet p-6" style={{ rotate: `${[-1.5, 1, -0.6, 1.4][i]}deg` }}>
                <p className="adm-serif text-4xl text-[#2a2f8f]">{s.no}</p>
                <h3 className="adm-serif mt-3 text-2xl italic">{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#2b2e55]">{s.text}</p>
                {i === 2 && <p className="adm-stamp mt-5 text-xs">{t.case.stamp}</p>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============ QUESTIONS ============ */}
      <section className="adm-sec">
        <div className="adm-wrap grid gap-14">
          <p className="adm-kicker" data-reveal>
            {t.questions.kicker}
          </p>
          {t.questions.items.map((q, i) => (
            <blockquote
              key={i}
              data-reveal
              className={`adm-serif max-w-4xl text-[clamp(1.6rem,3.6vw,2.8rem)] italic leading-snug ${i ? "justify-self-end text-right" : ""}`}
            >
              “{q}”
            </blockquote>
          ))}
        </div>
      </section>

      {/* ============ 90 MINUTES ============ */}
      <section id="flow" className="adm-sec">
        <div className="adm-wrap">
          <div data-reveal>
            <p className="adm-kicker">{t.flow.kicker}</p>
            <h2 className="adm-h2 adm-serif mt-4">{t.flow.heading}</h2>
          </div>
          <ol className="mt-12 grid gap-3" data-reveal>
            {t.flow.items.map((s, i) => (
              <li key={s.name} className="adm-card grid gap-2 p-5 sm:grid-cols-[3rem_1fr_auto] sm:items-center sm:gap-6">
                <span className="adm-serif text-2xl text-[color:var(--adm-pink)]">{i}</span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{s.name}</h3>
                  <p className="mt-1 text-[15px] text-[color:var(--adm-text-2)]">{s.text}</p>
                  <div className="mt-3 h-1 rounded-full bg-white/10">
                    <div className="h-1 rounded-full bg-[color:var(--adm-cyan)]" style={{ width: `${(s.min / longest) * 100}%` }} />
                  </div>
                </div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--adm-cyan)]">
                  {s.min} {t.flow.minutes}
                </p>
              </li>
            ))}
          </ol>
          <p className="adm-lead mt-8 max-w-3xl" data-reveal>
            {t.flow.note}
          </p>
        </div>
      </section>

      {/* ============ HIGHLIGHTS ============ */}
      <section className="adm-sec">
        <div className="adm-wrap">
          <div data-reveal>
            <p className="adm-kicker">{t.highlights.kicker}</p>
            <h2 className="adm-h2 adm-serif mt-4">{t.highlights.heading}</h2>
          </div>
          <div className="stagger mt-12 grid gap-6 md:grid-cols-2" data-reveal>
            {t.highlights.items.map((h) => (
              <div key={h.name} className="adm-card p-7">
                <h3 className="adm-serif text-2xl italic text-white">{h.name}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[color:var(--adm-text-2)]">{h.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ VERDICT ============ */}
      <section id="verdict" className="adm-sec">
        <div className="adm-wrap text-center">
          <div data-reveal>
            <p className="adm-kicker">{t.verdict.kicker}</p>
            <h2 className="adm-h2 adm-serif mx-auto mt-4 max-w-3xl">{t.verdict.heading}</h2>
            <p className="adm-lead mx-auto mt-5 max-w-2xl">{t.verdict.lead}</p>
          </div>
          <ul className="stagger mt-10 grid gap-4 md:grid-cols-3" data-reveal>
            {t.verdict.options.map((o) => (
              <li key={o.key} className="adm-card p-6">
                <p className="adm-serif text-3xl text-[color:var(--adm-pink)]">{o.key}</p>
                <p className="mt-2 font-semibold text-white">{o.name}</p>
                {o.gloss && <p className="mt-1 text-sm text-[color:var(--adm-text-2)]">{o.gloss}</p>}
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-6 max-w-xl text-sm text-[color:var(--adm-text-2)]">{t.verdict.note}</p>
        </div>
      </section>

      {/* ============ TICKETS ============ */}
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
