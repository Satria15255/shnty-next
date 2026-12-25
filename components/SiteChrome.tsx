"use client";

import { usePathname } from "next/navigation";

// Sembunyikan Navbar/Footer di halaman auth dan admin
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const hidden = path === "/login" || path === "/register" || path === "/admin" || path.startsWith("/admin/");
  return hidden ? null : <>{children}</>;
}
