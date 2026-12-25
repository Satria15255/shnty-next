"use client";

import { startTransition, useActionState, useState } from "react";
import { placeOrder, previewVoucher } from "./actions";

export default function CheckoutForm({
  defaults,
  productId,
  size,
}: {
  defaults: { name: string; phone: string; address: string };
  productId?: string;
  size?: string;
}) {
  const [message, action, pending] = useActionState(placeOrder, "");
  // state supaya isian tidak hilang kalau ada error
  const [v, setV] = useState({ ...defaults, shipping: "JNE", payment: "Cash on Delivery", voucher: "", message: "" });
  const [preview, setPreview] = useState<{ code: string; error?: string; discount?: number; total?: number }>();
  const field = (name: keyof typeof v) => ({
    name,
    value: v[name],
    onChange: (e: { target: { value: string } }) => setV({ ...v, [name]: e.target.value }),
    className: "input",
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }} className="mt-4 flex flex-col gap-3">
      <input type="hidden" name="product" value={productId ?? ""} />
      <input type="hidden" name="size" value={size ?? ""} />
      <input {...field("name")} placeholder="Nama penerima" required />
      <input {...field("phone")} placeholder="Nomor telepon" required />
      <textarea {...field("address")} placeholder="Alamat lengkap" required />
      <select {...field("shipping")} aria-label="Kurir">
        <option>JNE</option>
        <option>JNT</option>
        <option>TIKI</option>
      </select>
      <select {...field("payment")} aria-label="Pembayaran">
        <option>Cash on Delivery</option>
        <option>Transfer</option>
      </select>
      <div className="flex gap-2">
        <input {...field("voucher")} placeholder="Kode voucher (opsional)" />
        <button type="button" className="btn-outline" disabled={!v.voucher.trim()} onClick={async () => setPreview({ code: v.voucher, ...(await previewVoucher(v.voucher, productId ?? "", size ?? "")) })}>Apply</button>
      </div>
      {preview?.code === v.voucher && (
        <p role="status" className="alert">
          {preview.error ?? `Voucher Used: ${preview.code.toUpperCase()} · hemat $${preview.discount!.toFixed(2)} · Total Price: $${preview.total!.toFixed(2)}`}
        </p>
      )}
      <textarea {...field("message")} placeholder="Catatan (opsional)" />
      {message && <p role="alert" className="alert">{message}</p>}
      <button disabled={pending} className="btn">{pending ? "Memproses..." : "Buat pesanan"}</button>
    </form>
  );
}
