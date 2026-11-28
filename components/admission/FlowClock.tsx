"use client";

import { useRef } from "react";
import { useScene } from "./gsap";

/**
 * Scene 5 — the 90 minutes. A clock sticks beside the list of the seven
 * stages; as each stage reaches the middle of the screen the ring fills and
 * the counter runs on to the minute that stage ends, and the stage lights up.
 * The ring is one small SVG stroke (cheap to repaint), the hand is a transform.
 * No JS / reduced motion: the clock shows the full 90 and every stage is lit.
 */

export type FlowCopy = {
  kicker: string;
  heading: string;
  minutes: string;
  items: { name: string; min: number; text: string }[];
  note: string;
};

const R = 52;
const C = 2 * Math.PI * R;

export function FlowClock({ copy }: { copy: FlowCopy }) {
  const root = useRef<HTMLElement>(null);
  const total = copy.items.reduce((a, s) => a + s.min, 0);
  // the minute each stage ends at
  const ends = copy.items.reduce<number[]>((acc, s) => [...acc, (acc.at(-1) ?? 0) + s.min], []);
  const longest = Math.max(...copy.items.map((s) => s.min));

  useScene(root, ({ gsap, ScrollTrigger, q }) => {
    const ring = q(".adm-clock-ring")[0] as SVGCircleElement;
    const hand = q(".adm-clock-hand")[0] as HTMLElement;
    const counts = q(".adm-clock-count") as HTMLElement[];
    const stages = q(".adm-clock-stage") as HTMLElement[];
    const bar = q(".adm-flowbar-fill")[0] as HTMLElement;
    const items = q(".adm-flow-item") as HTMLElement[];
    const state = { m: 0 };
    const draw = () => {
      ring.style.strokeDashoffset = String(C * (1 - state.m / total));
      hand.style.transform = `rotate(${(state.m / total) * 360}deg)`;
      counts.forEach((c) => (c.textContent = String(Math.round(state.m))));
      bar.style.transform = `scaleX(${(state.m / total).toFixed(4)})`;
    };
    draw();
    root.current?.classList.add("adm-flow-live");

    let current = -2;
    const go = (i: number) => {
      if (i === current) return;
      current = i;
      // stages already read stay lit; only the ones still ahead are dimmed
      items.forEach((it, k) => {
        it.classList.toggle("is-on", k === i);
        it.classList.toggle("is-past", k < i);
      });
      stages.forEach((st) => (st.textContent = i >= 0 ? copy.items[i].name : ""));
      gsap.to(state, { m: i >= 0 ? ends[i] : 0, duration: 0.9, ease: "power3.out", onUpdate: draw, overwrite: true });
    };
    // Which stage is on the reading line (58% down the screen), measured from
    // where the stages actually are at this moment, not from positions taken
    // once at load (those went stale on iPhone and lit stage 04 while 00-02
    // were on screen). 7 rect reads once per frame, only while the list is in view.
    let raf = 0;
    const pick = () => {
      raf = 0;
      const line = innerHeight * 0.58;
      let i = -1;
      for (let k = 0; k < items.length; k++) {
        if (items[k].getBoundingClientRect().top <= line) i = k;
        else break;
      }
      go(i);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(pick);
    };
    ScrollTrigger.create({
      trigger: items[0].parentElement,
      start: "top bottom",
      end: "bottom top",
      onUpdate: queue,
      onToggle: queue,
    });
    queue();
  });

  return (
    <section ref={root} id="flow" className="adm-sec adm-flow">
      <div className="adm-wrap grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="adm-clock-col">
          <div className="adm-clock-sticky">
            <p className="adm-kicker adm-kicker-rule">{copy.kicker}</p>
            <h2 className="adm-h2 adm-serif mt-5">{copy.heading}</h2>
            <div className="adm-clock mt-10" aria-hidden="true">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(201,167,255,0.18)" strokeWidth="3" />
                <circle
                  className="adm-clock-ring"
                  cx="60"
                  cy="60"
                  r={R}
                  fill="none"
                  stroke="url(#adm-clock-grad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={0}
                />
                <defs>
                  <linearGradient id="adm-clock-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#68dfff" />
                    <stop offset="1" stopColor="#f7a6ff" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="adm-clock-hand" />
              <div className="adm-clock-face">
                <span className="adm-clock-count adm-serif">{total}</span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[color:var(--adm-text-2)]">
                  / {total} {copy.minutes}
                </span>
                <span className="adm-clock-stage mt-2 text-xs font-semibold text-[color:var(--adm-pink)]" />
              </div>
            </div>
          </div>
        </div>

        <div>
          {/* phones: the clock scrolls away, so a slim 90-minute bar sticks above the stages instead */}
          <div className="adm-flowbar" aria-hidden="true">
            <div className="flex items-baseline justify-between gap-3">
              <span className="adm-clock-stage truncate text-xs font-semibold text-[color:var(--adm-pink)]" />
              <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--adm-text-2)]">
                <span className="adm-clock-count text-white">{total}</span> / {total} {copy.minutes}
              </span>
            </div>
            <div className="mt-2 h-1 rounded-full bg-white/10">
              <div className="adm-flowbar-fill h-1 rounded-full" />
            </div>
          </div>
          <ol className="grid gap-4">
            {copy.items.map((s, i) => (
              <li key={s.name} className="adm-flow-item">
                {/* the docket: when this stage runs, on the 90-minute clock */}
                <div className="adm-flow-time">
                  <span className="adm-serif">{String(ends[i] - s.min).padStart(2, "0")}′</span>
                  <span aria-hidden="true" className="adm-flow-tick" />
                  <span className="adm-serif">{ends[i]}′</span>
                </div>
                <div className="adm-flow-body">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="adm-flow-no adm-serif">{String(i).padStart(2, "0")}</p>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--adm-cyan)]">
                      {s.min} {copy.minutes}
                    </p>
                  </div>
                  <h3 className="adm-serif mt-2 text-2xl italic text-white sm:text-[1.75rem]">{s.name}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[color:var(--adm-text-2)]">{s.text}</p>
                  <span className="adm-flow-len" aria-hidden="true" style={{ width: `${(s.min / longest) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
          <p className="adm-lead mt-8" data-reveal>
            {copy.note}
          </p>
        </div>
      </div>
    </section>
  );
}
