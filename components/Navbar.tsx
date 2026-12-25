"use client";

import { Heart, LogOut, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "@/app/auth-actions";
import type { CartItem } from "@/app/cart/page";
import CartDrawer from "./CartDrawer";
import SearchModal from "./SearchModal";

const links = [
  ["HOME", "/"],
  ["SHOP", "/products"],
  ["MAN", "/products?category=Man"],
  ["WOMAN", "/products?category=Woman"],
  ["UNISEX", "/products?category=Unisex"],
  ["ACCESSORIES", "/products?category=Accessories"],
];

export default function Navbar({ loggedIn, items }: { loggedIn: boolean; items: CartItem[] }) {
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<"cart" | "search" | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const isHome = usePathname() === "/";
  const count = items.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const color = scrolled || open ? "bg-[#0c0c0c] text-white" : isHome ? "bg-transparent text-white" : "bg-white text-black";
  const menu = links.map(([label, href]) => (
    <Link key={href} href={href} onClick={() => setOpen(false)} className="border-b border-transparent py-2 hover:border-current">
      {label}
    </Link>
  ));

  return (
    <>
    {!isHome && <div className="h-28" />}
    <header className={`fixed inset-x-0 top-0 z-40 font-ysabeau transition-colors duration-300 ${color}`}>
      <p className="bg-black py-2 text-center text-xs text-white">FREE SHIPPING ON ALL ORDERS OVER $100</p>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center px-4 py-3 lg:px-7">
        <div>
          <button className="lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
          <nav className="hidden gap-5 text-sm lg:flex">{menu}</nav>
        </div>
        <Link href="/" className="font-moda text-2xl tracking-[0.3em] md:text-4xl">SHNTY</Link>
        <div className="flex items-center justify-end gap-4">
          <button aria-label="Cari produk" onClick={() => setPanel("search")}><Search /></button>
          <Link href={loggedIn ? "/account" : "/login"} aria-label={loggedIn ? "Akun" : "Login"}>
            <UserRound />
          </Link>
          <Link href="/favorites" aria-label="Favorit"><Heart /></Link>
          <button onClick={() => setPanel("cart")} aria-label={`Cart, ${count} item`} className="relative">
            <ShoppingBag />
            {count > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs">
                {count}
              </span>
            )}
          </button>
          {loggedIn && (
            <form action={logout} className="flex">
              <button aria-label="Logout"><LogOut /></button>
            </form>
          )}
        </div>
      </div>
      {open && <nav className="flex flex-col px-4 pb-4 text-sm lg:hidden">{menu}</nav>}
    </header>
    {panel === "cart" && <CartDrawer items={items} onClose={() => setPanel(null)} />}
    {panel === "search" && <SearchModal onClose={() => setPanel(null)} />}
    </>
  );
}
