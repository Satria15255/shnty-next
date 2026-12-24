import { logout } from "@/app/auth-actions";

export default function AdminPage() {
  return (
    <main className="p-8">
      <h1 className="title">Admin</h1>
      <form action={logout}>
        <button className="mt-4 border p-2">Logout</button>
      </form>
    </main>
  );
}
