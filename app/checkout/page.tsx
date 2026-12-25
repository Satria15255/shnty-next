import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPrice, getProduct } from "@/lib/products";
import CheckoutForm from "./CheckoutForm";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; size?: string }>;
}) {
  const { product: productId, size } = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");

  let label = "Pesanan dari keranjang";
  let total = 0;
  if (productId) {
    // beli langsung: hanya produk ini, cart tidak disentuh
    const product = await getProduct(productId);
    if (!product?.product_variants.some((v) => v.size === size && v.stock > 0)) redirect("/products");
    total = getPrice(product).final;
    label = `${product.name} (${size}) × 1`;
  } else {
    const { data: items } = await supabase.from("cart_items").select("quantity, final_price");
    if (!items?.length) redirect("/cart");
    total = items.reduce((s, i) => s + Number(i.final_price) * i.quantity, 0);
  }
  const { data: a } = await supabase.from("addresses").select("*").eq("is_default", true).maybeSingle();

  return (
    <main className="mx-auto max-w-lg px-4">
      <h1 className="title">Checkout</h1>
      <p className="font-medium">{label}</p>
      <p>Perkiraan total: ${total.toFixed(2)} (harga dan voucher dihitung saat pesanan dibuat)</p>
      <CheckoutForm
        productId={productId}
        size={size}
        defaults={{
          name: a?.full_name ?? "",
          phone: a?.phone ?? "",
          address: a ? [a.specific_address, a.city, a.country].filter(Boolean).join(", ") : "",
        }}
      />
    </main>
  );
}
