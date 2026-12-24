import { notFound } from "next/navigation";
import { getProduct } from "@/lib/products";
import ProductForm from "../../ProductForm";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = id === "new" ? undefined : await getProduct(id);
  if (product === null) notFound();
  return (
    <main>
      <h1 className="title">{product ? "Edit produk" : "Tambah produk"}</h1>
      <ProductForm product={product} />
    </main>
  );
}
