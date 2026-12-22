"use client";

import { useActionState } from "react";
import { login } from "@/app/auth-actions";

export default function LoginPage() {
  const [message, action, pending] = useActionState(login, "");

  return (
    <form action={action} className="mx-auto mt-20 flex w-full max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Login</h1>
      <input name="email" type="email" placeholder="Email" required className="border p-2" />
      <input name="password" type="password" placeholder="Password" required className="border p-2" />
      {message && <p role="alert">{message}</p>}
      <button disabled={pending} className="border p-2">
        {pending ? "Memproses..." : "Login"}
      </button>
    </form>
  );
}
