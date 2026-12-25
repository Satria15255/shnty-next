import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";

// Data katalog bersifat publik: client tanpa cookie, aman di-cache bersama
const publicClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false },
  });

export type Product = {
  id: string;
  name: string;
  brand: string | null;
  price: number;
  category: string;
  type: string;
  material: string | null;
  color: string | null;
  image: string;
  description: string;
  is_best_seller: boolean;
  product_variants: { size: string; stock: number }[];
  daily_discounts: { discount_percent: number; expires_at: string }[];
};

const SELECT = "*, product_variants(size, stock), daily_discounts(discount_percent, expires_at)";

export async function getProducts(category?: string, q?: string, type?: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const supabase = publicClient();
  let query = supabase.from("products").select(SELECT).gt("daily_discounts.expires_at", new Date().toISOString()).order("created_at", { ascending: false });
  if (category) query = query.eq("category", category);
  if (type) query = query.eq("type", type);
  if (q) query = query.ilike("name", `%${q.slice(0, 50).replace(/[\\%_]/g, "\\$&")}%`);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Product[];
}

export async function getProduct(id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const supabase = publicClient();
  const { data } = await supabase.from("products").select(SELECT).eq("id", id).gt("daily_discounts.expires_at", new Date().toISOString()).maybeSingle();
  return data as Product | null;
}

export function getPrice(p: Product) {
  const percent = Number(p.daily_discounts[0]?.discount_percent ?? 0);
  return { percent, final: Number(p.price) * (1 - percent / 100) };
}

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
