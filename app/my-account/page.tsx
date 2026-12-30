import {
  ChevronRight,
  CircleCheck,
  CircleUserRound,
  Package,
  PackageCheck,
  Truck,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const statuses = [
  ["To Paid", "Pending", Wallet],
  ["Processing", "Processing", Package],
  ["Delivered", "Shipped", Truck],
  ["Completed", "Completed", PackageCheck],
] as const;

const menu = [
  ["Profile", "/account"],
  ["Address Management", "/account?tab=addresses"],
  ["Favorites Products", "/favorites"],
  ["Password Management", "/account?tab=password"],
];

export default async function MyAccountPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/login");
  const id = auth.claims.sub;
  const [{ data: profile }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("name").eq("id", id).single(),
    supabase.from("transactions").select("status").eq("user_id", id),
  ]);
  const card = "rounded-2xl border border-gray-200 bg-white p-5";

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-3 px-3">
      <section className={`${card} flex items-center gap-4`}>
        <CircleUserRound size={56} />
        <div className="min-w-0">
          <h1 className="font-montserrat text-2xl font-semibold">
            {profile?.name || "User"}
          </h1>
          <p className="flex items-center gap-1 text-sm break-all text-gray-500">
            {String(auth.claims.email ?? "")}{" "}
            <CircleCheck size={15} className="shrink-0 text-green-700" />
          </p>
        </div>
      </section>
      <section className={card}>
        <div className="mb-4 flex justify-between border-b border-gray-300 pb-3 text-xs">
          <h2 className="font-semibold">My Orders</h2>
          <Link href="/orders" className="text-gray-600 underline">
            View All
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-3 text-center">
          {statuses.map(([title, status, Icon]) => (
            <Link
              key={status}
              href={`/orders?status=${status}`}
              className="flex flex-col items-center gap-2"
            >
              <Icon size={32} />
              <span className="text-sm">{title}</span>
              <span className="text-xs">
                {orders?.filter((o) => o.status === status).length ?? 0}
              </span>
            </Link>
          ))}
        </div>
      </section>
      {menu.map(([label, href]) => (
        <Link
          key={href}
          href={href}
          className={`${card} flex items-center justify-between text-sm`}
        >
          {label} <ChevronRight size={18} />
        </Link>
      ))}
    </main>
  );
}
