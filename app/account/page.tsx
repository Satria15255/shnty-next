import { CircleCheck, CircleUserRound } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import AccountShell from "@/components/AccountShell";
import { createClient } from "@/lib/supabase/server";
import ActionForm from "./ActionForm";
import ProfileForm from "./ProfileForm";
import { addressAction, changePassword, saveAddress } from "./actions";

const addressFields = [
  ["full_name", "Full Name"],
  ["phone", "Phone Number"],
  ["label", "Label (Home, Office...)"],
  ["country", "Country"],
  ["city", "City"],
  ["specific_address", "Specific Address"],
] as const;

function Field({ name, label, value, type = "text", readOnly = false, minLength }: { name: string; label: string; value?: string; type?: string; readOnly?: boolean; minLength?: number }) {
  return (
    <label className="text-sm">
      {label}
      <input name={name} type={type} defaultValue={value} readOnly={readOnly} required={!readOnly} minLength={minLength} className={`input mt-1 ${readOnly ? "!bg-gray-100" : ""}`} />
    </label>
  );
}

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ tab?: string; edit?: string }> }) {
  const { tab = "profile", edit } = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");
  const id = auth.claims.sub;
  const [{ data: profile }, { data: addresses }] = await Promise.all([
    supabase.from("profiles").select("name, phone_number").eq("id", id).single(),
    supabase.from("addresses").select("*").eq("user_id", id).order("is_default", { ascending: false }),
  ]);
  const editing = addresses?.find((a) => a.id === edit);
  const main = addresses?.find((a) => a.is_default);

  return (
    <AccountShell active={tab} className="flex w-full justify-center">
      <div className={`flex w-full flex-col gap-6 ${tab === "profile" ? "md:w-1/2" : "max-w-3xl"}`}>
        {tab === "profile" && (
          <>
            <header className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-6">
              <CircleUserRound size={60} strokeWidth={1.2} className="shrink-0" />
              <div className="min-w-0">
                <h1 className="font-montserrat text-2xl font-semibold">{profile?.name}</h1>
                <p className="text-sm break-all text-gray-500">{String(auth.claims.email ?? "")}</p>
                <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">
                  <CircleCheck size={15} /> Verified Account
                </p>
              </div>
            </header>
            <ProfileForm name={profile?.name ?? ""} phone={profile?.phone_number ?? ""} email={String(auth.claims.email ?? "")} />
            <section className="rounded-2xl border border-gray-200 bg-white p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">Default Address</h2>
                  <p className="mt-1 text-sm text-gray-500">Address used as your primary delivery destination.</p>
                </div>
                <Link href="/account?tab=addresses" className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">Manage Addresses</Link>
              </div>
              {main ? (
                <div className="text-gray-600">
                  <p className="mb-2 flex items-center gap-2 font-medium text-black">
                    {main.label || "Address"} <span className="rounded-full bg-black px-2 py-1 text-xs text-white">Default</span>
                  </p>
                  <p>{main.specific_address}</p>
                  <p>{[main.city, main.country].filter(Boolean).join(", ")}</p>
                </div>
              ) : (
                <div className="text-gray-500">
                  <p>No default address has been added.</p>
                  <Link href="/account?tab=addresses" className="mt-3 inline-block text-sm font-medium text-black underline">Add an address</Link>
                </div>
              )}
            </section>
          </>
        )}
        {tab === "addresses" && (
          <>
            <h1 className="title !mb-0">My Addresses</h1>
            {addresses?.map((a) => (
              <form key={a.id} action={addressAction} className="panel bg-white">
                <input type="hidden" name="id" value={a.id} />
                <p className="font-semibold">{a.label || "Address"} {a.is_default && <span className="ml-2 rounded bg-black px-2 py-0.5 text-xs text-white">Default</span>}</p>
                <p className="text-sm">{a.full_name} · {a.phone}</p>
                <p className="text-sm">{[a.specific_address, a.city, a.country].filter(Boolean).join(", ")}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`/account?tab=addresses&edit=${a.id}`} className="btn-outline">Edit</Link>
                  <button name="intent" value="delete" className="btn-outline">Delete</button>
                  {!a.is_default && <button name="intent" value="default" className="btn-outline">Set as Default</button>}
                </div>
              </form>
            ))}
            <div key={editing?.id ?? "new"}>
              <ActionForm action={saveAddress} label={editing ? "Save Changes" : addresses?.length ? "Add Address" : "Add Your First Address"}>
                <input type="hidden" name="id" value={editing?.id ?? ""} />
                <div className="grid gap-4 md:grid-cols-2">
                  {addressFields.map(([name, label]) => <Field key={name} name={name} label={label} value={editing?.[name]} />)}
                </div>
                {editing && <Link href="/account?tab=addresses" className="text-center text-sm underline">Cancel</Link>}
              </ActionForm>
            </div>
          </>
        )}
        {tab === "password" && (
          <>
            <h1 className="title !mb-0">Change Password</h1>
            <ActionForm action={changePassword} label="Save Changes">
              <Field name="current" label="Current Password" type="password" />
              <Field name="password" label="New Password" type="password" minLength={8} />
            </ActionForm>
          </>
        )}
      </div>
    </AccountShell>
  );
}
