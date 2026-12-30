"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SearchModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();

  return (
    <div className="fixed inset-0 z-50 bg-black/40" onClick={onClose}>
      <form
        role="search"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          const q = String(new FormData(e.currentTarget).get("q")).trim();
          router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
          onClose();
        }}
        className="flex items-center gap-3 bg-white p-6 text-black"
      >
        <Search />
        <input name="q" autoFocus placeholder="Search.." aria-label="Search products" className="input" />
        <button type="button" onClick={onClose} aria-label="Close"><X /></button>
      </form>
    </div>
  );
}
