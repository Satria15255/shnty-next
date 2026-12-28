import { notFound, redirect } from "next/navigation";
import ProductGrid from "@/components/ProductGrid";
import { getProducts } from "@/lib/products";
import { createClient } from "@/lib/supabase/server";

export async function getMyOrder(id: string) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");
  const { data } = await supabase
    .from("transactions")
    .select("*, transaction_items(id, name, image, size, quantity, subtotal)")
    .eq("id", id)
    .eq("user_id", auth.claims.sub)
    .maybeSingle();
  if (!data) notFound();
  return data;
}

export function OrderItems({ items }: { items: { id: string; name: string; image: string; size: string; quantity: number; subtotal: number }[] }) {
  return (
    <ul className="mt-1 border-t">
      {items.map((i) => (
        <li key={i.id} className="flex items-center gap-4 border-b border-gray-300 py-3">
          <img src={i.image} alt="" className="h-24 w-16 rounded object-cover md:w-20" />
          <div className="flex-1">
            <p className="font-semibold lg:text-xl">{i.name}</p>
            <p className="flex gap-8 font-ysabeau text-sm md:text-lg">
              <span>Size : <b>{i.size}</b></span>
              <span>Qty : <b>{i.quantity}</b></span>
            </p>
          </div>
          <p className="font-semibold text-yellow-500 md:text-xl">${(Number(i.subtotal) / i.quantity).toFixed(2)}</p>
        </li>
      ))}
    </ul>
  );
}

export const money = (n: number) => `$${Number(n).toFixed(2)}`;
export const dateTime = (d: string) => new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Jakarta" });

export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <p className="flex justify-between gap-4">
      <span>{label}</span>
      <span className="text-right break-all">{children}</span>
    </p>
  );
}

const box = "mt-4 flex flex-col gap-3 rounded-xl border border-gray-200 p-4 font-ysabeau text-sm lg:text-lg";
const heading = "mt-10 font-montserrat text-lg font-semibold md:text-xl";

export function OrderDetails({ order }: { order: Awaited<ReturnType<typeof getMyOrder>> }) {
  return (
    <>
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
        <Row label="Payment Method:">{order.payment_method} {order.transfer_provider}</Row>
        {order.payment_method === "Transfer" && (
          <>
            <Row label="Payment Status:">{order.payment_status}</Row>
            <Row label="Paid At:">{order.paid_at ? dateTime(order.paid_at) : "-"}</Row>
          </>
        )}
      </div>
    </>
  );
}

export async function YouMightLike() {
  const products = (await getProducts()).slice(0, 4);
  return (
    <section className="mt-16">
      <h2 className="title">You Might Like</h2>
      <ProductGrid products={products} />
    </section>
  );
}
