"use client";

import { useEffect, useRef, useState } from "react";

// Animasi muncul saat discroll. Konten tetap terlihat jika JavaScript mati
export default function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setHidden(true);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setHidden(false);
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`transition duration-700 ${hidden ? "translate-y-8 opacity-0" : ""}`}>
      {children}
    </div>
  );
}
