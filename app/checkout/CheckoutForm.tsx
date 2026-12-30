"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useState } from "react";
import { placeOrder } from "./actions";

type Address = { id: string; label: string; isDefault: boolean; name: string; phone: string; address: string };

export default function CheckoutForm({
  addresses,
  voucher,
  productId,
  size,
}: {
  addresses: Address[];
  voucher: string;
  productId?: string;
  size?: string;
}) {
  // daftar sudah diurutkan: alamat default paling atas
  const first = addresses[0];
  const [selected, setSelected] = useState(first?.id ?? "new");
  const [message, action, pending] = useActionState(placeOrder, "");
  // state supaya isian tidak hilang kalau ada error
  const [v, setV] = useState({ name: first?.name ?? "", phone: first?.phone ?? "", address: first?.address ?? "", shipping: "JNE", payment: "Cash on Delivery", voucher, message: "" });
  const field = (name: keyof typeof v) => ({
    name,
    value: v[name],
    onChange: (e: { target: { value: string } }) => setV({ ...v, [name]: e.target.value }),
    className: "input",
  });

  // beri tahu indikator langkah saat metode pembayaran berubah
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("payment:change", { detail: v.payment }));
  }, [v.payment]);

  const router = useRouter();
  // kode ditaruh di URL supaya server menghitung ulang rincian harga
  const applyVoucher = () => {
    const params = new URLSearchParams(window.location.search);
    if (v.voucher.trim()) params.set("voucher", v.voucher.trim());
    else params.delete("voucher");
    router.replace(`/checkout?${params}`, { scroll: false });
  };

  const choose = (a?: Address) => {
    setSelected(a?.id ?? "new");
    setV((old) => ({ ...old, name: a?.name ?? "", phone: a?.phone ?? "", address: a?.address ?? "" }));
  };
  const option = (active: boolean) => `flex cursor-pointer gap-3 rounded-md border bg-white p-3 text-sm ${active ? "border-black" : "border-gray-300"}`;

  return (
    <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }} className="mt-4 flex flex-col gap-3">
      <input type="hidden" name="product" value={productId ?? ""} />
      <input type="hidden" name="size" value={size ?? ""} />
      {addresses.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-semibold">Alamat pengiriman</legend>
          {addresses.map((a) => (
            <label key={a.id} className={option(selected === a.id)}>
              <input type="radio" checked={selected === a.id} onChange={() => choose(a)} className="accent-black" />
              <span>
                <b>{a.label || "Alamat"}{a.isDefault && " (Default)"}</b>
                <br />{a.name} · {a.phone}
                <br />{a.address}
              </span>
            </label>
          ))}
          <label className={option(selected === "new")}>
            <input type="radio" checked={selected === "new"} onChange={() => choose()} className="accent-black" />
            <span>Gunakan alamat lain</span>
          </label>
        </fieldset>
      )}
      <input {...field("name")} placeholder="Nama penerima" required />
      <input {...field("phone")} placeholder="Nomor telepon" required />
      {selected === "new" ? (
        <textarea {...field("address")} placeholder="Alamat lengkap" required />
      ) : (
        <input type="hidden" name="address" value={v.address} />
      )}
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
        <button type="button" className="btn-outline" onClick={applyVoucher}>Apply</button>
      </div>
      <textarea {...field("message")} placeholder="Catatan (opsional)" />
      {message && <p role="alert" className="alert">{message}</p>}
      <button disabled={pending} className="btn">{pending ? "Memproses..." : "Buat pesanan"}</button>
    </form>
  );
}
