"use client";

import { useActionState } from "react";
import { addToCart } from "@/app/cart/actions";

export default function AddToCart({
  productId,
  variants,
}: {
  productId: string;
  variants: { size: string; stock: number }[];
}) {
  const [message, action, pending] = useActionState(addToCart, "");
  const soldOut = variants.every((v) => v.stock === 0);

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="quantity" value="1" />
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => (
          <label key={v.size} className={`cursor-pointer rounded-md border px-4 py-2 text-sm has-checked:bg-black has-checked:text-white ${v.stock === 0 ? "opacity-40" : ""}`}>
            <input className="sr-only" type="radio" name="size" value={v.size} required disabled={v.stock === 0} /> {v.size} <span className="text-xs opacity-60">· Stock Left {v.stock}</span>
          </label>
        ))}
      </div>
      <button name="intent" value="checkout" disabled={pending || soldOut} className="btn-outline">Checkout</button>
      <button disabled={pending || soldOut} className="btn">
        {soldOut ? "Stok habis" : pending ? "Memproses..." : "Add to cart"}
      </button>
      {message && <p role="status" className="alert">{message}</p>}
    </form>
  );
}
