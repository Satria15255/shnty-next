"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const statuses = ["Pending", "Processing", "Shipped", "Delivered", "Completed", "Cancelled", "Expired"];

export default function StatusDropdown({ status }: { status?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <div ref={ref} className="relative mb-6 w-fit font-ysabeau">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-w-56 cursor-pointer items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm">
        {status || "All Orders"}
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 z-30 mt-1 min-w-56 rounded-lg border border-neutral-200 bg-white p-2 text-neutral-700 shadow-xl">
          <p className="px-3 py-2 text-[10px] font-semibold tracking-widest text-neutral-400 uppercase">Filter by Status</p>
          {["", ...statuses].map((s) => (
            <Link key={s} href={s ? `/orders?status=${s}` : "/orders"} onClick={() => setOpen(false)} aria-current={(status ?? "") === s ? "page" : undefined} className={`block rounded-md px-3 py-2 text-sm hover:bg-neutral-100 hover:text-black ${(status ?? "") === s ? "bg-neutral-100 font-semibold text-black" : ""}`}>
              {s || "All Orders"}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
