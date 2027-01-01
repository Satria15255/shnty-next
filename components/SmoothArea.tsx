"use client";

import { ReactLenis } from "lenis/react";

// Area scroll halus di dalam sidebar. data-lenis-prevent: scroll halaman utama tidak ikut bergerak
export default function SmoothArea({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <ReactLenis className={`min-h-0 overflow-y-auto overscroll-contain ${className}`} options={{ lerp: 0.1 }} data-lenis-prevent>
      {children}
    </ReactLenis>
  );
}
