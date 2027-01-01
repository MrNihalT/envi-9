import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (changed: () => void) => {
  const media = matchMedia(query);
  media.addEventListener("change", changed);
  return () => media.removeEventListener("change", changed);
};

/** Follows the system setting while the page is open. */
export const usePrefersReducedMotion = () => useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
