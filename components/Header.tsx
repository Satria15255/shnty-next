import { createClient } from "@/lib/supabase/server";
import Navbar from "./Navbar";

export default async function Header() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  let count = 0;
  if (auth) {
    const { data } = await supabase.from("cart_items").select("quantity");
    count = data?.reduce((s, i) => s + i.quantity, 0) ?? 0;
  }
  return <Navbar loggedIn={!!auth} count={count} />;
}
