import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CheckoutForm from "./CheckoutForm";

export default async function CheckoutPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");

  const { data: items } = await supabase.from("cart_items").select("quantity, final_price");
  if (!items?.length) redirect("/cart");
  const { data: a } = await supabase.from("addresses").select("*").eq("is_default", true).maybeSingle();
  const total = items.reduce((s, i) => s + Number(i.final_price) * i.quantity, 0);

  return (
    <main className="mx-auto max-w-lg p-4">
      <h1 className="text-2xl font-bold">Checkout</h1>
      <p>Perkiraan total: ${total.toFixed(2)} (harga dan voucher dihitung saat pesanan dibuat)</p>
      <CheckoutForm
        defaults={{
          name: a?.full_name ?? "",
          phone: a?.phone ?? "",
          address: a ? [a.specific_address, a.city, a.country].filter(Boolean).join(", ") : "",
        }}
      />
    </main>
  );
}
