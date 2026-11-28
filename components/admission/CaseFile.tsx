"use client";

import { useRef } from "react";
import { useScene } from "./gsap";

/**
 * Scene 3 — the case file. Desktop with motion: the section is 300svh tall and
 * its stage sticks. The heading stays put at the top of the stage the whole
 * time; under it a row of four court sheets slides sideways as you scroll,
 * each sheet tumbling in and landing in turn, and the Red Flag sheet gets
 * stamped. Phones / reduced motion / no JS: the same sheets in a grid under
 * the heading (CSS), nothing hidden.
 * The sideways layout is CSS keyed on <html data-adm-motion> (MotionFlag);
 * if it is not in effect, this scene does nothing rather than animate a grid.
 */

export type CaseCopy = {
  kicker: string;
  heading: string;
  lead: string;
  steps: { no: string; title: string; text: string }[];
  stamp: string;
  fileLabel: string;
  sealed: string;
};

/** widths of the blacked-out lines on each sheet: what the court has not opened yet */
const REDACT = [
  [92, 74, 86, 60],
  [88, 95, 62, 79],
  [80, 68, 90, 73],
  [94, 58, 76, 88],
];

/** where each sheet comes to rest (deg), like papers dropped on a desk */
const REST = [-2, 1.5, -1, 2];

export function CaseFile({ copy }: { copy: CaseCopy }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, ({ gsap, el, q }) => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const track = q(".adm-case-track")[0] as HTMLElement;
      const list = q(".adm-case-list")[0] as HTMLElement;
      const sheets = q(".adm-case-sheet") as HTMLElement[];
      // how far the row must travel for its last sheet to line up with the column's right edge
      const pad = getComputedStyle(track);
      const distance = () => Math.max(0, list.scrollWidth - (track.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight)));
      // not laid out sideways (flag missing): leave the grid alone
      if (distance() < 40) return;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true },
      });
      // GSAP owns the whole transform of a sheet (it clears the CSS `rotate`),
      // so the resting tilt is the tween's end value
      sheets.forEach((sheet, i) => {
        tl.fromTo(
          sheet,
          { rotate: i % 2 ? 22 : -20, y: i % 2 ? "-30vh" : "34vh", x: "16vw", scale: 0.84 },
          { rotate: REST[i] ?? 0, y: 0, x: 0, scale: 1, duration: 0.22, ease: "power2.out" },
          0.02 + i * 0.15,
        );
      });
      tl.to(list, { x: () => -distance(), duration: 0.72 }, 0.14);

      const stamp = q(".adm-stamp")[0];
      if (stamp) {
        // the slam plays in real time once sheet 03 has landed (scrubbing it
        // would leave a half-pressed stamp whenever the reader stops there)
        const slam = gsap.fromTo(
          stamp,
          { scale: 2.8, opacity: 0, rotate: -24 },
          { scale: 1, opacity: 1, rotate: -8, duration: 0.45, ease: "back.out(2.6)", paused: true },
        );
        tl.call(() => ((tl.scrollTrigger?.direction ?? 1) > 0 ? slam.play() : slam.reverse()), [], 0.56);
      }
      // the scene lasts the whole scroll range, so the last sheet rests a moment before the stage lets go
      tl.to({}, { duration: 0.01 }, 0.99);
    });
  });

  return (
    <section ref={root} id="case" className="adm-case scroll-mt-16">
      <div className="adm-case-stage adm-cols">
        <div className="adm-case-head">
          <p className="adm-kicker adm-kicker-rule">{copy.kicker}</p>
          <h2 className="adm-case-h adm-serif">{copy.heading}</h2>
          <p className="adm-case-lead">{copy.lead}</p>
        </div>

        <div className="adm-case-track">
          <ol className="adm-case-list">
            {copy.steps.map((s, i) => (
              <li key={s.no} className="adm-case-sheet adm-sheet" style={{ rotate: `${REST[i]}deg` }}>
                <span className="adm-clip" aria-hidden="true" />
                <div className="adm-sheet-head">
                  <span>Social Court · The Admission</span>
                  <span>
                    {copy.fileLabel} {s.no}/{String(copy.steps.length).padStart(2, "0")}
                  </span>
                </div>
                <p className="adm-sheet-no adm-serif" aria-hidden="true">
                  {s.no}
                </p>
                <h3 className="adm-sheet-title adm-serif">{s.title}</h3>
                <p className="adm-sheet-text">{s.text}</p>
                {/* the rest of the page is blacked out: it is opened in court */}
                <div className="adm-redact" aria-hidden="true">
                  {REDACT[i % REDACT.length].map((w, k) => (
                    <span key={k} style={{ width: `${w}%` }} />
                  ))}
                </div>
                <p className="adm-sheet-foot">
                  <span className="adm-sheet-lock" aria-hidden="true" />
                  {copy.sealed}
                </p>
                {i === 2 && <p className="adm-stamp text-sm">{copy.stamp}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
