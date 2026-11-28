"use client";

import { useLayoutEffect } from "react";

/**
 * Sets <html data-adm-motion> — the switch for the tall scroll layouts
 * (sideways case file, sticky scales) in app/admission.css.
 *
 * Two writers, on purpose:
 * - the inline script in AdmissionPage sets it before first paint on a full
 *   page load;
 * - this layout effect sets it when the page is reached by a client-side link
 *   (inline scripts do not run then — the case file used to fall back to a
 *   grid and lose its pinned title), before the browser paints and before the
 *   scenes measure. It is removed again on leaving the page.
 */
export function MotionFlag() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) root.setAttribute("data-adm-motion", "on");
    return () => root.removeAttribute("data-adm-motion");
  }, []);
  return null;
}
