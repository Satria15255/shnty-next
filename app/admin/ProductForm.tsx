"use client";

import { startTransition, useActionState } from "react";
import { saveProduct } from "./actions";
import type { Product } from "@/lib/products";

const categories = ["Man", "Woman", "Unisex", "Accessories"];
const types = ["T-Shirt", "Shirt", "Hoodie", "Sweater", "Jacket", "Outerwear", "Pants", "Shorts", "Accessories"];

export default function ProductForm({ product: p }: { product?: Product }) {
  const [message, action, pending] = useActionState(saveProduct, "");

  return (
    // onSubmit supaya isian tidak ter-reset kalau ada error
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="flex max-w-xl flex-col gap-3"
    >
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <input name="name" defaultValue={p?.name} placeholder="Nama produk" required className="input" />
      <input name="brand" defaultValue={p?.brand ?? ""} placeholder="Brand" className="input" />
      <input name="price" type="number" step="0.01" min="0" defaultValue={p?.price} placeholder="Harga" required className="input" />
      <select name="category" defaultValue={p?.category} aria-label="Kategori" className="input">
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      <select name="type" defaultValue={p?.type} aria-label="Tipe" className="input">
        {types.map((t) => <option key={t}>{t}</option>)}
      </select>
      <input name="material" defaultValue={p?.material ?? ""} placeholder="Material" className="input" />
      <input name="color" defaultValue={p?.color ?? ""} placeholder="Warna" className="input" />
      <textarea name="description" defaultValue={p?.description} placeholder="Deskripsi" className="input" />
      <input name="stock" defaultValue={p?.product_variants.map((v) => `${v.size}:${v.stock}`).join(", ")} placeholder="Stok, contoh S:10, M:5" className="input" />
      <input name="image" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Gambar" className="input" />
      {message && <p role="alert" className="alert">{message}</p>}
      <button disabled={pending} className="btn">{pending ? "Menyimpan..." : "Simpan"}</button>
    </form>
  );
}
