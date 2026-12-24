import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.claims.sub)
    .single();
  if (profile?.role !== "admin") redirect("/");

  return (
    <div className="mx-auto max-w-5xl px-4">
      <nav className="mb-6 flex flex-wrap gap-2">
        <Link href="/admin/dashboard" className="btn-outline">Dashboard</Link>
        <Link href="/admin/products" className="btn-outline">Produk</Link>
        <Link href="/admin/orders" className="btn-outline">Pesanan</Link>
        <Link href="/admin/vouchers" className="btn-outline">Voucher</Link>
        <Link href="/admin/users" className="btn-outline">User</Link>
      </nav>
      {children}
    </div>
  );
}
