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

  type Line = { name: string; image: string; size: string; quantity: number; price: number; final: number };
  let lines: Line[] = [];
  if (productId) {
    // beli langsung: hanya produk ini, cart tidak disentuh
    const product = await getProduct(productId);
    if (!product?.product_variants.some((v) => v.size === size && v.stock > 0)) redirect("/products");
    lines = [{ name: product.name, image: product.image, size: size!, quantity: 1, price: Number(product.price), final: getPrice(product).final }];
  } else {
    const { data } = await supabase.from("cart_items").select("size, quantity, price, final_price, products(name, image)").order("id");
    if (!data?.length) redirect("/cart");
    lines = data.map((i) => {
      const p = i.products as unknown as { name: string; image: string };
      return { ...p, size: i.size, quantity: i.quantity, price: Number(i.price), final: Number(i.final_price) };
    });
  }
  const total = lines.reduce((s, i) => s + i.final * i.quantity, 0);
  const { data: a } = await supabase.from("addresses").select("*").eq("is_default", true).maybeSingle();

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 md:flex-row">
      <section className="w-full md:w-3/5 md:p-6">
        <h1 className="title">Shopping Cart</h1>
        <ul>
          {lines.map((i) => (
            <li key={`${i.name}-${i.size}`} className="flex gap-4 border-b py-4">
              <img src={i.image} alt="" className="h-28 w-20 rounded object-cover" />
              <div className="text-sm">
                <p className="font-medium">{i.name}</p>
                <p>{i.size} × {i.quantity}</p>
                <p>
                  ${i.final.toFixed(2)}
                  {i.price > i.final && <s className="ml-2 opacity-60">${i.price.toFixed(2)}</s>}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between font-semibold"><span>SubTotal:</span><span>${total.toFixed(2)}</span></p>
        <p className="text-xs text-gray-500">Voucher dan harga final dihitung saat pesanan dibuat.</p>
      </section>
      <aside className="w-full self-start rounded-xl bg-gray-100 p-4 md:w-2/5">
        <h2 className="text-xl font-semibold">Order Details</h2>
        <CheckoutForm
        productId={productId}
        size={size}
        defaults={{
          name: a?.full_name ?? "",
          phone: a?.phone ?? "",
          address: a ? [a.specific_address, a.city, a.country].filter(Boolean).join(", ") : "",
        }}
      />
      </aside>
    </main>
  );
}
