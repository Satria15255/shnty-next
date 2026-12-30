"use client";

import { Minus, Plus } from "lucide-react";
import { useActionState } from "react";
import { removeItem, updateQuantity } from "./actions";
import type { CartItem } from "./page";

export default function CartRow({ item }: { item: CartItem }) {
  const [message, action, pending] = useActionState(updateQuantity, "");
  const step = "cursor-pointer px-2 py-1 text-gray-400 hover:text-black disabled:opacity-30";
  const discount = Number(item.discount_percent);

  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-gray-300 py-2 lg:grid-cols-[1fr_8rem_6rem]">
      <div className="flex gap-3">
        <img src={item.products.image} alt={item.products.name} className="h-25 w-25 shrink-0 rounded object-cover md:h-20 md:w-20 lg:h-25 lg:w-25" />
        <div className="flex min-w-0 flex-col justify-between gap-2">
          <p className="text-sm font-medium">{item.products.name}</p>
          <div className="flex flex-wrap items-center gap-x-6 text-sm">
            <span className="text-xs font-semibold text-gray-600 lg:text-sm">Size: {item.size}</span>
            {discount > 0 && (
              <span className="flex gap-2">{discount}% OFF <s>${Number(item.price).toFixed(2)}</s></span>
            )}
            <span className="text-lg font-semibold text-yellow-500">${Number(item.final_price).toFixed(2)}</span>
          </div>
          <form action={removeItem}>
            <input type="hidden" name="id" value={item.id} />
            <button className="cursor-pointer text-xs text-gray-500 hover:text-red-500 md:text-sm">Remove</button>
          </form>
          {message && <p role="alert" className="text-xs text-red-600">{message}</p>}
        </div>
      </div>
      <form action={action} className="flex items-center justify-self-start rounded-sm border border-gray-200 py-1 text-sm">
        <input type="hidden" name="productId" value={item.product_id} />
        <input type="hidden" name="size" value={item.size} />
        <button name="quantity" value={item.quantity - 1} disabled={pending || item.quantity <= 1} aria-label="Decrease" className={step}><Minus size={14} /></button>
        <span className="px-2 md:px-4">{item.quantity}</span>
        <button name="quantity" value={item.quantity + 1} disabled={pending} aria-label="Increase" className={step}><Plus size={14} /></button>
      </form>
      <p className="hidden text-center text-lg font-semibold text-yellow-500 lg:block">${(Number(item.final_price) * item.quantity).toFixed(2)}</p>
    </li>
  );
}
