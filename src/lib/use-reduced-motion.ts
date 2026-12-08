"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

/**
 * Hydration-safe reduced-motion hook.
 * Always returns `false` during SSR and initial client hydration so server/client HTML match,
 * then immediately reflects `(prefers-reduced-motion: reduce)` after hydration.
 */
export function useHydratedReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

