"use client";

import Image from "next/image";
import { useRef } from "react";
import { scrub, useScene } from "./gsap";

/**
 * Scene 4 — the two questions before the court, weighed. A sticky stage holds
 * the KV scales; scrolling brings the first question down onto the left pan
 * (the beam dips left), then the second onto the right (it swings right), and
 * the beam settles level. Reduced motion / no JS: both questions and the
 * scales simply sit on the page.
 */

export type WeighingCopy = { kicker: string; items: string[] };

export function Weighing({ copy }: { copy: WeighingCopy }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, ({ gsap, ScrollTrigger, el, q }) => {
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: scrub(0.8) },
    });
    tl.fromTo(q(".adm-q-0"), { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.18, ease: "power2.out" }, 0.06)
      .to(q(".adm-beam"), { rotate: -7, duration: 0.18, ease: "power2.inOut" }, 0.14)
      .fromTo(q(".adm-q-1"), { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.18, ease: "power2.out" }, 0.42)
      .to(q(".adm-beam"), { rotate: 6, duration: 0.2, ease: "power2.inOut" }, 0.5)
      .to(q(".adm-beam"), { rotate: 0, duration: 0.22, ease: "elastic.out(1, 0.45)" }, 0.72)
      .fromTo(q(".adm-q-glow"), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.72);
  });

  return (
    <section ref={root} className="adm-weigh" aria-labelledby="adm-weigh-k">
      <div className="adm-weigh-stage adm-cols">
        <p id="adm-weigh-k" className="adm-kicker text-center">
          {copy.kicker}
        </p>
        <div className="adm-weigh-grid">
          <blockquote className="adm-q adm-q-0 adm-serif">“{copy.items[0]}”</blockquote>
          <div className="adm-weigh-scales" aria-hidden="true">
            <span className="adm-q-glow" />
            <div className="adm-beam">
              <Image src="/theadmission/scales.webp" alt="" width={900} height={631} sizes="(min-width: 1024px) 34vw, 70vw" />
            </div>
          </div>
          <blockquote className="adm-q adm-q-1 adm-serif">“{copy.items[1]}”</blockquote>
        </div>
      </div>
    </section>
  );
}
