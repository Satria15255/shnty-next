"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function setItem(form: FormData, add: boolean) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/login");

  const { error } = await supabase.rpc("set_cart_item", {
    p_product: String(form.get("productId")),
    p_size: String(form.get("size")),
    p_quantity: Number(form.get("quantity")),
    p_add: add,
  });
  revalidatePath("/cart");
  return error?.message ?? "";
}

export async function addToCart(_: string, form: FormData) {
  const error = await setItem(form, true);
  if (!error && form.get("intent") === "checkout") redirect("/checkout");
  return error || "Masuk keranjang.";
}

export async function updateQuantity(_: string, form: FormData) {
  return setItem(form, false);
}

export async function removeItem(form: FormData) {
  const supabase = await createClient();
  await supabase.from("cart_items").delete().eq("id", String(form.get("id")));
  revalidatePath("/cart");
}
