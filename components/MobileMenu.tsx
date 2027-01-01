"use client";

import { CircleUserRound, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { logout } from "@/app/auth-actions";
import NavDropdown from "./NavDropdown";
import SmoothArea from "./SmoothArea";

export default function MobileMenu({ user, onClose }: { user: { name: string; email: string } | null; onClose: () => void }) {
  const router = useRouter();
  const account = user ? [["My Account", "/my-account"]] : [["Login", "/login"], ["Register", "/register"]];
  const link = "border-t border-gray-300 py-4";

  return (
    <div className="fixed inset-0 z-50 flex bg-black/20 lg:hidden" onClick={onClose}>
      <aside onClick={(e) => e.stopPropagation()} className="flex h-full w-2/3 flex-col bg-white text-sm text-black transition-transform duration-300 ease-out starting:-translate-x-full">
        <SmoothArea className="flex-1">
        <div className="flex flex-col p-5">
        <div className="flex items-center justify-between pb-4">
          <Link href="/" onClick={onClose} className="font-moda text-xl tracking-widest md:text-4xl">SHNTY</Link>
          <button onClick={onClose} aria-label="Close menu"><X size={20} /></button>
        </div>
        {user && (
          <div className="flex items-center gap-2 pb-4">
            <CircleUserRound size={40} className="shrink-0" />
            <div className="min-w-0">
              <p>{user.name}</p>
              <p className="text-xs break-all text-gray-500">{user.email}</p>
            </div>
          </div>
        )}
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = String(new FormData(e.currentTarget).get("q")).trim();
            router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
            onClose();
          }}
          className="flex shrink-0 items-center rounded-2xl border border-gray-400 px-3"
        >
          <input name="q" placeholder="Search.." aria-label="Search products" className="w-full py-2 outline-none" />
          <button aria-label="Search"><Search size={18} /></button>
        </form>
        <Link href="/" onClick={onClose} className="py-4">Home</Link>
        <NavDropdown onNavigate={onClose} />
        {account.map(([label, href]) => (
          <Link key={href} href={href} onClick={onClose} className={link}>{label}</Link>
        ))}
        {user && (
          <form action={logout}>
            <button className={`${link} w-full cursor-pointer text-left text-red-500`}>Logout</button>
          </form>
        )}
        </div>
        </SmoothArea>
      </aside>
    </div>
  );
}
