"use client";

import { X } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { addressAction, saveAddress } from "./actions";

type Address = { id: string; label: string; full_name: string; phone: string; country: string; city: string; specific_address: string; is_default: boolean };

const fields = [
  ["full_name", "Full Name", ""],
  ["phone", "Phone Number", ""],
  ["label", "Label", "Home, Office..."],
  ["country", "Country", ""],
  ["city", "City", ""],
  ["specific_address", "Specific Address", ""],
] as const;

const primary = "cursor-pointer rounded-lg bg-black px-5 py-2.5 text-white disabled:opacity-50";

function AddressModal({ address, onClose }: { address: Address | null; onClose: () => void }) {
  const [message, action, pending] = useActionState(async (state: string, form: FormData) => {
    const result = await saveAddress(state, form);
    if (result === "Saved.") onClose();
    return result;
  }, "");

  return (
    <div data-lenis-prevent className="fixed inset-0 z-50 flex overflow-y-auto bg-black/40 p-4">
      <form
        role="dialog"
        aria-label={address ? "Edit Address" : "Add Address"}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => action(data));
        }}
        className="m-auto w-full max-w-lg rounded-2xl bg-white p-6"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{address ? "Edit Address" : "Add Address"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer"><X size={20} /></button>
        </div>
        <input type="hidden" name="id" value={address?.id ?? ""} />
        <div className="flex flex-col gap-4">
          {fields.map(([name, label, placeholder]) => (
            <label key={name} className="text-sm">
              {label}
              <input name={name} defaultValue={address?.[name] ?? ""} placeholder={placeholder} required={name !== "label"} className="input mt-2" />
            </label>
          ))}
        </div>
        {message && message !== "Saved." && <p role="alert" className="alert mt-4">{message}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-lg border border-gray-300 px-5 py-2.5">Cancel</button>
          <button type="submit" disabled={pending} className={primary}>{pending ? "Saving..." : "Save Address"}</button>
        </div>
      </form>
    </div>
  );
}

export default function AddressBook({ addresses }: { addresses: Address[] }) {
  // undefined = tertutup, null = tambah baru
  const [editing, setEditing] = useState<Address | null | undefined>(undefined);

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold lg:text-2xl">My Addresses</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your delivery addresses.</p>
        </div>
        <button type="button" onClick={() => setEditing(null)} className={`${primary} text-xs lg:text-lg`}>+ Add Address</button>
      </div>
      <div className="flex flex-col gap-4">
        {addresses.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
            <p className="text-gray-500">You haven’t added any addresses yet.</p>
            <button type="button" onClick={() => setEditing(null)} className={`${primary} mt-4`}>Add Your First Address</button>
          </div>
        )}
        {addresses.map((a) => (
          <form key={a.id} action={addressAction} className="rounded-2xl border border-gray-200 bg-white p-6">
            <input type="hidden" name="id" value={a.id} />
            <div className="flex justify-between gap-6">
              <div className="min-w-0 break-words">
                <h2 className="flex items-center gap-2 font-semibold">
                  {a.label || "Address"}
                  {a.is_default && <span className="rounded-full bg-black px-2 py-1 text-xs text-white">Default</span>}
                </h2>
                <p className="mt-3 text-gray-600">{a.specific_address}</p>
                <p className="text-gray-600">{[a.city, a.country].filter(Boolean).join(", ")}</p>
              </div>
              <div className="flex flex-col items-end gap-3">
                <button type="button" onClick={() => setEditing(a)} className="cursor-pointer text-sm font-medium">Edit</button>
                <button name="intent" value="delete" className="cursor-pointer text-sm text-red-600">Delete</button>
              </div>
            </div>
            {!a.is_default && (
              <button name="intent" value="default" className="mt-5 cursor-pointer text-sm underline">Set as Default</button>
            )}
          </form>
        ))}
      </div>
      {editing !== undefined && <AddressModal address={editing} onClose={() => setEditing(undefined)} />}
    </section>
  );
}
