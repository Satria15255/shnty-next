import Link from "next/link";
import { getMyOrder, OrderItems, YouMightLike } from "@/lib/orders";

export default async function SuccessOrder({ params }: { params: Promise<{ id: string }> }) {
  const order = await getMyOrder((await params).id);
  const unpaid = order.status === "Pending" && order.payment_method === "Transfer";

  return (
    <main className="mx-auto max-w-5xl px-4">
      <h1 className="title text-center">Your Order is Confirmed! 🎉</h1>
      <p className="mb-8 text-center text-sm text-gray-600">
        {unpaid ? "Make your payment using the button below." : "Wait for the order process, and check Order Updates."}
      </p>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="panel text-sm">
          <h2 className="mb-2 text-lg font-semibold">Order Info</h2>
          <p>Status: {order.status}</p>
          <p>Payment Method: {order.payment_method}</p>
          <p>Payment Status: {order.payment_status}</p>
          <p>Phone Number: {order.phone_number}</p>
          <p>Address: {order.shipping_address}</p>
        </section>
        <section className="panel">
          <h2 className="text-lg font-semibold">Your Order</h2>
          <OrderItems items={order.transaction_items} />
          <div className="mt-3 text-sm">
            <p>Shipping: Free</p>
            <p>Discount: ${Number(order.discount_amount).toFixed(2)}</p>
            <p className="text-lg font-bold">Total: ${Number(order.final_price).toFixed(2)}</p>
          </div>
        </section>
      </div>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn-outline flex items-center">Continue Shopping</Link>
        {unpaid && <Link href={`/paymentOrder/${order.id}`} className="btn">Pay Now</Link>}
      </div>
      <YouMightLike />
    </main>
  );
}
