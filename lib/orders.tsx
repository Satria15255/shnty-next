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
    <ul>
      {items.map((i) => (
        <li key={i.id} className="flex gap-3 border-b py-3 text-sm">
          <img src={i.image} alt="" className="h-20 w-16 rounded object-cover" />
          <div className="flex-1">
            <p className="font-medium">{i.name}</p>
            <p>Size : {i.size} × {i.quantity}</p>
          </div>
          <p>${Number(i.subtotal).toFixed(2)}</p>
        </li>
      ))}
    </ul>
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
