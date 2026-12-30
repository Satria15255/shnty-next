"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const cod = ["Pilih Produk", "Checkout", "Dikonfirmasi"];
const transfer = [...cod, "Pembayaran", "Diproses"];

// current = indeks langkah aktif; sama dengan jumlah langkah berarti semua selesai
export default function Steps({ current, method }: { current: number | "done"; method?: string }) {
  const [chosen, setChosen] = useState(method ?? "Cash on Delivery");

  useEffect(() => {
    const change = (e: Event) => setChosen((e as CustomEvent<string>).detail);
    window.addEventListener("payment:change", change);
    return () => window.removeEventListener("payment:change", change);
  }, []);

  const steps = chosen === "Transfer" ? transfer : cod;
  const active = current === "done" ? steps.length : current;

  return (
    <ol aria-label="Langkah transaksi" className="mx-auto mb-8 flex w-full max-w-3xl items-start px-2">
      {steps.map((label, i) => {
        const done = i < active;
        const circle = (
          <span className={`flex h-8 w-8 items-center justify-center rounded-full border text-sm ${done ? "border-green-600 bg-green-600 text-white" : i === active ? "border-black bg-black text-white" : "border-gray-300 bg-white text-gray-400"}`}>
            {done ? <Check size={16} /> : i + 1}
          </span>
        );
        return (
          <li key={label} aria-current={i === active ? "step" : undefined} className="relative flex flex-1 flex-col items-center gap-1 text-center">
            {i > 0 && <span className={`absolute top-4 right-1/2 h-0.5 w-full -translate-x-4 ${i <= active ? "bg-green-600" : "bg-gray-300"}`} style={{ width: "calc(100% - 2rem)" }} />}
            {/* kembali ke keranjang hanya sebelum pesanan dibuat */}
            {i === 0 && active === 1 ? <Link href="/cart" aria-label="Kembali ke keranjang">{circle}</Link> : circle}
            <span className={`text-[11px] md:text-sm ${i === active ? "font-semibold" : "text-gray-500"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
