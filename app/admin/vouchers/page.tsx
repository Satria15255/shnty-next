import ActionForm from "@/app/account/ActionForm";
import { createClient } from "@/lib/supabase/server";
import { createVoucher, toggleVoucher } from "./actions";

export default async function Vouchers() {
  const supabase = await createClient();
  const [{ data: vouchers, error }, { data: products }] = await Promise.all([
    supabase.from("vouchers").select("*").order("created_at", { ascending: false }),
    supabase.from("products").select("id, name").order("name"),
  ]);
  if (error) throw new Error(error.message);

  return (
    <main className="flex flex-col gap-4">
      <h1 className="title">Voucher</h1>
      {vouchers.map((v) => (
        <form key={v.id} action={toggleVoucher} className="panel flex items-center justify-between gap-3">
          <input type="hidden" name="id" value={v.id} />
          <input type="hidden" name="active" value={String(v.is_active)} />
          <p>
            <b>{v.code}</b> · {v.discount_type === "percentage" ? `${v.discount_value}%` : `$${v.discount_value}`} · dipakai {v.used_count}
            {v.usage_limit ? `/${v.usage_limit}` : ""} · {v.is_active ? "Aktif" : "Nonaktif"}
          </p>
          <button className="btn-outline">{v.is_active ? "Nonaktifkan" : "Aktifkan"}</button>
        </form>
      ))}
      <ActionForm action={createVoucher} label="Buat voucher">
        <input name="code" placeholder="Kode" required className="input" />
        <select name="type" aria-label="Jenis diskon" className="input">
          <option value="percentage">Persentase</option>
          <option value="fixed">Nominal</option>
        </select>
        <input name="value" type="number" min="0" step="0.01" placeholder="Nilai diskon" required className="input" />
        <input name="min" type="number" min="0" placeholder="Minimal belanja" className="input" />
        <input name="max" type="number" min="0" placeholder="Maksimal diskon" className="input" />
        <input name="limit" type="number" min="1" placeholder="Kuota total" className="input" />
        <input name="perUser" type="number" min="1" placeholder="Batas per user" className="input" />
        <label className="text-sm">Mulai<input name="start" type="date" required className="input" /></label>
        <label className="text-sm">Berakhir<input name="end" type="date" required className="input" /></label>
        <label className="text-sm">
          Khusus produk (kosongkan untuk semua)
          <select name="products" multiple className="input h-32">
            {products?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      </ActionForm>
    </main>
  );
}
