"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "@/app/auth-actions";

export default function LoginPage() {
  const [message, action, pending] = useActionState(login, "");

  return (
    <form action={action} className="panel mx-auto mt-10 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3">
      <h1 className="title">Login</h1>
      <input name="email" type="email" placeholder="Email" required className="input" />
      <input name="password" type="password" placeholder="Password" required className="input" />
      {message && <p role="alert" className="alert">{message}</p>}
      <button disabled={pending} className="btn">
        {pending ? "Memproses..." : "Login"}
      </button>
      <p className="text-center text-sm">
        Belum punya akun? <Link href="/register" className="underline">Register</Link>
      </p>
    </form>
  );
}
