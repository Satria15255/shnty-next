"use client";

import { CircleUserRound, CreditCard, Home, LogOut } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { logout } from "@/app/auth-actions";

const item = "flex items-center gap-2 px-1 py-2 text-sm font-bold text-gray-600 hover:text-black";

export default function ProfileDrawer({ name, onClose }: { name: string; onClose: () => void }) {
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-end bg-black/10" onClick={onClose}>
      <div role="dialog" aria-label="Menu akun" onClick={(e) => e.stopPropagation()} className="mt-24 mr-4 w-1/2 min-w-48 rounded-3xl bg-white p-5 text-black shadow-xl transition duration-200 ease-out starting:translate-y-2 starting:opacity-0 md:mr-10 md:w-56 lg:w-72">
        <div className="flex justify-center py-2">
          <CircleUserRound size={50} />
        </div>
        <p className="border-b border-gray-500 pb-3 text-center font-bold break-words lg:text-2xl">Hello {name}!</p>
        <Link href="/account" onClick={onClose} className={`${item} mt-2`}>
          <Home size={16} /> Profile
        </Link>
        <Link href="/orders" onClick={onClose} className={item}>
          <CreditCard size={16} /> My Orders
        </Link>
        <form action={logout} onSubmit={onClose}>
          <button className={`${item} w-full cursor-pointer hover:!text-red-500`}>
            <LogOut size={16} /> Logout
          </button>
        </form>
      </div>
    </div>
  );
}
