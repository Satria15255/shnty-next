import { createClient } from "@/lib/supabase/server";
import { toggleFavorite } from "./actions";

export default async function FavoriteButton({ productId }: { productId: string }) {
  const supabase = await createClient();
  const { data } = await supabase.from("favorites").select("product_id").eq("product_id", productId).maybeSingle();

  return (
    <form action={toggleFavorite}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="favorite" value={String(!!data)} />
      <button className="btn-outline w-full">{data ? "♥ Remove from favorites" : "♡ Add to favorites"}</button>
    </form>
  );
}
