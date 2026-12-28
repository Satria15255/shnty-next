import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AccountShell from "@/components/AccountShell";
import OrderActions from "./OrderActions";

const statuses = ["Pending", "Processing", "Shipped", "Delivered", "Completed", "Cancelled", "Expired"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");

  let query = supabase
    .from("transactions")
    .select("id, status, payment_status, final_price, total_products, created_at, transaction_items(id, name, image, size, quantity)")
    .eq("user_id", auth.claims.sub)
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data: orders, error } = await query;
  if (error) throw new Error(error.message);

  return (
    <AccountShell active="orders">
      <div className="max-w-3xl">
      <h1 className="title">Riwayat Pesanan</h1>
      <nav className="mb-6 flex gap-2 overflow-x-auto">
        {["", ...statuses].map((s) => (
          <Link key={s} href={s ? `/orders?status=${s}` : "/orders"} className={(status ?? "") === s ? "btn !py-2" : "btn-outline"}>{s || "All"}</Link>
        ))}
      </nav>
      {orders.length === 0 && (
        <p className="py-10 text-center">Oops!! It looks like you haven’t ordered anything yet. <Link href="/products" className="underline">View More</Link></p>
      )}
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
            <ul className="my-3 flex flex-col gap-2">
              {o.transaction_items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 text-sm">
                  <img src={i.image ?? ""} alt="" className="h-16 w-12 rounded object-cover" />
                  {i.name} ({i.size}) × {i.quantity}
                </li>
              ))}
            </ul>
            <OrderActions id={o.id} status={o.status} />
          </li>
        ))}
      </ul>
      </div>
    </AccountShell>
  );
}
