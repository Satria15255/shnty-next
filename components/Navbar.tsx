"use client";

import { Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { setFavoriteIds } from "@/lib/favorites-store";
import ProfileDrawer from "./ProfileDrawer";
import type { CartItem } from "@/app/cart/page";
import CartDrawer from "./CartDrawer";
import NavDropdown from "./NavDropdown";
import MobileMenu from "./MobileMenu";
import SearchModal from "./SearchModal";

const links = [
  ["HOME", "/"],
  ["SHOP", "/products"],
];

export default function Navbar({ loggedIn, items, favorites, name, email }: { loggedIn: boolean; items: CartItem[]; favorites: string[]; name: string; email: string }) {
  useEffect(() => setFavoriteIds(favorites), [favorites]);
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<"cart" | "search" | "profile" | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const isHome = usePathname() === "/";
  const count = items.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const openCart = () => setPanel("cart");
    window.addEventListener("cart:open", openCart);
    return () => window.removeEventListener("cart:open", openCart);
  }, []);

  const color = scrolled ? "bg-[#0c0c0c] text-white" : isHome ? "bg-transparent text-white" : "bg-white text-black";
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
          <div className="hidden items-center gap-5 text-xs lg:flex xl:text-sm">
            {menu}
            <NavDropdown />
          </div>
        </div>
        <Link href="/" className="font-moda text-2xl tracking-[0.3em] md:text-4xl">SHNTY</Link>
        <div className="flex items-center justify-end gap-4">
          <button aria-label="Search products" className="hidden lg:block" onClick={() => setPanel("search")}><Search /></button>
          {loggedIn ? (
            <>
              <Link href="/account" aria-label="Account" className="md:hidden"><UserRound /></Link>
              <button aria-label="Account" onClick={() => setPanel("profile")} className="hidden md:block"><UserRound /></button>
            </>
          ) : (
            <Link href="/login" aria-label="Login"><UserRound /></Link>
          )}
          <Link href="/favorites" aria-label="Favorites" className="hidden lg:block"><Heart /></Link>
          <button onClick={() => setPanel("cart")} aria-label={`Cart, ${count} item`} className="relative hidden md:block">
            <ShoppingBag />
            {count > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs">
                {count}
              </span>
            )}
          </button>
          <Link href="/cart" aria-label={`Cart, ${count} item`} className="relative md:hidden">
            <ShoppingBag />
            {count > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
    {open && <MobileMenu user={loggedIn ? { name, email } : null} onClose={() => setOpen(false)} />}
    {panel === "cart" && <CartDrawer items={items} onClose={() => setPanel(null)} />}
    {panel === "profile" && <ProfileDrawer name={name} onClose={() => setPanel(null)} />}
    {panel === "search" && <SearchModal onClose={() => setPanel(null)} />}
    </>
  );
}
