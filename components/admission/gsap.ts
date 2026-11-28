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
      return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
    });
  }
  return loading;
}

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
