import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import { getPrice, getProducts, type Product } from "@/lib/products";

function Section({ title, products }: { title: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12">
      <h2 className="title text-center">{title}</h2>
      <ProductGrid products={products} />
    </section>
  );
}

export default async function HomePage() {
  const products = await getProducts(); // sudah urut dari yang terbaru

  return (
    <main className="-mt-6">
      <section className="relative">
        <div className="grid h-[36rem] grid-cols-2">
          <img src="/homeSection/heroImages.jpg" alt="" className="h-full min-h-0 w-full object-cover object-bottom" />
          <img src="/homeSection/heroImages2.jpg" alt="" className="h-full min-h-0 w-full object-cover object-bottom" />
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/30 p-4 text-center text-white">
          <span>New Collection</span>
          <h1 className="max-w-3xl font-moda text-3xl md:text-6xl">Looking Elegant in Simplicity Every Day</h1>
          <Link href="/products" className="mt-3 rounded-md bg-white px-6 py-3 text-sm text-black">Shop Now</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-12 md:grid-cols-4">
        {["Man", "Woman", "Unisex", "Accessories"].map((c) => (
          <Link key={c} href={`/products?category=${c}`} className="relative">
            <img src={`/collection/${c.toLowerCase()}.png`} alt="" className="aspect-[3/4] w-full object-cover" />
            <span className="absolute bottom-3 left-3 rounded bg-white px-3 py-1 text-sm">{c}</span>
          </Link>
        ))}
      </section>

      <Section title="Best Seller" products={products.filter((p) => p.is_best_seller).slice(0, 4)} />
      <Section title="Discounts Today" products={products.filter((p) => getPrice(p).percent > 0).slice(0, 8)} />
      <Section title="New Arrival" products={products.slice(0, 8)} />
    </main>
  );
}
