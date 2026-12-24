import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { toggleFavorite } from "./actions";

export default async function FavoritesPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");

  const { data, error } = await supabase.from("favorites").select("products(id, name, image)");
  if (error) throw new Error(error.message);
  const items = data as unknown as { products: { id: string; name: string; image: string } }[];

  return (
    <main className="mx-auto max-w-7xl px-4">
      <h1 className="title">Favorit</h1>
      {items.length === 0 && <p>Belum ada favorit.</p>}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map(({ products: p }) => (
          <div key={p.id}>
            <Link href={`/products/${p.id}`}>
              <img src={p.image} alt={p.name} className="aspect-[3/4] w-full object-cover" />
              <p className="my-2 font-medium">{p.name}</p>
            </Link>
            <form action={toggleFavorite}>
              <input type="hidden" name="productId" value={p.id} />
              <input type="hidden" name="favorite" value="true" />
              <button className="btn-outline">Hapus</button>
            </form>
          </div>
        ))}
      </div>
    </main>
  );
}
