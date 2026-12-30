import Steps from "@/components/Steps";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { dateTime, getMyOrder, money, OrderItems, Row, YouMightLike } from "@/lib/orders";

const box = "flex flex-col gap-3 rounded-xl border border-gray-200 p-3";
const heading = "font-montserrat font-semibold";

export default async function SuccessOrder({ params }: { params: Promise<{ id: string }> }) {
  const order = await getMyOrder((await params).id);
  const unpaid = order.status === "Pending" && order.payment_method === "Transfer";
  const info = [
    ["Order Date", dateTime(order.created_at)],
    ["Status", order.status],
    ["Payment Method", order.payment_method],
    ["Payment Status", order.payment_status],
    ["Phone Number", order.phone_number],
    ["Address", order.shipping_address],
  ];

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 p-4 md:pt-10">
      {!["Cancelled", "Expired"].includes(order.status) && (
        <Steps method={order.payment_method} current={unpaid ? 3 : "done"} />
      )}
      <div className="flex flex-col items-center gap-3 text-center">
        <CircleCheck className="h-20 w-20 text-green-600 md:h-28 md:w-28" />
        <h1 className="font-montserrat text-lg font-semibold text-green-600 md:pb-6 md:text-3xl">Your Order is Confirmed! 🎉</h1>
        <p className="text-sm break-all text-gray-600">Order ID : {order.id}</p>
      </div>
      <div className={box}>
        <p className={heading}>Order Updates</p>
        {unpaid ? (
          <p className="text-sm text-red-700">Make your payment using the navigation button below, and your order will be processed immediately.</p>
        ) : (
          <p className="text-sm text-gray-600">Wait for the order process, and check periodically during this time.</p>
        )}
      </div>
      <div className={box}>
        <p className={heading}>Order Info</p>
        <div className="grid gap-4 md:grid-cols-3">
          {info.map(([label, value]) => (
            <p key={label} className="flex flex-col text-gray-600">
              {label}:<span className="font-ysabeau text-sm font-bold text-black lg:text-xl">{value}</span>
            </p>
          ))}
        </div>
      </div>
      <div className="p-3">
        <p className={heading}>Your Order</p>
        <OrderItems items={order.transaction_items} />
      </div>
      <div className={box}>
        <p className={heading}>Order Summary</p>
        <Row label="Subtotal:">{money(order.total_price)}</Row>
        <Row label="Saving:">{money(order.discount_amount)}</Row>
        <Row label="Delivery:">Free</Row>
        <Row label="Total:"><b className="text-xl text-yellow-500">{money(order.final_price)}</b></Row>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Link href="/" className="btn-outline flex items-center justify-center !py-3">Continue Shopping</Link>
        {unpaid && <Link href={`/paymentOrder/${order.id}`} className="btn">Paid Now</Link>}
      </div>
      <YouMightLike />
    </main>
  );
}
