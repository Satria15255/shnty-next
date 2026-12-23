"use client";

import { useActionState } from "react";
import { removeItem, updateQuantity } from "./actions";
import type { CartItem } from "./page";

export default function CartRow({ item }: { item: CartItem }) {
  const [message, action, pending] = useActionState(updateQuantity, "");

  return (
    <li className="flex gap-4 border-b py-4">
      <img src={item.products.image} alt={item.products.name} className="h-28 w-20 object-cover" />
      <div className="flex flex-col gap-2">
        <p className="font-medium">
          {item.products.name} ({item.size})
        </p>
        <p>${Number(item.final_price).toFixed(2)}</p>
        <form action={action} key={item.quantity} className="flex gap-2">
          <input type="hidden" name="productId" value={item.product_id} />
          <input type="hidden" name="size" value={item.size} />
          <input name="quantity" type="number" min={1} defaultValue={item.quantity} aria-label="Jumlah" className="w-20 border px-2" />
          <button disabled={pending} className="border px-3">Update</button>
        </form>
        <form action={removeItem}>
          <input type="hidden" name="id" value={item.id} />
          <button className="underline">Hapus</button>
        </form>
        {message && <p role="alert">{message}</p>}
      </div>
    </li>
  );
}
