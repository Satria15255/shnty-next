import Link from "next/link";
import { redirect } from "next/navigation";
import { getMyOrder, OrderItems, YouMightLike } from "@/lib/orders";

export default async function PaymentSuccess({ params }: { params: Promise<{ id: string }> }) {
  const order = await getMyOrder((await params).id);
  if (order.payment_status !== "Paid") redirect(`/orders/${order.id}`);

  return (
    <main className="mx-auto max-w-3xl px-4 text-center">
      <h1 className="title">Thank You</h1>
      <p className="mb-6">Your payment was successful and your order is being processed.</p>
      <div className="text-left"><OrderItems items={order.transaction_items} /></div>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/orders" className="btn">My Orders</Link>
        <Link href="/" className="btn-outline flex items-center">Continue Shopping</Link>
      </div>
      <YouMightLike />
    </main>
  );
}
