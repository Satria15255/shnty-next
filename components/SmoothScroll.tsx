"use client";

import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

export default function SmoothScroll() {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
  if (reduced) return null; // hormati pengaturan "kurangi gerakan" di perangkat

  // allowNestedScroll: sidebar cart, menu, dan dropdown tetap bisa di-scroll sendiri
  return <ReactLenis root options={{ lerp: 0.1, allowNestedScroll: true }} />;
}
