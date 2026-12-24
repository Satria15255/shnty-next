import { createClient } from "@/lib/supabase/server";
import { setStatus } from "../actions";

const next: Record<string, string[]> = {
  Pending: ["Cancelled"],
  Processing: ["Shipped", "Cancelled"],
  Shipped: ["Delivered"],
};

export default async function AdminOrders() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions")
    .select("id, name, status, payment_status, final_price, created_at, transaction_items(id, name, size, quantity)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);

  return (
    <main>
      <h1 className="title">Pesanan</h1>
      <ul className="flex flex-col gap-4">
        {data.map((o) => (
          <li key={o.id} className="panel">
            <p className="font-medium">{o.name} · ${Number(o.final_price).toFixed(2)}</p>
            <p className="text-sm">
              {new Date(o.created_at).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })} · {o.status} · {o.payment_status}
            </p>
            <p className="text-sm">{o.transaction_items.map((i) => `${i.name} (${i.size}) ×${i.quantity}`).join(", ")}</p>
            <div className="mt-3 flex gap-2">
              {next[o.status]?.map((s) => (
                <form key={s} action={setStatus}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="status" value={s} />
                  <button className="btn-outline">{s}</button>
                </form>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
