"use client";

import { Children, useEffect, useRef, useState } from "react";

// Geser otomatis tiap 4 detik per halaman, dengan titik navigasi
export default function Carousel({ children }: { children: React.ReactNode }) {
  const items = Children.toArray(children);
  const pages = Array.from({ length: Math.ceil(items.length / 2) }, (_, i) => items.slice(i * 2, i * 2 + 2));
  const [page, setPage] = useState(0);
  const paused = useRef(false);
  const active = page < pages.length ? page : 0;

  useEffect(() => {
    if (pages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (!paused.current) setPage((p) => (p + 1) % pages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [pages.length]);

  return (
    <div onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)} className="overflow-hidden p-2">
      <div className="flex transition-transform duration-500" style={{ transform: `translateX(-${active * 100}%)` }}>
        {pages.map((group, i) => (
          <div key={i} inert={i !== active} className="grid w-full shrink-0 grid-cols-2 gap-2 px-1">
            {group}
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {pages.length > 1 && pages.map((_, i) => (
          <button key={i} aria-label={`Page ${i + 1}`} aria-current={i === active} onClick={() => setPage(i)} className={`h-2 w-2 cursor-pointer rounded-full ${i === active ? "bg-black" : "bg-gray-400"}`} />
        ))}
      </div>
    </div>
  );
}
