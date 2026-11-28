"use client";

import { useEffect, useRef } from "react";
import { SideEye } from "./SideEye";

/**
 * A pair of the KV's side eyes that watch the visitor: they follow the pointer
 * on a mouse / trackpad, and on touch screens they look at whichever card is
 * in the middle of the screen. One listener, one rAF write per frame, pupils
 * moved by transform only (see SideEye).
 */
export function LookingEyes({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let px = 0;
    let py = 0;
    let visible = false;
    const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    seen.observe(el);
    // one read + one write per frame, never inside the event itself
    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const tx = Math.max(-1, Math.min(1, (px - (r.left + r.width / 2)) / (innerWidth / 2)));
      const ty = Math.max(-1, Math.min(1, (py - (r.top + r.height / 2)) / (innerHeight / 2)));
      el.style.setProperty("--lx", tx.toFixed(3));
      el.style.setProperty("--lx-m", (-tx).toFixed(3));
      el.style.setProperty("--ly", ty.toFixed(3));
    };
    const aim = (x: number, y: number) => {
      if (!visible) return;
      px = x;
      py = y;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e: PointerEvent) => aim(e.clientX, e.clientY);
    // touch: look down the page, towards the cards below
    const onScroll = () => aim(innerWidth / 2 + Math.sin(scrollY / 300) * innerWidth * 0.3, innerHeight * 0.9);
    if (fine) addEventListener("pointermove", onMove, { passive: true });
    else addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={ref} className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <div className="w-20 sm:w-24">
        <SideEye id="adm-look-l" />
      </div>
      <div className="w-20 sm:w-24">
        <SideEye id="adm-look-r" mirrored />
      </div>
    </div>
  );
}
