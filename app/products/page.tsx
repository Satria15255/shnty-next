import Link from "next/link";
import { formatPrice, getPrice, getProducts } from "@/lib/products";

const categories = ["Man", "Woman", "Unisex", "Accessories"];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const products = await getProducts(category);

  return (
    <main className="mx-auto max-w-6xl p-4">
      <h1 className="text-2xl font-bold">Products</h1>
      <nav className="my-4 flex flex-wrap gap-4">
        <Link href="/products">All</Link>
        {categories.map((c) => (
          <Link key={c} href={`/products?category=${c}`} className={c === category ? "underline" : ""}>
            {c}
          </Link>
        ))}
      </nav>
      {products.length === 0 && <p>Belum ada produk.</p>}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {products.map((p) => {
          const { percent, final } = getPrice(p);
          return (
            <Link key={p.id} href={`/products/${p.id}`}>
              <img src={p.image} alt={p.name} className="aspect-[3/4] w-full object-cover" />
              <p className="mt-2 font-medium">{p.name}</p>
              <p>
                {formatPrice(final)}
                {percent > 0 && <s className="ml-2 opacity-60">{formatPrice(Number(p.price))}</s>}
              </p>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
