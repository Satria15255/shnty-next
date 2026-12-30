"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useRef } from "react";

export default function Slider({ children, itemClass }: { children: React.ReactNode; itemClass: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const arrow = "cursor-pointer rounded-full border border-gray-300 bg-white p-2 hover:bg-black hover:text-white";

  return (
    <div>
      <div ref={ref} className="flex snap-x gap-4 overflow-x-auto pb-3">
        {Children.map(children, (child) => <div className={`shrink-0 snap-start ${itemClass}`}>{child}</div>)}
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" aria-label="Sebelumnya" onClick={() => move(-1)} className={arrow}><ChevronLeft size={18} /></button>
        <button type="button" aria-label="Berikutnya" onClick={() => move(1)} className={arrow}><ChevronRight size={18} /></button>
      </div>
    </div>
  );
}
