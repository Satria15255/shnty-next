"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function admin() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_admin");
  if (!data) redirect("/");
  return supabase;
}

export async function createVoucher(_: string, f: FormData) {
  const supabase = await admin();
  const text = (k: string) => String(f.get(k) ?? "").trim();
  const num = (k: string) => (text(k) ? Number(text(k)) : null);
  const type = text("type");
  const value = Number(text("value"));
  if (type === "percentage" && value > 100) return "Percentage cannot exceed 100";
  if (text("end") < text("start")) return "End date must be after the start date";
  const products = f.getAll("products").map(String);

  const { data, error } = await supabase
    .from("vouchers")
    .insert({
      code: text("code").toUpperCase(),
      discount_type: type,
      discount_value: value,
      min_purchase: num("min") ?? 0,
      max_discount: num("max"),
      usage_limit: num("limit"),
      usage_per_user: num("perUser"),
      start_date: `${text("start")}T00:00:00+07:00`,
      end_date: `${text("end")}T23:59:59+07:00`,
      scope: products.length ? "products" : "All",
    })
    .select("id")
    .single();
  if (error) return error.message;
  if (products.length) {
    const res = await supabase.from("voucher_products").insert(products.map((product_id) => ({ voucher_id: data.id, product_id })));
    if (res.error) return res.error.message;
  }
  revalidatePath("/admin/vouchers");
  return "Voucher created.";
}

export async function toggleVoucher(f: FormData) {
  const supabase = await admin();
  await supabase.from("vouchers").update({ is_active: f.get("active") !== "true" }).eq("id", String(f.get("id")));
  revalidatePath("/admin/vouchers");
}
