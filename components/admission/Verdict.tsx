"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * Scene 7 — "your verdict". Three options; picking one tips the KV scales
 * (A to the left, B level, C to the right) and points to the tickets. The
 * choice is kept in this browser only (localStorage, wrapped in try/catch) —
 * nothing is sent anywhere and no tally is shown: there are no real numbers.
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
    <section id="verdict" className="adm-sec adm-verdict adm-cols">
      <div className="adm-wrap text-center">
        <div data-reveal>
          <p className="adm-kicker">{copy.kicker}</p>
          <h2 className="adm-h2 adm-serif mx-auto mt-4 max-w-3xl">{copy.heading}</h2>
          <p className="adm-lead mx-auto mt-5 max-w-2xl">{copy.lead}</p>
        </div>

        <div className="adm-verdict-scales mx-auto mt-10 w-[min(78vw,520px)]" aria-hidden="true">
          <div
            className="adm-verdict-beam"
            style={{ transform: `rotate(${pick ? TILT[pick] : 0}deg)` }}
            data-picked={pick ?? undefined}
          >
            <Image src="/theadmission/scales.webp" alt="" width={900} height={631} sizes="420px" />
          </div>
        </div>

        <div role="radiogroup" aria-label={copy.heading} className="mt-10 grid gap-4 md:grid-cols-3">
          {copy.options.map((o) => {
            const on = pick === o.key;
            return (
              <button
                key={o.key}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => choose(o.key)}
                className={`adm-verdict-opt adm-ballot text-left ${on ? "is-on" : ""}`}
              >
                <span className="adm-ballot-head">
                  <span>{copy.ballot}</span>
                  <span className="adm-ballot-mark" aria-hidden="true" />
                </span>
                <span className="adm-ballot-key adm-serif">{o.key}</span>
                <span className="mt-3 block text-lg font-semibold leading-snug text-white">{o.name}</span>
                {o.gloss && <span className="mt-1 block text-sm text-[color:var(--adm-text-2)]">{o.gloss}</span>}
              </button>
            );
          })}
        </div>

        <div className="mt-8 min-h-[7rem]" aria-live="polite">
          {chosen && (
            <div className="adm-verdict-after">
              <p className="text-lg text-white">
                {copy.picked} <span className="adm-serif text-2xl text-[color:var(--adm-pink)]">{chosen.key}</span> — {chosen.name}
              </p>
              <a href="#tickets" className="adm-btn adm-btn-solid mt-5">
                {copy.cta}
              </a>
            </div>
          )}
          <p className="mx-auto mt-5 max-w-xl text-sm text-[color:var(--adm-text-2)]">{copy.note}</p>
        </div>
      </div>
    </section>
  );
}
