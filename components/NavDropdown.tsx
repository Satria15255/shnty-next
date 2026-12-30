"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const menus = [
  { label: "COLLECTION", key: "category", items: ["Man", "Woman", "Unisex", "Accessories"] },
  { label: "CATEGORY", key: "type", items: ["T-Shirt", "Shirt", "Hoodie", "Sweater", "Jacket", "Outerwear", "Pants", "Shorts", "Accessories"] },
];

export default function NavDropdown({ onNavigate }: { onNavigate?: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);
  const close = () => {
    setOpen(null);
    onNavigate?.();
  };

  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <nav ref={ref} aria-label="Shop navigation" className="flex flex-col lg:flex-row lg:items-center lg:gap-5">
      {menus.map((menu) => (
        <div key={menu.key} className="relative">
          <button type="button" aria-expanded={open === menu.label} onClick={() => setOpen(open === menu.label ? null : menu.label)} className="flex w-full cursor-pointer items-center justify-between gap-2 border-t border-gray-300 py-3 lg:border-none lg:py-2">
            {menu.label}
            <ChevronDown size={14} className={`transition-transform ${open === menu.label ? "rotate-180" : ""}`} />
          </button>
          {open === menu.label && (
            <div className="z-50 min-w-56 rounded-lg border border-neutral-200 bg-white p-2 text-neutral-700 shadow-xl lg:absolute lg:top-full lg:left-0">
              <p className="px-3 py-2 text-[10px] font-semibold tracking-widest text-neutral-400 uppercase">Shop by {menu.label}</p>
              {menu.items.map((item) => (
                <Link key={item} href={`/products?${menu.key}=${encodeURIComponent(item)}`} onClick={close} className="block rounded-md px-3 py-2 text-sm hover:bg-neutral-100 hover:text-black">
                  {item}
                </Link>
              ))}
              <Link href="/products" onClick={close} className="mt-2 block rounded-md border-t border-neutral-100 px-3 py-2 text-xs font-semibold text-black hover:bg-neutral-100">
                View All Products →
              </Link>
            </div>
          )}
        </div>
      ))}
    </nav>
  );
}
