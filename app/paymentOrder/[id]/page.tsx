import { redirect } from "next/navigation";
import PayForm from "@/app/orders/[id]/PayForm";
import { getMyOrder, OrderItems } from "@/lib/orders";

export default async function PaymentOrder({ params }: { params: Promise<{ id: string }> }) {
  const order = await getMyOrder((await params).id);
  if (order.status !== "Pending") redirect(`/orders/${order.id}`);

  return (
    <main className="panel mx-auto max-w-lg">
      <h1 className="title">Payment</h1>
      <p className="alert">Simulasi pembayaran. Jangan masukkan data kartu asli.</p>
      <OrderItems items={order.transaction_items} />
      <p className="mt-3 text-lg font-bold">Total: ${Number(order.final_price).toFixed(2)}</p>
      <PayForm id={order.id} />
    </main>
  );
}
