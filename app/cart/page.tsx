import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CartRow from "./CartRow";

export type CartItem = {
  id: string;
  product_id: string;
  size: string;
  quantity: number;
  price: number;
  discount_percent: number;
  final_price: number;
  products: { name: string; image: string };
};

export default async function CartPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");

  const { data, error } = await supabase
    .from("cart_items")
    .select("id, product_id, size, quantity, price, discount_percent, final_price, products(name, image)")
    .order("id");
  if (error) throw new Error(error.message);
  const items = data as unknown as CartItem[];
  const total = items.reduce((sum, i) => sum + Number(i.final_price) * i.quantity, 0);

  return (
    <main className="mx-auto max-w-3xl px-4">
      <h1 className="title">Shopping Cart</h1>
      {items.length === 0 ? (
        <p className="mt-4">
          Keranjang kosong. <Link href="/products" className="underline">Lihat produk</Link>
        </p>
      ) : (
        <>
          <ul>
            {items.map((item) => (
              <CartRow key={item.id} item={item} />
            ))}
          </ul>
          <p className="mt-4 text-right text-xl font-bold">Total: ${total.toFixed(2)}</p>
          <Link href="/checkout" className="btn mt-4 block">Checkout</Link>
        </>
      )}
    </main>
  );
}
