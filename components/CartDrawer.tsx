"use client";

import { Minus, Plus, ShoppingBasket, X } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { removeItem, updateQuantity } from "@/app/cart/actions";
import type { CartItem } from "@/app/cart/page";

function Item({ item }: { item: CartItem }) {
  const [message, action, pending] = useActionState(updateQuantity, "");
  const step =
    "cursor-pointer px-2 py-1 text-gray-400 hover:text-black disabled:opacity-30";
  const discount = Number(item.discount_percent);

  return (
    <li className="flex gap-3 border-b border-gray-300 py-2 md:gap-4">
      <img
        src={item.products.image}
        alt={item.products.name}
        className="h-25 w-25 shrink-0 rounded object-cover md:h-20 md:w-20 lg:h-25 lg:w-25"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-around gap-2">
        <p className="text-sm font-medium md:text-lg">{item.products.name}</p>
        <div className="flex w-full justify-between items-center gap-x-6 gap-y-1">
          <p className="text-xs font-semibold text-gray-600 lg:text-sm">
            Size: {item.size}
          </p>
          <div className="flex items-center gap-2 text-sm">
            {discount > 0 && (
              <>
                <span>{discount}% OFF</span>
                <s>${Number(item.price).toFixed(2)}</s>
              </>
            )}
            <span className="text-lg font-semibold text-yellow-500">
              ${Number(item.final_price).toFixed(2)}
            </span>
          </div>
        </div>
        <div className="flex justify-between">
          <form
            action={action}
            className="flex items-center rounded-sm border border-gray-200 text-sm"
          >
            <input type="hidden" name="productId" value={item.product_id} />
            <input type="hidden" name="size" value={item.size} />
            <button
              name="quantity"
              value={item.quantity - 1}
              disabled={pending || item.quantity <= 1}
              aria-label="Kurangi"
              className={step}
            >
              <Minus size={14} />
            </button>
            <span className="px-2 md:px-4">{item.quantity}</span>
            <button
              name="quantity"
              value={item.quantity + 1}
              disabled={pending}
              aria-label="Tambah"
              className={step}
            >
              <Plus size={14} />
            </button>
          </form>
          <form action={removeItem}>
            <input type="hidden" name="id" value={item.id} />
            <button className="cursor-pointer text-xs text-gray-500 hover:text-red-500 md:text-sm">
              Remove
            </button>
          </form>
        </div>
        {message && (
          <p role="alert" className="text-xs text-red-600">
            {message}
          </p>
        )}
      </div>
    </li>
  );
}

export default function CartDrawer({
  items,
  onClose,
}: {
  items: CartItem[];
  onClose: () => void;
}) {
  const total = items.reduce(
    (s, i) => s + Number(i.final_price) * i.quantity,
    0,
  );
  const action =
    "flex h-12 items-center justify-center rounded-md border border-black text-lg";

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-black/20"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-label="Keranjang"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full flex-col bg-white text-black md:w-1/2 lg:w-2/5 xl:w-1/4"
      >
        <header className="grid grid-cols-[2rem_1fr_2rem] items-center border-b border-gray-400 p-5">
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="cursor-pointer text-gray-600 hover:text-black"
          >
            <X />
          </button>
          <p className="text-center font-semibold lg:text-2xl">Your cart</p>
        </header>
        <div className="flex-1 overflow-y-auto p-3 lg:p-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 pt-10 text-center">
              <ShoppingBasket className="h-24 w-24 text-gray-300" />
              <p className="font-ysabeau text-2xl font-semibold">
                Your cart is empty
              </p>
              <p className="max-w-xs font-montserrat text-sm text-gray-700">
                You may check out all the available products and buy some in the
                shop
              </p>
              <Link href="/products" onClick={onClose} className="btn">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <ul>
              {items.map((i) => (
                <Item key={i.id} item={i} />
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-gray-400 p-4 pb-6">
          <div className="flex justify-between">
            <div>
              <p className="font-semibold md:text-lg">Sub Total</p>
              <p className="text-xs font-medium text-gray-700">
                Tax and shipping calculated at checkout
              </p>
            </div>
            {items.length > 0 && (
              <p className="font-semibold text-yellow-500 md:text-xl">
                ${total.toFixed(2)}
              </p>
            )}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {items.length === 0 ? (
              <span
                className={`${action} !border-gray-200 bg-gray-200 text-white`}
              >
                Check Out Now
              </span>
            ) : (
              <Link
                href="/checkout"
                onClick={onClose}
                className={`${action} bg-black text-white hover:bg-white hover:text-black`}
              >
                Check Out Now
              </Link>
            )}
            <Link
              href="/cart"
              onClick={onClose}
              className={`${action} hover:bg-black hover:text-white`}
            >
              View Cart
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
