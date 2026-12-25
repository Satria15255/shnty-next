"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { removeItem } from "@/app/cart/actions";
import type { CartItem } from "@/app/cart/page";

export default function CartDrawer({ items, onClose }: { items: CartItem[]; onClose: () => void }) {
  const total = items.reduce((s, i) => s + Number(i.final_price) * i.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/20" onClick={onClose}>
      <aside role="dialog" aria-label="Keranjang" onClick={(e) => e.stopPropagation()} className="flex h-full w-full flex-col bg-white p-5 text-black md:w-1/2 lg:w-2/5 xl:w-1/4">
        <div className="flex items-center justify-between border-b pb-3">
          <p className="text-lg font-semibold">Your cart</p>
          <button onClick={onClose} aria-label="Tutup"><X /></button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 && <p className="mt-10 text-center">Your cart is empty</p>}
          {items.map((i) => (
            <div key={i.id} className="flex gap-3 border-b py-3">
              <img src={i.products.image} alt="" className="h-24 w-20 rounded object-cover" />
              <div className="text-sm">
                <p className="font-medium">{i.products.name}</p>
                <p>{i.size} × {i.quantity}</p>
                <p className="font-semibold text-yellow-600">${Number(i.final_price).toFixed(2)}</p>
                <form action={removeItem}>
                  <input type="hidden" name="id" value={i.id} />
                  <button className="cursor-pointer underline">Remove</button>
                </form>
              </div>
            </div>
          ))}
        </div>
        {items.length === 0 ? (
          <Link href="/products" onClick={onClose} className="btn">Continue Shopping</Link>
        ) : (
          <>
            <p className="flex justify-between font-semibold"><span>Sub Total</span><span className="text-yellow-600">${total.toFixed(2)}</span></p>
            <p className="text-xs text-gray-500">Tax and shipping calculated at checkout</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link href="/cart" onClick={onClose} className="btn-outline flex items-center justify-center">View Cart</Link>
              <Link href="/checkout" onClick={onClose} className="btn">Check Out Now</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
