"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { SideEye } from "./SideEye";

/**
 * Hero: the KV avatar rebuilt in layers inside a sticky stage that is 320svh
 * tall. Scrolling drives one GSAP timeline (scrub): the title and birds leave,
 * the side eyes and papers part, the camera passes Linh and pushes into the
 * centre pupil until its darkness fills the frame — the next section starts
 * in that darkness.
 *
 * Motion budget: every tween is transform/opacity. Ambient loops sit on the
 * inner <img> (CSS), the scroll tweens on the outer layer, so they never fight.
 * Reduced motion: no timeline, the stage is a still frame (CSS).
 */

export type HeroCopy = {
  presents: string;
  format: string;
  formatAlt: string;
  dateLine: string;
  ctaTickets: string;
  ctaCase: string;
  scrollCue: string;
};

export function HeroScene({ copy }: { copy: HeroCopy }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  // the side eyes look at the pointer (fine pointers); on touch they follow the scroll
  useEffect(() => {
    const el = stage.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--lx", x.toFixed(3));
      el.style.setProperty("--lx-m", (-x).toFixed(3));
      el.style.setProperty("--ly", y.toFixed(3));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      x = Math.max(-1, Math.min(1, (e.clientX / innerWidth) * 2 - 1));
      y = Math.max(-1, Math.min(1, (e.clientY / innerHeight) * 2 - 1));
      queue();
    };
    const onScroll = () => {
      const h = root.current?.offsetHeight || innerHeight;
      y = Math.min(1, (scrollY / (h * 0.25)) * 1.2 - 0.2);
      x = Math.sin(scrollY / 260) * 0.5;
      queue();
    };
    if (fine) addEventListener("pointermove", onMove, { passive: true });
    else addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  // the camera push
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const q = gsap.utils.selector(el);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.to(q(".adm-hero-copy"), { y: "16vh", opacity: 0, duration: 0.16 }, 0)
          .to(q(".adm-vignette"), { opacity: 0, duration: 0.2 }, 0.05)
          .to(q(".adm-glint"), { opacity: 0, duration: 0.08 }, 0)
          .to(q(".adm-title"), { y: "-34vh", scale: 1.3, opacity: 0, duration: 0.3, ease: "power1.in" }, 0.02)
          .to(q(".adm-bird-l"), { x: "-48vw", y: "-30vh", rotate: -30, duration: 0.32, ease: "power1.in" }, 0)
          .to(q(".adm-bird-r"), { x: "48vw", y: "-34vh", rotate: 30, duration: 0.32, ease: "power1.in" }, 0)
          .to(q(".adm-hall"), { scale: 1.7, duration: 0.75 }, 0)
          .to(q(".adm-hall"), { opacity: 0.2, duration: 0.3 }, 0.45)
          .to(q(".adm-bubble-l"), { x: "-50vw", scale: 1.9, opacity: 0, duration: 0.5 }, 0.05)
          .to(q(".adm-bubble-r"), { x: "50vw", scale: 1.9, opacity: 0, duration: 0.5 }, 0.05)
          .to(q(".adm-eye-l"), { x: "-60vw", scale: 1.8, duration: 0.62, ease: "power1.in" }, 0.08)
          .to(q(".adm-eye-r"), { x: "60vw", scale: 1.8, duration: 0.62, ease: "power1.in" }, 0.08)
          .to(q(".adm-papers-l"), { x: "-64vw", y: "12vh", rotate: -24, scale: 1.7, duration: 0.5, ease: "power1.in" }, 0.04)
          .to(q(".adm-papers-r"), { x: "64vw", y: "-8vh", rotate: 24, scale: 1.7, duration: 0.5, ease: "power1.in" }, 0.04)
          // the camera walks past Linh: she grows and drops out of frame
          .to(q(".adm-linh"), { scale: 2.6, y: "46vh", duration: 0.48, ease: "power1.in" }, 0.06)
          .to(q(".adm-linh"), { opacity: 0, duration: 0.1 }, 0.42)
          // and into the pupil
          .to(q(".adm-eye-c"), { scale: 10, duration: 0.86, ease: "power2.in" }, 0.1)
          .to(q(".adm-dark"), { opacity: 1, duration: 0.18 }, 0.8);
      }, el);
      revert = () => ctx.revert();
    })();
    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);

  return (
    <section ref={root} className="adm-hero" aria-labelledby="adm-title">
      <div ref={stage} className="adm-stage adm-ambient">
        {/* ---- the hall ---- */}
        <div className="adm-layer adm-hall" aria-hidden="true">
          <div className="adm-pillar" />
          <div className="adm-window adm-window-l" />
          <div className="adm-window adm-window-r" />
          <div className="adm-ledge" />
          <div className="adm-floor" />
        </div>

        <div className="adm-layer adm-bubble adm-bubble-l" aria-hidden="true" />
        <div className="adm-layer adm-bubble adm-bubble-r" aria-hidden="true" />

        <div className="adm-layer adm-eye-l" aria-hidden="true">
          <SideEye id="adm-eye-left" />
        </div>
        <div className="adm-layer adm-eye-r" aria-hidden="true">
          <SideEye id="adm-eye-right" mirrored />
        </div>

        <div className="adm-layer adm-eye-c" aria-hidden="true">
          <Image
            src="/theadmission/eye-center.webp"
            alt=""
            width={1100}
            height={1101}
            priority
            sizes="(max-aspect-ratio: 4/5) 70vw, 60vw"
            className="adm-breathe"
          />
        </div>

        <div className="adm-layer adm-papers-l" aria-hidden="true">
          <Image src="/theadmission/papers-left.webp" alt="" width={1100} height={754} sizes="50vw" className="adm-drift" />
        </div>
        <div className="adm-layer adm-papers-r" aria-hidden="true">
          <Image src="/theadmission/papers-right.webp" alt="" width={1100} height={691} sizes="50vw" className="adm-drift" style={{ animationDelay: "-4s" }} />
        </div>

        <div className="adm-layer adm-title" aria-hidden="true">
          <Image
            src="/theadmission/title-rethink.webp"
            alt=""
            width={1400}
            height={575}
            priority
            sizes="(max-aspect-ratio: 4/5) 90vw, 70vw"
            className="adm-flicker"
          />
          <div className="adm-scales">
            <Image src="/theadmission/scales.webp" alt="" width={900} height={631} sizes="35vw" className="adm-bob-2" />
          </div>
        </div>

        <div className="adm-layer adm-bird-l" aria-hidden="true">
          <Image src="/theadmission/bird-left.webp" alt="" width={260} height={255} sizes="12vw" className="adm-bob" />
        </div>
        <div className="adm-layer adm-bird-r" aria-hidden="true">
          <Image src="/theadmission/bird-right.webp" alt="" width={320} height={263} sizes="14vw" className="adm-bob-2" />
        </div>

        <span className="adm-layer adm-glint" aria-hidden="true" style={{ left: "38%", top: "34%" }}>
          <span className="adm-glint-ray adm-twinkle" />
        </span>
        <span className="adm-layer adm-glint" aria-hidden="true" style={{ left: "58%", top: "62%" }}>
          <span className="adm-glint-ray adm-twinkle" style={{ animationDelay: "-1.4s" }} />
        </span>
        <span className="adm-layer adm-glint" aria-hidden="true" style={{ left: "47%", top: "47%" }}>
          <span className="adm-glint-ray adm-twinkle" style={{ animationDelay: "-2.3s" }} />
        </span>

        <div className="adm-layer adm-linh" aria-hidden="true">
          <Image src="/theadmission/linh.webp" alt="" width={420} height={1341} priority sizes="30vw" />
        </div>

        <div className="adm-layer adm-vignette" aria-hidden="true" />
        <div className="adm-layer adm-dark" aria-hidden="true" />

        {/* ---- the event's name, readable at load ---- */}
        <div className="adm-hero-copy">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.42em] text-[color:var(--adm-ice)]">{copy.presents}</p>
          <h1 id="adm-title" className="adm-wordmark adm-serif">
            <span className="adm-w-the">THE</span> <span className="adm-w-adm">admission</span>
          </h1>
          <p className="mt-4 text-[15px] font-semibold uppercase tracking-[0.28em] text-white sm:text-base">
            {copy.format}
            {copy.formatAlt && <span className="mt-1 block text-[13px] font-medium tracking-[0.2em] text-[color:var(--adm-text-2)] normal-case">{copy.formatAlt}</span>}
          </p>
          <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.24em] text-[color:var(--adm-pink)]">{copy.dateLine}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a href="#tickets" className="adm-btn adm-btn-solid">
              {copy.ctaTickets}
            </a>
            <a href="#case" className="adm-btn adm-btn-line">
              {copy.ctaCase}
            </a>
          </div>
          <p className="mt-6 hidden sm:block">
            <span className="adm-scroll-cue">{copy.scrollCue}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
