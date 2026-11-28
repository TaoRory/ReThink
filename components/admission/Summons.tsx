"use client";

import { useRef } from "react";
import { useScene } from "./gsap";

/**
 * Scene 2 — the summons, read in the darkness of the pupil. The heading lines
 * rise, and the Jury Card swings in on its hinge as it scrolls into view
 * (scrubbed: scrolling back un-swings it). GSAP moves the outer wrapper only;
 * the card inside keeps `data-tilt` (pointer lean) from components/Reveal.tsx.
 */

export type SummonsCopy = {
  kicker: string;
  headingLines: string[];
  body: string;
  cardTitle: string;
  rows: [string, string][];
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
      q(".adm-sum-swing"),
      { rotateY: -72, rotateX: 14, y: 80, opacity: 0 },
      {
        rotateY: 0,
        rotateX: 0,
        y: 0,
        opacity: 1,
        ease: "none",
        scrollTrigger: { trigger: q(".adm-sum-card")[0], start: "top 95%", end: "center 55%", scrub: 0.6 },
      },
    );
    gsap.fromTo(
      q(".adm-sum-sheen"),
      { xPercent: -120 },
      {
        xPercent: 220,
        ease: "power2.inOut",
        duration: 1.4,
        scrollTrigger: { trigger: q(".adm-sum-card")[0], start: "center 60%", toggleActions: "play none none reset" },
      },
    );
  });

  return (
    <section ref={root} id="summons" className="adm-sec adm-summons">
      <div className="adm-wrap grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="adm-kicker">{copy.kicker}</p>
          {/* each line rises out of its own mask; with no JS / reduced motion the lines simply sit there */}
          <h2 className="adm-sum-head adm-h2 adm-serif mt-4">
            {copy.headingLines.map((line, i) => (
              <span key={i} className="adm-mask">
                <span className="adm-sum-line">{line}</span>
              </span>
            ))}
          </h2>
          <p className="adm-lead mt-6 max-w-xl" data-reveal>
            {copy.body}
          </p>
        </div>

        <div className="adm-sum-card [perspective:1200px]">
          <div className="adm-sum-swing" style={{ transformOrigin: "0% 50%" }}>
            <div data-tilt className="adm-card adm-jury relative overflow-hidden p-7 sm:p-9">
              <span className="adm-sum-sheen" aria-hidden="true" />
              <div className="flex items-baseline justify-between gap-4 border-b border-white/15 pb-4">
                <p className="adm-serif text-3xl italic">{copy.cardTitle}</p>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--adm-text-2)]">The Admission</p>
              </div>
              <dl className="mt-5 grid gap-4 text-[15px]">
                {copy.rows.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-6">
                    <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--adm-cyan)]">{k}</dt>
                    <dd className="text-right text-white">{v}</dd>
                  </div>
                ))}
              </dl>
              {/* the card's printed seal: the eye of the KV, small */}
              <div className="mt-7 flex items-center justify-between border-t border-white/15 pt-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[color:var(--adm-text-2)]">ReThink · VinUniversity</span>
                <span aria-hidden="true" className="adm-seal" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
