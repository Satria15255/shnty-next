import Steps from "@/components/Steps";
import { redirect } from "next/navigation";
import Countdown from "@/components/Countdown";
import PayForm from "@/app/orders/[id]/PayForm";
import { getMyOrder, money, OrderItems, Row } from "@/lib/orders";

export default async function PaymentOrder({ params }: { params: Promise<{ id: string }> }) {
  const order = await getMyOrder((await params).id);
  if (order.status !== "Pending") redirect(`/orders/${order.id}`);

  return (
    <main className="mx-auto max-w-7xl p-4 md:pt-10">
      <Steps method="Transfer" current={3} />
      <h1 className="py-8 text-center font-montserrat text-xl font-semibold lg:text-4xl">Complete Your Payment 💳</h1>
      <div className="flex flex-col gap-6 md:flex-row">
        <section className="w-full md:w-1/2 lg:w-3/5">
          <p className="mb-2 text-xl font-semibold">🧾 Order Details:</p>
          <div className="p-3">
            <p className="font-montserrat font-semibold">Product:</p>
            <OrderItems items={order.transaction_items} />
          </div>
          <div className="flex flex-col gap-3 p-3 font-ysabeau text-sm lg:text-lg">
            <Row label="Order Id:">{order.id}</Row>
            <Row label="Status:">{order.status}</Row>
            <Row label="Total Price:">{money(order.total_price)}</Row>
            <Row label="Discount Amount:">- {money(order.discount_amount)}</Row>
            <Row label="Address:">{order.shipping_address}</Row>
            <Row label="Payment Method:">{order.payment_method}</Row>
            <div className="flex justify-between">
              <span>Payment Expired:</span>
              <Countdown expiresAt={order.payment_expired_at} />
            </div>
            <Row label="Total Paid:"><b className="text-xl text-yellow-500">{money(order.final_price)}</b></Row>
          </div>
        </section>
        <aside className="w-full self-start rounded-xl bg-gray-100 p-4 md:w-1/2 lg:w-2/5">
          <PayForm id={order.id} />
        </aside>
      </div>
    </main>
  );
}
