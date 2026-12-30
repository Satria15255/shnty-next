import Link from "next/link";

export default function CallAction() {
  return (
    <section className="w-full overflow-hidden md:p-3 xl:p-2">
      <div className="group relative h-100 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-105" style={{ backgroundImage: "url(/homeSection/callAction.webp)" }} />
        <div className="absolute inset-0 flex flex-col items-start justify-center gap-3 bg-black/20 p-6 text-white">
          <p className="font-montserrat text-xl md:text-5xl">DESIGNED FOR <br /> EVERY SEASON</p>
          <p className="font-ysabeau text-sm">COMFORT MEET MODERN AESTHETIC</p>
          <Link href="/products" className="bg-white px-5 py-2 text-sm text-black hover:bg-black hover:text-white">Shop Now</Link>
        </div>
      </div>
    </section>
  );
}
