import { KeyRound, MapPin, Package, User } from "lucide-react";
import Link from "next/link";

const tabs = [
  ["profile", "Profile", "/account", User],
  ["orders", "My Orders", "/orders", Package],
  ["addresses", "My Address", "/account?tab=addresses", MapPin],
  ["password", "Change Password", "/account?tab=password", KeyRound],
] as const;

export default function AccountShell({
  active,
  children,
  className = "",
}: {
  active: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="-my-6 flex min-h-screen flex-col bg-[#FAFAFA] md:flex-row">
      <nav className="flex gap-2 overflow-x-auto border-gray-300 p-3 md:w-1/4 md:flex-col md:border-r">
        {tabs.map(([key, label, href, Icon]) => (
          <Link
            key={key}
            href={href}
            className={`flex shrink-0 items-center gap-3 rounded-3xl p-3 transition hover:bg-black hover:text-white ${active === key ? "bg-black text-white" : ""}`}
          >
            <Icon size={18} /> {label}
          </Link>
        ))}
      </nav>
      {/* ini yang diubah */}
      <main className={`min-w-0 flex-1 p-5 ${className}`}>{children}</main>
    </div>
  );
}
