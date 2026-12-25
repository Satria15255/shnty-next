import { createClient } from "@/lib/supabase/server";
import type { CartItem } from "@/app/cart/page";
import Navbar from "./Navbar";

export default async function Header() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  let items: CartItem[] = [];
  if (auth) {
    const { data } = await supabase
      .from("cart_items")
      .select("id, product_id, size, quantity, final_price, products(name, image)")
      .order("id");
    items = (data ?? []) as unknown as CartItem[];
  }
  return <Navbar loggedIn={!!auth} items={items} />;
}
