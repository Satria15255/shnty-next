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

export async function YouMightLike() {
  const products = (await getProducts()).slice(0, 4);
  return (
    <section className="mt-16">
      <h2 className="title">You Might Like</h2>
      <ProductGrid products={products} />
    </section>
  );
}
