import Link from "next/link";
import { getMyOrder, OrderDetails } from "@/lib/orders";
import OrderActions from "../OrderActions";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const order = await getMyOrder((await params).id);

  return (
    <main className="mx-auto max-w-7xl p-4 md:pt-10">
      <OrderDetails order={order} />
      <div className="flex flex-wrap items-start gap-3 pt-6 md:justify-end">
        <OrderActions id={order.id} status={order.status} />
        <div className="mt-2 flex gap-3">
          {order.status === "Pending" && <Link href={`/paymentOrder/${order.id}`} className="btn-outline">Pay Now</Link>}
          <Link href="/orders" className="btn-outline">My Orders</Link>
          <Link href="/" className="btn-outline">Continue Shopping</Link>
        </div>
      </div>
    </main>
  );
}
