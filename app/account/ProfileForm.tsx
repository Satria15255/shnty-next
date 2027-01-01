"use client";

import { CircleCheck } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { saveProfile } from "./actions";

const button = "cursor-pointer rounded-lg border px-5 py-2.5 text-sm transition disabled:opacity-50";
const light = `${button} border-gray-300 hover:bg-gray-50`;

export default function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const [editing, setEditing] = useState(false);
  const [message, action, pending] = useActionState(async (state: string, form: FormData) => {
    const result = await saveProfile(state, form);
    if (result === "Saved.") setEditing(false);
    return result;
  }, "");

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-montserrat text-xl font-semibold">Personal Information</h2>
          <p className="mt-1 text-sm text-gray-500">Manage your personal account information.</p>
        </div>
        {!editing && (
          <button type="button" onClick={() => setEditing(true)} className={light}>Edit</button>
        )}
      </div>
      {message && <p role="status" className="alert mb-4">{message === "Saved." ? "Profile updated!" : message}</p>}
      {!editing ? (
        <dl className="grid grid-cols-1 gap-8 xl:grid-cols-2">
          <div>
            <dt className="text-sm text-gray-500">Full Name</dt>
            <dd className="mt-1 font-medium">{name || "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Phone Number</dt>
            <dd className="mt-1 font-medium">{phone || "Not provided"}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Email Address</dt>
            <dd className="mt-1 flex items-center gap-2 font-medium break-all">
              {email} <CircleCheck size={17} className="shrink-0 text-green-600" />
            </dd>
          </div>
        </dl>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(() => action(data));
          }}
          className="grid grid-cols-1 gap-6 xl:grid-cols-2"
        >
          <label className="text-sm font-medium">
            Full Name
            <input name="name" defaultValue={name} required className="input mt-2" />
          </label>
          <label className="text-sm font-medium">
            Phone Number
            <input name="phone" type="tel" defaultValue={phone} className="input mt-2" />
          </label>
          <label className="text-sm font-medium xl:col-span-2">
            Email Address
            <input type="email" defaultValue={email} readOnly className="input mt-2 cursor-not-allowed !bg-gray-100 text-gray-500" />
            <span className="mt-2 block text-xs font-normal text-gray-500">Your email address cannot be changed.</span>
          </label>
          <div className="flex justify-end gap-3 xl:col-span-2">
            <button type="button" disabled={pending} onClick={() => setEditing(false)} className={light}>Cancel</button>
            <button type="submit" disabled={pending} className={`${button} border-black bg-black text-white hover:bg-white hover:text-black`}>
              {pending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
