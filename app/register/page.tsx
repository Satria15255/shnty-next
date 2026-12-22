"use client";

import { useActionState } from "react";
import { register } from "@/app/auth-actions";

export default function RegisterPage() {
  const [message, action, pending] = useActionState(register, "");

  return (
    <form action={action} className="mx-auto mt-20 flex w-full max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Register</h1>
      <input name="name" placeholder="Nama" required className="border p-2" />
      <input name="email" type="email" placeholder="Email" required className="border p-2" />
      <input name="password" type="password" placeholder="Password" required minLength={6} className="border p-2" />
      {message && <p role="alert">{message}</p>}
      <button disabled={pending} className="border p-2">
        {pending ? "Memproses..." : "Register"}
      </button>
    </form>
  );
}
