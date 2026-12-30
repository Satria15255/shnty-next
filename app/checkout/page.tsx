import Steps from "@/components/Steps";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPrice, getProduct } from "@/lib/products";
import CheckoutForm from "./CheckoutForm";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; size?: string; voucher?: string }>;
}) {
  const { product: productId, size, voucher } = await searchParams;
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
  // potongan dihitung di database; kode dari URL tidak dipercaya begitu saja
  let applied: { code: string; discount: number; total: number } | null = null;
  let voucherError = "";
  if (voucher) {
    const { data, error } = await supabase.rpc("preview_order", {
      p_voucher: voucher,
      p_product: productId ?? null,
      p_size: size ?? null,
    });
    if (error) voucherError = error.message;
    else applied = { code: voucher.toUpperCase(), discount: Number(data.discount), total: Number(data.total) };
  }
  const { data: addresses } = await supabase
    .from("addresses")
    .select("id, label, full_name, phone, specific_address, city, country, is_default")
    .eq("user_id", auth.claims.sub)
    .order("is_default", { ascending: false });

  return (
    <>
      <Steps current={1} />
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
        {applied && (
          <div className="mt-2 flex flex-col gap-1 text-sm">
            <p className="flex justify-between"><span>Voucher Used</span><span>{applied.code}</span></p>
            <p className="flex justify-between"><span>Saving</span><span>-${applied.discount.toFixed(2)}</span></p>
          </div>
        )}
        {voucherError && <p role="alert" className="alert mt-2">Voucher tidak dipakai: {voucherError}</p>}
        <p className="mt-2 flex justify-between border-t pt-2 text-lg font-semibold">
          <span>Total Price:</span>
          <span className="text-yellow-500">${(applied?.total ?? total).toFixed(2)}</span>
        </p>
      </section>
      <aside className="w-full self-start rounded-xl bg-gray-100 p-4 md:w-2/5">
        <h2 className="text-xl font-semibold">Order Details</h2>
        <CheckoutForm
        productId={productId}
        size={size}
        voucher={applied?.code ?? ""}
        addresses={(addresses ?? []).map((a) => ({
          id: a.id,
          label: a.label,
          isDefault: a.is_default,
          name: a.full_name,
          phone: a.phone,
          address: [a.specific_address, a.city, a.country].filter(Boolean).join(", "),
        }))}
      />
      </aside>
    </main>
    </>
  );
}
