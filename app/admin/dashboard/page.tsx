import { createClient } from "@/lib/supabase/server";

export default async function Dashboard() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_summary");
  if (error) throw new Error(error.message);
  const sales = data.sales as { day: string; total: number }[];
  const max = Math.max(...sales.map((s) => Number(s.total)), 1);
  const cards = [["User", data.users], ["Produk", data.products], ["Pesanan", data.orders], ["Pendapatan", `$${Number(data.revenue).toFixed(2)}`]];

  return (
    <main>
      <h1 className="title">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="panel">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-8 mb-3 font-moda text-2xl">Penjualan 7 hari</h2>
      <ul className="panel flex flex-col gap-2 text-sm">
        {sales.map((s) => (
          <li key={s.day} className="grid grid-cols-[6rem_1fr_5rem] items-center gap-2">
            <span>{s.day}</span>
            <span className="h-3 rounded bg-black" style={{ width: `${(Number(s.total) / max) * 100}%` }} />
            <span className="text-right">${Number(s.total).toFixed(2)}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
