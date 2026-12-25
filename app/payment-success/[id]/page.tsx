import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { dateTime, getMyOrder, money, OrderItems, Row, YouMightLike } from "@/lib/orders";

const box = "mt-4 flex flex-col gap-3 rounded-xl border border-gray-200 p-4 font-ysabeau text-sm lg:text-lg";
const heading = "mt-10 font-montserrat text-lg font-semibold md:text-xl";

export default async function PaymentSuccess({ params }: { params: Promise<{ id: string }> }) {
  const order = await getMyOrder((await params).id);
  const cod = order.payment_method === "Cash on Delivery";
  if (!cod && order.payment_status !== "Paid") redirect(`/orders/${order.id}`);

  return (
    <main className="mx-auto max-w-7xl p-4 md:pt-10">
      <header className="flex flex-col items-center pt-4 text-center font-ysabeau">
        <div className="rounded-full bg-green-100 p-6">
          <div className="rounded-full bg-green-200 p-6"><CircleCheck className="h-20 w-20 text-green-600" /></div>
        </div>
        <h1 className="pb-3 text-4xl font-bold text-green-600">Thank You</h1>
        <p className="pb-6 text-xl">{cod ? "Your order has been processed" : "Your payment was successful and your order is being processed."}</p>
      </header>
      <p className={heading}>📦 Product Order:</p>
      <div className="p-3"><OrderItems items={order.transaction_items} /></div>
      <p className={heading}>🧾 Order Details:</p>
      <div className={box}>
        <Row label="Order ID:">{order.id}</Row>
        <Row label="Order Time:">{dateTime(order.created_at)}</Row>
        <Row label="Order Status:">{order.status}</Row>
      </div>
      <p className={heading}>👤 Contact Details:</p>
      <div className={box}>
        <Row label="Name :">{order.name}</Row>
        <Row label="Address :">{order.shipping_address}</Row>
        <Row label="Phone Number :">{order.phone_number}</Row>
      </div>
      <p className={heading}>💳 Payment Details:</p>
      <div className={box}>
        <Row label="Total Price:">{money(order.total_price)}</Row>
        <Row label="Voucher:">{order.voucher_code ?? "Not Used"}</Row>
        <Row label="Total Saving:">- {money(order.discount_amount)}</Row>
        <Row label="Total Paid:">{money(order.final_price)}</Row>
        <Row label="Payment Method:">{order.payment_method}</Row>
      </div>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        <Link href="/orders" className="btn">My Orders</Link>
        <Link href="/" className="btn-outline flex items-center justify-center !py-3">Continue Shopping</Link>
      </div>
      <YouMightLike />
    </main>
  );
}
