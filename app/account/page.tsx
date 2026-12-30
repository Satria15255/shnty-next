import Link from "next/link";
import { redirect } from "next/navigation";
import AccountShell from "@/components/AccountShell";
import { createClient } from "@/lib/supabase/server";
import ActionForm from "./ActionForm";
import {
  addressAction,
  changePassword,
  saveAddress,
  saveProfile,
} from "./actions";

const addressFields = [
  ["full_name", "Full Name"],
  ["phone", "Phone Number"],
  ["label", "Label (Home, Office...)"],
  ["country", "Country"],
  ["city", "City"],
  ["specific_address", "Specific Address"],
] as const;

function Field({
  name,
  label,
  value,
  type = "text",
  readOnly = false,
  minLength,
}: {
  name: string;
  label: string;
  value?: string;
  type?: string;
  readOnly?: boolean;
  minLength?: number;
}) {
  return (
    <label className="text-sm">
      {label}
      <input
        name={name}
        type={type}
        defaultValue={value}
        readOnly={readOnly}
        required={!readOnly}
        minLength={minLength}
        className={`input mt-1 ${readOnly ? "!bg-gray-100" : ""}`}
      />
    </label>
  );
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; edit?: string }>;
}) {
  const { tab = "profile", edit } = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");
  const id = auth.claims.sub;
  const [{ data: profile }, { data: addresses }] = await Promise.all([
    supabase
      .from("profiles")
      .select("name, phone_number")
      .eq("id", id)
      .single(),
    supabase
      .from("addresses")
      .select("*")
      .eq("user_id", id)
      .order("is_default", { ascending: false }),
  ]);
  const editing = addresses?.find((a) => a.id === edit);
  const main = addresses?.find((a) => a.is_default);

  return (
    <AccountShell active={tab} className="w-full flex justify-center">
      <div className="flex max-w-3xl flex-col gap-6">
        {tab === "profile" && (
          <>
            <h1 className="title !mb-0">Personal Information</h1>
            <ActionForm action={saveProfile} label="Save Changes">
              <div className="grid gap-4 md:grid-cols-2">
                <Field name="name" label="Full Name" value={profile?.name} />
                <Field
                  name="phone"
                  label="Phone Number"
                  value={profile?.phone_number}
                />
                <Field
                  name="email"
                  label="Email Address"
                  value={String(auth.claims.email ?? "")}
                  readOnly
                />
              </div>
            </ActionForm>
            <div className="panel bg-white">
              <p className="mb-2 font-semibold">Default Address</p>
              {main ? (
                <p className="text-sm">
                  {main.full_name} ·{" "}
                  {[main.specific_address, main.city, main.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              ) : (
                <p className="text-sm">Add an address</p>
              )}
              <Link
                href="/account?tab=addresses"
                className="mt-2 inline-block text-sm underline"
              >
                Manage Addresses
              </Link>
            </div>
          </>
        )}
        {tab === "addresses" && (
          <>
            <h1 className="title !mb-0">My Addresses</h1>
            {addresses?.map((a) => (
              <form
                key={a.id}
                action={addressAction}
                className="panel bg-white"
              >
                <input type="hidden" name="id" value={a.id} />
                <p className="font-semibold">
                  {a.label || "Address"}{" "}
                  {a.is_default && (
                    <span className="ml-2 rounded bg-black px-2 py-0.5 text-xs text-white">
                      Default
                    </span>
                  )}
                </p>
                <p className="text-sm">
                  {a.full_name} · {a.phone}
                </p>
                <p className="text-sm">
                  {[a.specific_address, a.city, a.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    href={`/account?tab=addresses&edit=${a.id}`}
                    className="btn-outline"
                  >
                    Edit
                  </Link>
                  <button name="intent" value="delete" className="btn-outline">
                    Delete
                  </button>
                  {!a.is_default && (
                    <button
                      name="intent"
                      value="default"
                      className="btn-outline"
                    >
                      Set as Default
                    </button>
                  )}
                </div>
              </form>
            ))}
            <div key={editing?.id ?? "new"}>
              <ActionForm
                action={saveAddress}
                label={
                  editing
                    ? "Save Changes"
                    : addresses?.length
                      ? "Add Address"
                      : "Add Your First Address"
                }
              >
                <input type="hidden" name="id" value={editing?.id ?? ""} />
                <div className="grid gap-4 md:grid-cols-2">
                  {addressFields.map(([name, label]) => (
                    <Field
                      key={name}
                      name={name}
                      label={label}
                      value={editing?.[name]}
                    />
                  ))}
                </div>
                {editing && (
                  <Link
                    href="/account?tab=addresses"
                    className="text-center text-sm underline"
                  >
                    Cancel
                  </Link>
                )}
              </ActionForm>
            </div>
          </>
        )}
        {tab === "password" && (
          <>
            <h1 className="title !mb-0">Change Password</h1>
            <ActionForm action={changePassword} label="Save Changes">
              <Field name="current" label="Current Password" type="password" />
              <Field
                name="password"
                label="New Password"
                type="password"
                minLength={8}
              />
            </ActionForm>
          </>
        )}
      </div>
    </AccountShell>
  );
}
