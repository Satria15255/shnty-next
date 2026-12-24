"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function toggleFavorite(f: FormData) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/login");
  const row = { user_id: data.claims.sub, product_id: String(f.get("productId")) };

  if (f.get("favorite") === "true") await supabase.from("favorites").delete().match(row);
  else await supabase.from("favorites").insert(row);
  revalidatePath("/favorites");
  revalidatePath(`/products/${row.product_id}`);
}
