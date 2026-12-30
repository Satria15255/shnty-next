"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { previewVoucher } from "@/app/checkout/actions";

export default function CartSummary({ total }: { total: number }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<{ code: string; base: number; error?: string; discount?: number; total?: number }>();
  const [pending, start] = useTransition();
  // hasil lama diabaikan kalau kode atau isi cart berubah
  const current = result && result.code === code && result.base === total ? result : undefined;
  const applied = current && !current.error ? current : undefined;

  return (
    <aside className="w-full self-start rounded-xl bg-gray-100 p-4 md:w-2/5">
      <h2 className="font-montserrat text-lg font-semibold">Order Summary</h2>
      <div className="my-3 flex gap-2">
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Voucher code" aria-label="Voucher" className="input" />
        <button type="button" disabled={pending || !code.trim()} className="btn-outline" onClick={() => start(async () => setResult({ code, base: total, ...(await previewVoucher(code, "", "")) }))}>Apply</button>
      </div>
      {current?.error && <p role="alert" className="alert">{current.error}</p>}
      <div className="flex flex-col gap-2 py-3 text-sm">
        <p className="flex justify-between"><span>Subtotal</span><span>${total.toFixed(2)}</span></p>
        <p className="flex justify-between"><span>Saving</span><span>-${(applied?.discount ?? 0).toFixed(2)}</span></p>
        <p className="flex justify-between border-t border-gray-300 pt-2 text-lg font-semibold"><span>Total</span><span className="text-yellow-500">${(applied?.total ?? total).toFixed(2)}</span></p>
      </div>
      <Link href={applied ? `/checkout?voucher=${encodeURIComponent(code)}` : "/checkout"} className="btn block !rounded-xl !text-lg">Check Out</Link>
    </aside>
  );
}
