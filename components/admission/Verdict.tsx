"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * Scene 7 — "your verdict", sized to fit one screen: the question on the left,
 * the scales and ONE ballot paper with the three options on the right.
 * Marking an option tips the KV scales (A to the left, B level, C to the
 * right) and points to the tickets. The choice is kept in this browser only
 * (localStorage, wrapped in try/catch) — nothing is sent anywhere and no tally
 * is shown: there are no real numbers.
 */

export type VerdictCopy = {
  kicker: string;
  heading: string;
  lead: string;
  options: { key: string; name: string; gloss: string }[];
  picked: string;
  note: string;
  cta: string;
  ballot: string;
};

const KEY = "adm-verdict";
const TILT: Record<string, number> = { A: -9, B: 0, C: 9 };

export function Verdict({ copy }: { copy: VerdictCopy }) {
  const [pick, setPick] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && saved in TILT) setPick(saved);
    } catch {}
  }, []);

  const choose = (k: string) => {
    setPick(k);
    try {
      localStorage.setItem(KEY, k);
    } catch {}
  };

  const chosen = copy.options.find((o) => o.key === pick);

  return (
    <section id="verdict" className="adm-verdict adm-cols">
      <div className="adm-wrap adm-verdict-grid">
        <div data-reveal>
          <p className="adm-kicker adm-kicker-rule">{copy.kicker}</p>
          <h2 className="adm-verdict-h adm-serif">{copy.heading}</h2>
          <p className="adm-verdict-lead">{copy.lead}</p>
          <div className="adm-verdict-result" aria-live="polite">
            {chosen && (
              <div className="adm-verdict-after">
                <p className="text-[17px] text-white">
                  {copy.picked} <span className="adm-serif text-2xl text-[color:var(--adm-pink)]">{chosen.key}</span> — {chosen.name}
                </p>
                <a href="#tickets" className="adm-btn adm-btn-solid mt-4">
                  {copy.cta}
                </a>
              </div>
            )}
          </div>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-[color:var(--adm-text-2)]">{copy.note}</p>
        </div>

        <div data-reveal style={{ "--reveal-delay": "0.12s" } as React.CSSProperties}>
          <div className="adm-verdict-scales" aria-hidden="true">
            <div className="adm-verdict-beam" style={{ transform: `rotate(${pick ? TILT[pick] : 0}deg)` }}>
              <Image src="/theadmission/scales.webp" alt="" width={900} height={631} sizes="300px" />
            </div>
          </div>

          <div className={`adm-ballot ${pick ? "is-on" : ""}`}>
            <p className="adm-ballot-head">
              <span>{copy.ballot}</span>
              <span>The Admission</span>
            </p>
            <div role="radiogroup" aria-label={copy.heading}>
              {copy.options.map((o) => {
                const on = pick === o.key;
                return (
                  <button
                    key={o.key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => choose(o.key)}
                    className={`adm-ballot-row ${on ? "is-on" : ""}`}
                  >
                    <span className="adm-ballot-mark" aria-hidden="true" />
                    <span className="adm-ballot-key adm-serif">{o.key}</span>
                    <span className="min-w-0">
                      <span className="block font-semibold leading-snug text-white">{o.name}</span>
                      {o.gloss && <span className="mt-0.5 block text-sm text-[color:var(--adm-text-2)]">{o.gloss}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
