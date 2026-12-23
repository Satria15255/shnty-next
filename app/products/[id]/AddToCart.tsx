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
          <label key={v.size} className={`border px-3 py-1 ${v.stock === 0 ? "opacity-40" : ""}`}>
            <input type="radio" name="size" value={v.size} required disabled={v.stock === 0} /> {v.size} ({v.stock})
          </label>
        ))}
      </div>
      <button disabled={pending || soldOut} className="border p-2">
        {soldOut ? "Stok habis" : pending ? "Memproses..." : "Add to cart"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
