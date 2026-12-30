import { notFound } from "next/navigation";
import ProductGrid from "@/components/ProductGrid";
import { formatPrice, getPrice, getProduct, getProducts } from "@/lib/products";
import FavoriteButton from "@/app/favorites/FavoriteButton";
import AddToCart from "./AddToCart";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  const { percent, final } = getPrice(product);
  const related = (await getProducts(product.category))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <main className="mx-auto max-w-5xl px-4">
      <div className="grid gap-10 md:grid-cols-2">
        <img
          src={product.image}
          alt={product.name}
          className="aspect-[3/4] w-full bg-gray-100 object-cover"
        />
        <div className="flex flex-col gap-4 md:sticky md:top-32 md:self-start">
          <p className="opacity-60">{product.brand}</p>
          <h1 className="font-moda text-4xl">{product.name}</h1>
          <p className="text-xl">
            {formatPrice(final)}
            {percent > 0 && (
              <s className="ml-2 opacity-60">
                {formatPrice(Number(product.price))}
              </s>
            )}
          </p>
          <AddToCart
            productId={product.id}
            variants={product.product_variants}
          />
          <FavoriteButton productId={product.id} />
          <details open className="border-t pt-3">
            <summary className="cursor-pointer font-semibold">
              Product Description
            </summary>
            <p className="mt-2 text-sm">{product.description}</p>
          </details>
          <details className="border-t pt-3">
            <summary className="cursor-pointer font-semibold">
              Specification
            </summary>
            <dl className="mt-2 grid grid-cols-2 gap-1 text-sm">
              <dt>Brand</dt>
              <dd>{product.brand || "-"}</dd>
              <dt>Type</dt>
              <dd>{product.type}</dd>
              <dt>Material</dt>
              <dd>{product.material || "-"}</dd>
              <dt>Color</dt>
              <dd>{product.color || "-"}</dd>
            </dl>
          </details>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="title">Might You Like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </main>
  );
}
