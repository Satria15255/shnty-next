import Steps from "@/components/Steps";
import { ShoppingBasket } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CartRow from "./CartRow";
import CartSummary from "./CartSummary";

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
    <main className="mx-auto max-w-7xl px-4">
      <div className="pt-4"><Steps current={0} /></div>
      <h1 className="py-10 text-center font-montserrat text-xl lg:text-4xl">Your Shopping Cart</h1>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 text-center">
          <ShoppingBasket className="h-24 w-24 text-gray-300" />
          <p className="font-ysabeau text-2xl font-semibold">Your cart is empty</p>
          <p className="max-w-xs font-montserrat text-sm text-gray-700">You may check out all the available products and buy some in the shop</p>
          <Link href="/products" className="btn">Continue Shopping</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-5 md:flex-row">
          <section className="w-full md:w-3/5">
            <p className="py-2 font-montserrat text-lg font-semibold">Cart Items</p>
            <div className="hidden grid-cols-[1fr_8rem_6rem] gap-3 border-t border-gray-400 py-4 text-sm font-semibold text-gray-400 lg:grid">
              <span>PRODUCTS</span><span>QUANTITY</span><span className="text-center">TOTAL</span>
            </div>
            <ul className="border-t border-gray-400">
              {items.map((item) => <CartRow key={item.id} item={item} />)}
            </ul>
            <Link href="/products" className="mt-4 inline-block w-40 border-b border-gray-400 pb-1 text-center font-ysabeau text-gray-600 hover:text-black">Continue Shopping</Link>
          </section>
          <CartSummary total={total} />
        </div>
      )}
    </main>
  );
}
