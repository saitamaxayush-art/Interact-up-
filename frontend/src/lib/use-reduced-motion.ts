"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(change: () => void) {
  const q = window.matchMedia(QUERY);
  q.addEventListener("change", change);
  return () => q.removeEventListener("change", change);
}

/**
 * True when the visitor prefers reduced motion. The server cannot know this, so the first render
 * (server and hydration) always says false and the real answer arrives right after. Motion's own
 * hook answers immediately on the client, which makes React reject the server's HTML for exactly
 * the visitors who asked for less motion.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
