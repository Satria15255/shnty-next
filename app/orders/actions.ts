"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function changeOrder(_: string, form: FormData) {
  const supabase = await createClient();
  const rpc = form.get("intent") === "cancel" ? "cancel_order" : "confirm_received";
  const { error } = await supabase.rpc(rpc, { p_order: String(form.get("id")) });
  if (error) return error.message;
  updateTag("products");
  revalidatePath("/orders", "layout");
  return "";
}
