"use client";

import AuthShell from "@/components/AuthShell";
import Link from "next/link";
import { useActionState } from "react";
import { login } from "@/app/auth-actions";

export default function LoginPage() {
  const [message, action, pending] = useActionState(login, "");

  return (
    <AuthShell image="/homeSection/discover1.webp">
    <form action={action} className="flex w-full max-w-sm flex-col gap-3">
      <h1 className="font-moda text-4xl">Login</h1>
      <p className="mb-4 text-sm text-gray-500">Sign in to continue shopping.</p>
      <input name="email" type="email" placeholder="Email" required className="input" />
      <input name="password" type="password" placeholder="Password" required className="input" />
      {message && <p role="alert" className="alert">{message}</p>}
      <button disabled={pending} className="btn">
        {pending ? "Processing..." : "Login"}
      </button>
      <p className="text-center text-sm">
        Don’t have an account? <Link href="/register" className="underline">Register</Link>
      </p>
    </form>
    </AuthShell>
  );
}
