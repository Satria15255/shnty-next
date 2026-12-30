import { createClient } from "@/lib/supabase/server";
import type { CartItem } from "@/app/cart/page";
import Navbar from "./Navbar";

export default async function Header() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  let items: CartItem[] = [];
  let favorites: string[] = [];
  let name = "";
  if (auth) {
    const profile = await supabase.from("profiles").select("name").eq("id", auth.claims.sub).maybeSingle();
    name = profile.data?.name ?? "";
    const fav = await supabase.from("favorites").select("product_id");
    favorites = fav.data?.map((f) => f.product_id) ?? [];
    const { data } = await supabase
      .from("cart_items")
      .select("id, product_id, size, quantity, price, discount_percent, final_price, products(name, image)")
      .order("id");
    items = (data ?? []) as unknown as CartItem[];
  }
  return <Navbar loggedIn={!!auth} items={items} favorites={favorites} name={name} email={String(auth?.claims.email ?? "")} />;
}
