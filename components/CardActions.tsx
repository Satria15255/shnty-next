"use client";

import { Heart, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import AddToCart from "@/app/products/[id]/AddToCart";
import { toggleFavorite } from "@/app/favorites/actions";

const round = "cursor-pointer rounded-full bg-white p-3 text-black shadow-lg transition hover:bg-black hover:text-white";

export default function CardActions({
  id,
  name,
  variants,
}: {
  id: string;
  name: string;
  variants: { size: string; stock: number }[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="absolute inset-x-0 bottom-3 flex justify-center gap-3 transition md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
        <form action={toggleFavorite}>
          <input type="hidden" name="productId" value={id} />
          <button className={round} aria-label="Tambah ke favorit"><Heart size={18} /></button>
        </form>
        <Link href={`/products/${id}`} className={round} aria-label="Lihat produk"><Search size={18} /></Link>
        <button className={round} aria-label="Beli" onClick={() => setOpen(true)}><ShoppingBag size={18} /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-label={name} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-xl bg-white p-5 text-black">
            <div className="mb-4 flex justify-between gap-3">
              <p className="font-medium">{name}</p>
              <button onClick={() => setOpen(false)} aria-label="Tutup"><X /></button>
            </div>
            <AddToCart productId={id} variants={variants} />
          </div>
        </div>
      )}
    </>
  );
}
