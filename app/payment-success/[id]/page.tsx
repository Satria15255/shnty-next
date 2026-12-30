import Steps from "@/components/Steps";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getMyOrder, OrderDetails, YouMightLike } from "@/lib/orders";

export default async function PaymentSuccess({ params }: { params: Promise<{ id: string }> }) {
  const order = await getMyOrder((await params).id);
  const cod = order.payment_method === "Cash on Delivery";
  if (!cod && order.payment_status !== "Paid") redirect(`/orders/${order.id}`);

  return (
    <main className="mx-auto max-w-7xl p-4 md:pt-10">
      <Steps method={order.payment_method} current="done" />
      <header className="flex flex-col items-center pt-4 text-center font-ysabeau">
        <div className="rounded-full bg-green-100 p-6">
          <div className="rounded-full bg-green-200 p-6"><CircleCheck className="h-20 w-20 text-green-600" /></div>
        </div>
        <h1 className="pb-3 text-4xl font-bold text-green-600">Thank You</h1>
        <p className="pb-6 text-xl">{cod ? "Your order has been processed" : "Your payment was successful and your order is being processed."}</p>
      </header>
      <OrderDetails order={order} />
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        <Link href="/orders" className="btn">My Orders</Link>
        <Link href="/" className="btn-outline flex items-center justify-center !py-3">Continue Shopping</Link>
      </div>
      <YouMightLike />
    </main>
  );
}
