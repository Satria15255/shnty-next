import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import { getPrice, getProducts } from "@/lib/products";

const categories = ["Man", "Woman", "Unisex", "Accessories"];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; type?: string; sort?: string; discount?: string }>;
}) {
  const { category, q, type, sort, discount } = await searchParams;
  let products = await getProducts(category, q, type);
  if (discount === "true") products = products.filter((p) => getPrice(p).percent > 0);
  if (sort === "low") products.sort((a, b) => getPrice(a).final - getPrice(b).final);
  if (sort === "high") products.sort((a, b) => getPrice(b).final - getPrice(a).final);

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
      <form action="/products" key={`${q}-${type}-${sort}`} className="mb-8 grid gap-2 md:grid-cols-[1fr_12rem_12rem_auto]">
        {category && <input type="hidden" name="category" value={category} />}
        <input name="q" type="search" defaultValue={q} placeholder="Cari produk..." className="input" />
        <select name="type" defaultValue={type ?? ""} aria-label="Tipe" className="input">
          <option value="">Semua tipe</option>
          {["T-Shirt", "Shirt", "Hoodie", "Sweater", "Jacket", "Outerwear", "Pants", "Shorts", "Accessories"].map((t) => <option key={t}>{t}</option>)}
        </select>
        <select name="sort" defaultValue={sort ?? ""} aria-label="Urutkan" className="input">
          <option value="">Terbaru</option>
          <option value="low">Harga terendah</option>
          <option value="high">Harga tertinggi</option>
        </select>
        <button className="btn">Cari</button>
      </form>
      {products.length === 0 && <p>Belum ada produk.</p>}
      <ProductGrid products={products} />
    </main>
  );
}
