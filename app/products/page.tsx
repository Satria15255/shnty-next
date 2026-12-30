import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import { getPrice, getProducts } from "@/lib/products";

const groups = [
  ["category", "Collection", ["Man", "Woman", "Unisex", "Accessories"]],
  ["type", "Category", ["T-Shirt", "Hoodie", "Shirt", "Jacket", "Outerwear", "Pants", "Shorts", "Sweater", "Accessories"]],
  ["size", "Size", ["S", "M", "L", "XL", "XXL", "One Size"]],
] as const;

type Params = Record<string, string | string[] | undefined>;
const list = (v: string | string[] | undefined) => (v === undefined ? [] : [v].flat());

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const [category, type, size] = groups.map(([key]) => list(sp[key]));
  const sizes = size.map((s) => s.toUpperCase());
  const q = list(sp.q)[0];
  const sort = list(sp.sort)[0] ?? "";

  let products = await getProducts(undefined, q);
  if (sp.latest === "true") products = products.slice(0, 8);
  products = products.filter(
    (p) =>
      (!category.length || category.includes(p.category)) &&
      (!type.length || type.includes(p.type)) &&
      (!sizes.length || p.product_variants.some((v) => sizes.includes(v.size) && v.stock > 0)) &&
      (sp.discount !== "true" || getPrice(p).percent > 0),
  );
  if (sort) products.sort((a, b) => (getPrice(a).final - getPrice(b).final) * (sort === "low" ? 1 : -1));

  const filters = (
    <form action="/products" key={JSON.stringify(sp)} className="flex flex-col gap-5 py-3 text-sm">
      <input name="q" type="search" defaultValue={q} placeholder="Search products..." className="input" />
      {groups.map(([key, label, options]) => (
        <fieldset key={key}>
          <legend className="mb-2 font-semibold">{label}</legend>
          {options.map((o) => (
            <label key={o} className="flex gap-2 py-1">
              <input type="checkbox" name={key} value={o} defaultChecked={list(sp[key]).includes(o)} className="accent-black" /> {o}
            </label>
          ))}
        </fieldset>
      ))}
      <label className="flex gap-2"><input type="checkbox" name="discount" value="true" defaultChecked={sp.discount === "true"} className="accent-black" /> Discount</label>
      <label className="flex gap-2"><input type="checkbox" name="latest" value="true" defaultChecked={sp.latest === "true"} className="accent-black" /> New Arrival</label>
      <select name="sort" defaultValue={sort} aria-label="Urutkan" className="input">
        <option value="">Newest</option>
        <option value="low">Price: low to high</option>
        <option value="high">Price: high to low</option>
      </select>
      <button className="btn">Apply Filter</button>
      <Link href="/products" className="text-center underline">Clear All Filters</Link>
    </form>
  );

  return (
    <main className="-mt-6">
      <div className="mb-4 bg-gray-100 py-10 text-center">
        <h1 className="font-moda text-3xl md:text-4xl">{category.length === 1 ? `${category[0]} Collection` : "All Products"}</h1>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-2 md:flex-row">
        <aside className="hidden w-1/5 shrink-0 md:block">{filters}</aside>
        <details className="md:hidden">
          <summary className="w-fit rounded-xl border border-gray-300 px-3 py-1 text-sm">Filter</summary>
          {filters}
        </details>
        <div className="flex-1">
          {products.length ? (
            <ProductGrid products={products} />
          ) : (
            <p className="py-20 text-center text-gray-600">No products found. <Link href="/products" className="underline">Continue Shopping</Link></p>
          )}
        </div>
      </div>
    </main>
  );
}
