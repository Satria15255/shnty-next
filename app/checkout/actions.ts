"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function placeOrder(_: string, form: FormData) {
  const supabase = await createClient();
  const text = (key: string) => String(form.get(key) ?? "");
  const { data, error } = await supabase.rpc("place_order", {
    p_name: text("name"),
    p_phone: text("phone"),
    p_address: text("address"),
    p_shipping: text("shipping"),
    p_payment: text("payment"),
    p_voucher: text("voucher"),
    p_message: text("message"),
    p_product: text("product") || null,
    p_size: text("size") || null,
  });
  if (error) return error.message;
  updateTag("products");
  revalidatePath("/cart");
  redirect(`/success-order/${data}`);
}

export async function payOrder(_: string, form: FormData) {
  const supabase = await createClient();
  const id = String(form.get("id"));
  const { error } = await supabase.rpc("pay_order", {
    p_order: id,
    p_provider: String(form.get("provider")),
  });
  if (error) return error.message;
  updateTag("products");
  revalidatePath(`/orders/${id}`);
  redirect(`/payment-success/${id}`);
}

export async function previewVoucher(code: string, product: string, size: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("preview_order", {
    p_voucher: code,
    p_product: product || null,
    p_size: size || null,
  });
  if (error) return { error: error.message };
  return { discount: Number(data.discount), total: Number(data.total) };
}
