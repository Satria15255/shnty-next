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
    <main className="mx-auto max-w-7xl px-4">
      <h1 className="title">Products</h1>
      <nav className="mb-8 flex flex-wrap items-center gap-2">
        <Link href="/products" className={category ? "btn-outline" : "btn"}>All</Link>
        {categories.map((c) => (
          <Link key={c} href={`/products?category=${c}`} className={c === category ? "btn" : "btn-outline"}>
            {c}
          </Link>
        ))}
      </nav>
      {products.length === 0 && <p>Belum ada produk.</p>}
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => {
          const { percent, final } = getPrice(p);
          return (
            <Link key={p.id} href={`/products/${p.id}`} className="group">
              <div className="relative overflow-hidden bg-gray-100">
                {percent > 0 && <span className="absolute top-2 left-2 z-10 bg-red-500 px-2 py-1 text-xs text-white">-{percent}%</span>}
              <img src={p.image} alt={p.name} loading="lazy" className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <p className="mt-3 text-xs uppercase text-gray-500">{p.brand}</p>
              <p className="font-medium">{p.name}</p>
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
