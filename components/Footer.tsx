import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-100 font-montserrat">
      <div className="flex flex-col justify-between gap-8 px-6 py-10 md:flex-row">
        <div>
          <p className="font-moda text-4xl tracking-widest">SHNTY</p>
          <p className="mt-3 max-w-xs text-xs">Redefining everyday essentials through effortless style and individuality.</p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <p className="text-lg font-bold">Shop</p>
          <Link href="/products" className="hover:underline">All Products</Link>
          <Link href="/products?category=Man" className="hover:underline">Man</Link>
          <Link href="/products?category=Woman" className="hover:underline">Woman</Link>
          <Link href="/products?category=Accessories" className="hover:underline">Accessories</Link>
        </div>
        <div className="text-sm">
          <p className="mb-2 text-lg font-bold">Contact</p>
          <p>support@shnty.com</p>
          <p>+62 812-3456-7890</p>
        </div>
      </div>
      <p className="border-t border-gray-300 px-6 py-3 text-xs">© 2026 shnty.id All rights reserved.</p>
    </footer>
  );
}
