import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ActionForm from "./ActionForm";
import { addAddress, addressAction, changePassword, saveProfile } from "./actions";

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");
  const id = auth.claims.sub;
  const [{ data: profile }, { data: addresses }] = await Promise.all([
    supabase.from("profiles").select("name, phone_number").eq("id", id).single(),
    supabase.from("addresses").select("*").eq("user_id", id).order("is_default", { ascending: false }),
  ]);

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-4">
      <h1 className="title">Akun Saya</h1>
      <p className="flex gap-4 underline">
        <Link href="/orders">Pesanan</Link>
        <Link href="/favorites">Favorit</Link>
      </p>
      <ActionForm action={saveProfile} label="Simpan profil">
        <input name="name" defaultValue={profile?.name} placeholder="Nama" required className="input" />
        <input name="phone" defaultValue={profile?.phone_number} placeholder="Telepon" className="input" />
      </ActionForm>
      <ActionForm action={changePassword} label="Ganti password">
        <input name="current" type="password" placeholder="Password lama" required className="input" />
        <input name="password" type="password" placeholder="Password baru" required minLength={8} className="input" />
      </ActionForm>
      <h2 className="font-moda text-2xl">Alamat</h2>
      {addresses?.map((a) => (
        <form key={a.id} action={addressAction} className="panel">
          <input type="hidden" name="id" value={a.id} />
          <p>{a.full_name} · {a.phone} {a.is_default && "(Utama)"}</p>
          <p className="text-sm">{[a.specific_address, a.city, a.country].filter(Boolean).join(", ")}</p>
          <div className="mt-3 flex gap-2">
            {!a.is_default && <button name="intent" value="default" className="btn-outline">Jadikan utama</button>}
            <button name="intent" value="delete" className="btn-outline">Hapus</button>
          </div>
        </form>
      ))}
      <ActionForm action={addAddress} label="Tambah alamat">
        <input name="full_name" placeholder="Nama penerima" required className="input" />
        <input name="phone" placeholder="Telepon" required className="input" />
        <input name="specific_address" placeholder="Alamat lengkap" required className="input" />
        <input name="city" placeholder="Kota" required className="input" />
        <input name="country" placeholder="Negara" required className="input" />
      </ActionForm>
    </main>
  );
}
