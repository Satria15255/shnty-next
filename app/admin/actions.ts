"use server";

import { createHash } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function admin() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_admin");
  if (!data) redirect("/");
  return supabase;
}

async function uploadImage(file: File) {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 4_000_000)
    throw new Error("Gambar harus JPG, PNG, atau WEBP, maksimal 4 MB");
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = new FormData();
  body.set("file", file);
  body.set("api_key", key!);
  body.set("timestamp", timestamp);
  body.set("signature", createHash("sha1").update(`timestamp=${timestamp}${secret}`).digest("hex"));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body });
  if (!res.ok) throw new Error("Upload gambar gagal");
  return (await res.json()).secure_url as string;
}

export async function saveProduct(_: string, f: FormData) {
  const supabase = await admin(); // cek admin sebelum upload
  const text = (k: string) => String(f.get(k) ?? "").trim();
  const id = text("id");

  const stock: Record<string, number> = {};
  for (const part of text("stock").split(",").filter((p) => p.trim())) {
    const [size, qty] = part.split(":").map((s) => s.trim());
    if (!size || !/^\d+$/.test(qty ?? "")) return "Format stok: S:10, M:5";
    stock[size.toUpperCase()] = Number(qty);
  }

  const row: Record<string, unknown> = {
    name: text("name"),
    brand: text("brand"),
    price: Number(text("price")),
    category: text("category"),
    type: text("type"),
    material: text("material"),
    color: text("color"),
    description: text("description"),
  };
  try {
    const file = f.get("image") as File;
    if (file.size > 0) row.image = await uploadImage(file);
  } catch (e) {
    return (e as Error).message;
  }
  if (!id && !row.image) return "Gambar wajib diisi";

  const query = id ? supabase.from("products").update(row).eq("id", id) : supabase.from("products").insert(row);
  const { data, error } = await query.select("id").single();
  if (error) return error.message;
  const variants = await supabase.rpc("set_variants", { p_product: data.id, p_stock: stock });
  if (variants.error) return variants.error.message;
  updateTag("products");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProduct(f: FormData) {
  const supabase = await admin();
  const { error } = await supabase.from("products").delete().eq("id", String(f.get("id")));
  if (error) throw new Error(error.message);
  updateTag("products");
  revalidatePath("/admin/products");
}

export async function setStatus(f: FormData) {
  const supabase = await admin();
  const { error } = await supabase.rpc("admin_set_status", {
    p_order: String(f.get("id")),
    p_status: String(f.get("status")),
  });
  if (error) throw new Error(error.message);
  updateTag("products");
  revalidatePath("/admin/orders");
}
