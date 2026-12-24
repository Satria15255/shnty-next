import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Users() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("id, name, phone_number, role, total_orders").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (
    <main>
      <h1 className="title">User</h1>
      <ul>
        {data.map((u) => (
          <li key={u.id} className="border-b py-3">
            <Link href={`/admin/users/${u.id}`} className="font-medium underline">{u.name || "(tanpa nama)"}</Link>
            <p className="text-sm">{u.role} · {u.phone_number || "-"} · {u.total_orders} pesanan</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
