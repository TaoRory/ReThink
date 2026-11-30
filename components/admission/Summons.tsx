"use client";

import Image from "next/image";
import { useRef } from "react";
import { useScene } from "./gsap";

/**
 * Scene 2 — the summons, read inside the pupil the hero just dived into (the
 * section's glow is the pupil's own pink light). Left: the summons text and
 * three figures from the brief. Right: the Jury Card as a real event badge on
 * a lanyard — KV art on its face, iridescent edge (the KV's prism glints),
 * barcode, seal. It swings in on its lanyard as it scrolls into view, then
 * hangs with a slow sway; the pointer tilts it (data-tilt, Reveal.tsx).
 * Layers: GSAP swings the outer wrapper, CSS sways the middle one, the pointer
 * tilts the card — one transform per element, so they never fight.
 */

export type SummonsCopy = {
  kicker: string;
  headingLines: string[];
  body: string;
  facts: { n: string; label: string }[];
  cardTitle: string;
  cardFormat: string;
  rows: [string, string][];
  /** e.g. "19·12·26" — the event date as the card's serial */
  serial: string;
};

export function Summons({ copy }: { copy: SummonsCopy }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, ({ gsap, q }) => {
    gsap.fromTo(
      q(".adm-sum-line"),
      { yPercent: 110 },
      {
        yPercent: 0,
        ease: "power3.out",
        stagger: 0.08,
        duration: 1,
        scrollTrigger: { trigger: q(".adm-sum-head")[0], start: "top 85%", toggleActions: "play none none reverse" },
      },
    );
    gsap.fromTo(
      q(".adm-fact"),
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        ease: "power3.out",
        stagger: 0.1,
        duration: 0.8,
        scrollTrigger: { trigger: q(".adm-facts")[0], start: "top 88%", toggleActions: "play none none reverse" },
      },
    );
    // the badge drops in on its lanyard and swings to rest
    gsap.fromTo(
      q(".adm-badge-swing"),
      { rotate: 22, y: -90, opacity: 0 },
      {
        rotate: 0,
        y: 0,
        opacity: 1,
        duration: 2.2,
        ease: "elastic.out(1, 0.38)",
        scrollTrigger: { trigger: q(".adm-badge-col")[0], start: "top 78%", toggleActions: "play none none reverse" },
      },
    );
    gsap.fromTo(
      q(".adm-badge-sheen"),
      { xPercent: -140 },
      {
        xPercent: 260,
        ease: "power2.inOut",
        duration: 1.6,
        delay: 0.5,
        scrollTrigger: { trigger: q(".adm-badge-col")[0], start: "top 70%", toggleActions: "play none none reset" },
      },
    );
  });

  return (
    <section ref={root} id="summons" className="adm-sec adm-summons adm-ambient">
      {/* the pupil's prism glints, still */}
      <span className="adm-prism" aria-hidden="true" style={{ left: "12%", top: "18%" }} />
      <span className="adm-prism" aria-hidden="true" style={{ left: "46%", top: "72%" }} />
      <span className="adm-prism" aria-hidden="true" style={{ left: "84%", top: "30%" }} />

      <div className="adm-wrap grid items-center gap-16 lg:grid-cols-[1.08fr_0.92fr]">
        <div>
          <p className="adm-kicker adm-kicker-rule">{copy.kicker}</p>
          {/* each line rises out of its own mask; with no JS / reduced motion the lines simply sit there */}
          <h2 className="adm-sum-head adm-h2 adm-serif mt-5">
            {copy.headingLines.map((line, i) => (
              <span key={i} className="adm-mask">
                <span className="adm-sum-line">{i === copy.headingLines.length - 1 ? <em>{line}</em> : line}</span>
              </span>
            ))}
          </h2>
          <p className="adm-lead mt-7 max-w-xl" data-reveal>
            {copy.body}
          </p>
          <dl className={`adm-facts mt-10 grid gap-4 sm:gap-8 ${copy.facts.length > 2 ? "grid-cols-3" : "max-w-md grid-cols-2"}`}>
            {copy.facts.map((f) => (
              <div key={f.label} className="adm-fact">
                {/* dt first for the markup; CSS shows the figure on top */}
                <dt className="adm-fact-l">{f.label}</dt>
                <dd className="adm-fact-n adm-serif">{f.n}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="adm-badge-col">
          <div className="adm-badge-swing">
            <div className="adm-lanyard" aria-hidden="true" />
            <div className="adm-badge-sway">
              <span className="adm-badge-clip" aria-hidden="true" />
              <div data-tilt className="adm-badge">
                <div className="adm-badge-art" aria-hidden="true">
                  <Image src="/theadmission/avatar.webp" alt="" fill sizes="(min-width: 1024px) 380px, 80vw" className="object-cover object-[50%_88%]" />
                </div>
                <div className="adm-badge-body">
                  <p className="adm-badge-title adm-serif">{copy.cardTitle}</p>
                  <p className="adm-badge-sub">The Admission · {copy.cardFormat}</p>
                  <dl className="adm-badge-rows">
                    {copy.rows.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="adm-badge-foot">
                    <span className="adm-barcode" aria-hidden="true" />
                    <span className="adm-badge-serial">Nº {copy.serial}</span>
                    <span className="adm-seal" aria-hidden="true" />
                  </div>
                </div>
                <span className="adm-badge-sheen" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
