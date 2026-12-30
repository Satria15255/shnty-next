import { HeartOff } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import ProductGrid from "@/components/ProductGrid";
import { getProducts } from "@/lib/products";
import { createClient } from "@/lib/supabase/server";

export default async function FavoritesPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");

  const [{ data, error }, products] = await Promise.all([supabase.from("favorites").select("product_id"), getProducts()]);
  if (error) throw new Error(error.message);
  const ids = new Set(data.map((f) => f.product_id));
  const liked = products.filter((p) => ids.has(p.id));
  const others = products.filter((p) => !ids.has(p.id)).slice(0, 4);

  return (
    <main className="mx-auto max-w-7xl px-4">
      <h1 className="title text-center">Liked Products</h1>
      {liked.length ? (
        <ProductGrid products={liked} />
      ) : (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <HeartOff size={48} />
          <p>Oops, sorry—it looks like you don’t have any favorite products yet.</p>
          <Link href="/products" className="btn">Continue Shopping</Link>
        </div>
      )}
      {others.length > 0 && (
        <section className="mt-16">
          <h2 className="title">You Might Like</h2>
          <ProductGrid products={others} />
        </section>
      )}
    </main>
  );
}
