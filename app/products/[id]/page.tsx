import { notFound } from "next/navigation";
import { formatPrice, getPrice, getProduct } from "@/lib/products";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  const { percent, final } = getPrice(product);

  return (
    <main className="mx-auto grid max-w-5xl gap-8 p-4 md:grid-cols-2">
      <img src={product.image} alt={product.name} className="w-full object-cover" />
      <div className="flex flex-col gap-3">
        <p className="opacity-60">{product.brand}</p>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="text-xl">
          {formatPrice(final)}
          {percent > 0 && <s className="ml-2 opacity-60">{formatPrice(Number(product.price))}</s>}
        </p>
        <p>{product.description}</p>
        <p>{[product.material, product.color].filter(Boolean).join(" · ")}</p>
        <ul className="flex flex-wrap gap-2">
          {product.product_variants.map((v) => (
            <li key={v.size} className={`border px-3 py-1 ${v.stock === 0 ? "opacity-40" : ""}`}>
              {v.size} ({v.stock})
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
