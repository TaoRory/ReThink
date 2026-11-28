/**
 * GSAP + ScrollTrigger, loaded on demand and only by The Admission's scenes,
 * so no other page pays for it. Every scene calls `useScene()`; the library is
 * fetched once and shared.
 */
import { useEffect, type RefObject } from "react";

type Gsap = typeof import("gsap").gsap;
type ST = typeof import("gsap/ScrollTrigger").ScrollTrigger;

let loading: Promise<{ gsap: Gsap; ScrollTrigger: ST }> | null = null;

export function loadGsap() {
  if (!loading) {
    loading = Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, s]) => {
      g.gsap.registerPlugin(s.ScrollTrigger);
      // phones: the address bar collapsing is not a layout change, do not re-measure for it
      s.ScrollTrigger.config({ ignoreMobileResize: true });
      // anything that changes the height of the page after the scenes measured
      // (a late font, an image) moves every trigger below it: measure again
      let t = 0;
      new ResizeObserver(() => {
        clearTimeout(t);
        t = window.setTimeout(() => s.ScrollTrigger.refresh(), 200);
      }).observe(document.body);
      return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
    });
  }
  return loading;
}

/** phones and tablets: no hover, coarse pointer */
export const isTouch = () => matchMedia("(hover: none) and (pointer: coarse)").matches;

/**
 * Scrub smoothing for scroll-linked scenes. With a mouse wheel a little lag
 * reads as softness; under a finger it reads as the page and the animation
 * moving separately, so touch screens get none (true = locked to the scroll).
 */
export const scrub = (desktop: number): number | true => (isTouch() ? true : desktop);

export const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Run `build` inside a gsap.context scoped to `ref` once GSAP is loaded, unless
 * the visitor asked for reduced motion; everything it creates is reverted on
 * unmount (route change).
 */
export function useScene<T extends HTMLElement>(
  ref: RefObject<T | null>,
  build: (lib: { gsap: Gsap; ScrollTrigger: ST; el: T; q: (sel: string) => Element[] }) => void,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia(REDUCED).matches) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const ctx = gsap.context(() => build({ gsap, ScrollTrigger, el, q: gsap.utils.selector(el) }), el);
      revert = () => ctx.revert();
    });
    return () => {
      cancelled = true;
      revert?.();
    };
    // the scene is built once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
