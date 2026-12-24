import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OrderActions from "./OrderActions";

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");

  const { data: orders, error } = await supabase
    .from("transactions")
    .select("id, status, payment_status, final_price, total_products, created_at")
    .eq("user_id", auth.claims.sub)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  return (
    <main className="mx-auto max-w-2xl px-4">
      <h1 className="title">Riwayat Pesanan</h1>
      {orders.length === 0 && <p className="mt-4">Belum ada pesanan.</p>}
      <ul className="flex flex-col gap-4">
        {orders.map((o) => (
          <li key={o.id} className="panel">
            <Link href={`/orders/${o.id}`} className="underline">
              {new Date(o.created_at).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })}
            </Link>
            <p>
              {o.total_products} item · ${Number(o.final_price).toFixed(2)}
            </p>
            <p>
              {o.status} · {o.payment_status}
            </p>
            <OrderActions id={o.id} status={o.status} />
          </li>
        ))}
      </ul>
    </main>
  );
}
