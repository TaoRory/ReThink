"use client";

import Image from "next/image";
import { useRef } from "react";
import { useScene } from "./gsap";

/**
 * Scene 3 — the case file. Desktop with motion: the section is tall, its stage
 * sticks, and scrolling slides a row of sheets sideways; each sheet flies in
 * tumbling (the KV's flying papers) and lands as it reaches the middle; the
 * Red Flag sheet gets stamped. Phones / reduced motion / no JS: the same
 * sheets stacked in a grid (CSS), nothing hidden.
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
  [92, 74, 86, 60, 81],
  [88, 95, 62, 79, 70],
  [80, 68, 90, 73, 55],
  [94, 58, 76, 88, 64],
];

/** where each sheet comes to rest (deg), like papers dropped on a desk */
const REST = [-2.5, 1.8, -1.2, 2.4];

export function CaseFile({ copy }: { copy: CaseCopy }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, ({ gsap, ScrollTrigger, el, q }) => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const track = q(".adm-case-track")[0] as HTMLElement;
      const sheets = q(".adm-case-sheet") as HTMLElement[];
      const distance = () => Math.max(0, track.scrollWidth - innerWidth);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });
      tl.to(track, { x: () => -distance(), duration: 1 }, 0);

      // each sheet lands when its centre crosses the middle of the screen
      sheets.forEach((sheet, i) => {
        const at = () => {
          const mid = sheet.offsetLeft + sheet.offsetWidth / 2 - innerWidth / 2;
          return Math.min(1, Math.max(0, mid / Math.max(1, distance())));
        };
        const land = at();
        tl.fromTo(
          sheet,
          { rotate: i % 2 ? 24 : -22, y: i % 2 ? "-34vh" : "36vh", x: "18vw", scale: 0.82 },
          // the CSS `rotate` keeps the resting tilt; GSAP's rotate adds on top of it
          { rotate: 0, y: 0, x: 0, scale: 1, duration: 0.28, ease: "power2.out" },
          Math.max(0, land - 0.3),
        );
      });

      const stamp = q(".adm-stamp")[0];
      const red = sheets[2];
      if (stamp && red) {
        const mid = red.offsetLeft + red.offsetWidth / 2 - innerWidth / 2;
        const t = Math.min(0.97, Math.max(0, mid / Math.max(1, distance())));
        // CSS gives the stamp its -8deg; GSAP slams it down from a wider angle.
        // The slam plays in real time once the sheet is reached (scrubbing it
        // would leave a half-pressed stamp whenever the reader stops there).
        const slam = gsap.fromTo(
          stamp,
          { scale: 2.8, opacity: 0, rotate: -16 },
          { scale: 1, opacity: 1, rotate: 0, duration: 0.45, ease: "back.out(2.6)", paused: true },
        );
        tl.call(() => ((tl.scrollTrigger?.direction ?? 1) > 0 ? slam.play() : slam.reverse()), [], t);
      }
      ScrollTrigger.refresh();
    });
  });

  return (
    <section ref={root} id="case" className="adm-case scroll-mt-16">
      <div className="adm-case-stage adm-cols">
        <div className="adm-case-track">
          <div className="adm-case-intro">
            <p className="adm-kicker">{copy.kicker}</p>
            <h2 className="adm-h2 adm-serif mt-4">{copy.heading}</h2>
            <p className="adm-lead mt-5 max-w-md">{copy.lead}</p>
            <div className="adm-case-papers" aria-hidden="true">
              <Image src="/theadmission/papers-left.webp" alt="" width={1100} height={754} sizes="30vw" className="adm-drift" />
            </div>
          </div>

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
                <h3 className="adm-serif relative mt-8 text-3xl italic leading-tight">{s.title}</h3>
                <p className="relative mt-4 text-base leading-relaxed text-[#2b2e55]">{s.text}</p>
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
