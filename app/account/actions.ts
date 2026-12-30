"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function session() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  return { supabase, user: data.user };
}
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim().slice(0, 200);
const done = (error: { message: string } | null, ok = "Saved.") => {
  revalidatePath("/account");
  return error?.message ?? ok;
};

export async function saveProfile(_: string, f: FormData) {
  const { supabase, user } = await session();
  const { error } = await supabase
    .from("profiles")
    .update({ name: text(f, "name"), phone_number: text(f, "phone") })
    .eq("id", user.id);
  return done(error);
}

export async function changePassword(_: string, f: FormData) {
  const { supabase, user } = await session();
  const password = String(f.get("password"));
  if (password.length < 8) return "New password must be at least 8 characters.";
  // pastikan yang mengganti tahu password lama
  const check = await supabase.auth.signInWithPassword({
    email: user.email!,
    password: String(f.get("current")),
  });
  if (check.error) return "Current password is incorrect.";
  const { error } = await supabase.auth.updateUser({ password });
  if (!error) await supabase.auth.signOut({ scope: "others" });
  return done(error, "Password changed.");
}

export async function saveAddress(_: string, f: FormData) {
  const { supabase, user } = await session();
  const row = {
    full_name: text(f, "full_name"),
    phone: text(f, "phone"),
    label: text(f, "label") || "Home",
    specific_address: text(f, "specific_address"),
    city: text(f, "city"),
    country: text(f, "country"),
  };
  const id = text(f, "id");
  const { error } = id
    ? await supabase.from("addresses").update(row).eq("id", id).eq("user_id", user.id)
    : await supabase.from("addresses").insert({ ...row, user_id: user.id });
  return done(error);
}

export async function addressAction(f: FormData) {
  const { supabase } = await session();
  const id = String(f.get("id"));
  if (f.get("intent") === "delete") await supabase.from("addresses").delete().eq("id", id);
  else await supabase.rpc("set_default_address", { p_id: id });
  revalidatePath("/account");
}
