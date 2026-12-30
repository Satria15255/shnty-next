"use client";

import { useEffect, useState } from "react";

export default function Countdown({ expiresAt, boxed }: { expiresAt: string; boxed?: boolean }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, new Date(expiresAt).getTime() - Date.now()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  const s = Math.floor((left ?? 0) / 1000);
  const parts = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0"));
  if (boxed) {
    return (
      <div role="timer" className="flex items-start gap-4 rounded-xl border border-white/10 bg-white/5 px-6 py-4 tabular-nums">
        {["HH", "MM", "SS"].map((label, i) => (
          <div key={label} className="flex gap-4">
            {i > 0 && <span className="mt-1 text-xl text-neutral-400">:</span>}
            <div className="w-8 text-center md:w-12">
              <p className="text-lg font-semibold lg:text-3xl">{left === null ? "--" : parts[i]}</p>
              <span className="mt-1 block text-xs tracking-[0.25em]">{label}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }
  return <p className="text-3xl tabular-nums">{left === null ? "--:--:--" : parts.join(":")}</p>;
}
