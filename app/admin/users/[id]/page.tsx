import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function UserDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: user } = await supabase.from("profiles").select("name, phone_number, role").eq("id", id).maybeSingle();
  if (!user) notFound();
  const { data: orders } = await supabase.from("transactions").select("id, status, final_price, created_at").eq("user_id", id).order("created_at", { ascending: false });

  return (
    <main>
      <h1 className="title">{user.name}</h1>
      <p>{user.role} · {user.phone_number || "-"}</p>
      <ul className="mt-4">
        {orders?.map((o) => (
          <li key={o.id} className="border-b py-2 text-sm">
            {new Date(o.created_at).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })} · {o.status} · ${Number(o.final_price).toFixed(2)}
          </li>
        ))}
      </ul>
    </main>
  );
}
