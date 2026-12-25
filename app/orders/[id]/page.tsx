import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import OrderActions from "../OrderActions";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");

  const { data: order } = await supabase
    .from("transactions")
    .select("*, transaction_items(id, name, size, quantity, subtotal)")
    .eq("id", id)
    .maybeSingle();
  if (!order) notFound();

  return (
    <main className="mx-auto panel mx-auto max-w-lg">
      <h1 className="title">Pesanan</h1>
      <p>Status: {order.status} · Pembayaran: {order.payment_status}</p>
      <ul className="my-4">
        {order.transaction_items.map((i: { id: string; name: string; size: string; quantity: number; subtotal: number }) => (
          <li key={i.id}>{i.name} ({i.size}) × {i.quantity} = ${Number(i.subtotal).toFixed(2)}</li>
        ))}
      </ul>
      <p>Diskon voucher: ${Number(order.discount_amount).toFixed(2)}</p>
      <p className="font-bold">Total: ${Number(order.final_price).toFixed(2)}</p>
      {order.status === "Pending" && <Link href={`/paymentOrder/${order.id}`} className="btn mt-4 block">Pay Now</Link>}
      <OrderActions id={order.id} status={order.status} />
    </main>
  );
}
