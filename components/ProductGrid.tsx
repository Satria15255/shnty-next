import Image from "next/image";
import Link from "next/link";
import CardActions from "./CardActions";
import { formatPrice, getPrice, type Product } from "@/lib/products";

export default function ProductGrid({ products, single }: { products: Product[]; single?: boolean }) {
  return (
    <div className={single ? "w-full" : "grid w-full grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4"}>
      {products.map((p) => {
        const { percent, final } = getPrice(p);
        return (
          <div key={p.id} className="group">
            <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
              <Link href={`/products/${p.id}`} className="relative block h-full">
              {p.is_best_seller && <span className="absolute top-2 right-2 z-10 bg-black px-2 py-1 text-xs text-white">Best Seller</span>}
              {percent > 0 && <span className="absolute top-2 left-2 z-10 bg-red-500 px-2 py-1 text-xs text-white">-{percent}%</span>}
              <Image src={p.image} alt={p.name} fill sizes="(min-width: 1024px) 25vw, 50vw" unoptimized={!p.image.startsWith("https://res.cloudinary.com/")} className="object-cover transition duration-500 group-hover:scale-105" />
              </Link>
              <CardActions id={p.id} name={p.name} variants={p.product_variants} />
            </div>
            <Link href={`/products/${p.id}`} className="block">
            <p className="mt-3 text-xs uppercase text-gray-500">{p.brand}</p>
            <p className="font-medium">{p.name}</p>
            <p>
              {formatPrice(final)}
              {percent > 0 && <s className="ml-2 opacity-60">{formatPrice(Number(p.price))}</s>}
            </p>
            </Link>
          </div>
        );
      })}
    </div>
  );
}
