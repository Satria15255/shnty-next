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
            <b>{v.code}</b> · {v.discount_type === "percentage" ? `${v.discount_value}%` : `$${v.discount_value}`} · used {v.used_count}
            {v.usage_limit ? `/${v.usage_limit}` : ""} · {v.is_active ? "Active" : "Inactive"}
          </p>
          <button className="btn-outline">{v.is_active ? "Deactivate" : "Activate"}</button>
        </form>
      ))}
      <ActionForm action={createVoucher} label="Create voucher">
        <input name="code" placeholder="Code" required className="input" />
        <select name="type" aria-label="Discount type" className="input">
          <option value="percentage">Percentage</option>
          <option value="fixed">Fixed amount</option>
        </select>
        <input name="value" type="number" min="0" step="0.01" placeholder="Discount value" required className="input" />
        <input name="min" type="number" min="0" placeholder="Minimum purchase" className="input" />
        <input name="max" type="number" min="0" placeholder="Maximum discount" className="input" />
        <input name="limit" type="number" min="1" placeholder="Total usage limit" className="input" />
        <input name="perUser" type="number" min="1" placeholder="Limit per user" className="input" />
        <label className="text-sm">Start<input name="start" type="date" required className="input" /></label>
        <label className="text-sm">End<input name="end" type="date" required className="input" /></label>
        <label className="text-sm">
          Specific products (leave empty for all)
          <select name="products" multiple className="input h-32">
            {products?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      </ActionForm>
    </main>
  );
}
