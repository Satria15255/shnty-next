import Link from "next/link";
import { getProducts } from "@/lib/products";
import { deleteProduct } from "../actions";
import DeleteButton from "./DeleteButton";

export default async function AdminProducts() {
  const products = await getProducts();
  return (
    <main>
      <h1 className="title">Produk</h1>
      <Link href="/admin/products/new" className="btn inline-block">Tambah produk</Link>
      <ul className="mt-4">
        {products.map((p) => (
          <li key={p.id} className="flex items-center gap-4 border-b py-3">
            <img src={p.image} alt="" className="h-16 w-12 object-cover" />
            <div className="flex-1">
              <p className="font-medium">{p.name}</p>
              <p className="text-sm">${p.price} · {p.product_variants.map((v) => `${v.size}:${v.stock}`).join(", ")}</p>
            </div>
            <Link href={`/admin/products/${p.id}`} className="underline">Edit</Link>
            <form action={deleteProduct}>
              <input type="hidden" name="id" value={p.id} />
              <DeleteButton />
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
