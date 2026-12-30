import Link from "next/link";
import Slider from "@/components/Slider";
import Reveal from "@/components/Reveal";
import Carousel from "@/components/Carousel";
import Countdown from "@/components/Countdown";
import ProductGrid from "@/components/ProductGrid";
import { getPrice, getProducts } from "@/lib/products";

const collections = ["Man", "Woman", "Accessories", "Unisex"];
const discover = [
  ["discover1", "Explore the Man Collection", "/products?category=Man"],
  [
    "discover2",
    "Check out today's Discounted products.",
    "/products?discount=true",
  ],
];

export default async function HomePage() {
  const products = await getProducts();
  const discounted = products.filter((p) => getPrice(p).percent > 0);
  const best = products.filter((p) => p.is_best_seller).slice(0, 4);

  return (
    <main className="-mt-6">
      <section className="relative">
        <div className="grid h-[36rem] grid-cols-2 xl:h-screen">
          <img
            fetchPriority="high"
            src="/homeSection/heroImages.webp"
            alt=""
            className="h-full min-h-0 w-full object-cover object-bottom"
          />
          <img
            fetchPriority="high"
            src="/homeSection/heroImages2.webp"
            alt=""
            className="h-full min-h-0 w-full object-cover object-bottom"
          />
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/30 p-4 text-center text-white">
          <span className="text-sm lg:text-lg">New Collection</span>
          <h1 className="max-w-4xl font-moda text-2xl xl:text-4xl 2xl:text-6xl">
            Looking Elegant in Simplicity Every Day
          </h1>
          <p className="hidden max-w-sm xl:block">
            The Women’s Collection features modern cuts that are comfortable to
            wear.
          </p>
          <Link
            href="/products"
            className="mt-3 border border-white px-6 py-3 text-sm transition hover:bg-white hover:text-black"
          >
            EXPLORE COLLECTION →
          </Link>
        </div>
      </section>

      <Reveal>
        <section className="px-2 py-12">
          <div className="text-center">
            <h2 className="text-lg font-semibold lg:text-3xl">
              Featured Collection
            </h2>
            <p className="text-sm text-gray-500">
              Explore styles that reflect your unique identity.
            </p>
          </div>
          <div className="mx-auto mt-4 flex gap-2 overflow-x-auto pb-4 2xl:max-w-4/5">
            {collections.map((c) => (
              <Link
                key={c}
                href={`/products?category=${c}`}
                className="relative h-[30rem] w-80 shrink-0 xl:w-auto xl:flex-1"
              >
                <img
                  src={`/collection/${c.toLowerCase()}.webp`}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-4 left-4 flex w-4/5 justify-between bg-white p-4 text-sm font-semibold">
                  {c} Collection <span>›</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="grid gap-4 px-2 py-16 md:grid-cols-2">
          {discover.map(([img, title, href]) => (
            <div key={img} className="relative h-80 xl:h-[30rem]">
              <img
                src={`/homeSection/${img}.webp`}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 flex flex-col justify-between bg-black/20 p-6">
                <span className="self-end rounded-sm bg-white p-2 text-xs font-bold">
                  30% OFF
                </span>
                <div className="flex flex-col items-start gap-3">
                  <h3 className="text-3xl text-white">{title}</h3>
                  <Link
                    href={href}
                    className="bg-white px-4 py-2 font-semibold transition hover:bg-black hover:text-white"
                  >
                    Shop Now →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </section>
      </Reveal>

      {best.length > 0 && (
        <Reveal>
          <section className="mx-auto mb-12 px-2 md:px-7 2xl:max-w-4/5">
            <header className="flex items-center justify-between py-4">
              <h2 className="border-b border-yellow-600 py-2 font-montserrat font-semibold lg:text-2xl">
                Best Deals
              </h2>
              <Link
                href="/products"
                className="border-b font-ysabeau text-gray-700"
              >
                View Collection
              </Link>
            </header>
            <Slider itemClass="w-1/2 md:w-1/3 lg:w-1/4">
              {best.map((b) => (
                <ProductGrid key={b.id} products={[b]} single />
              ))}
            </Slider>
          </section>
        </Reveal>
      )}

      <Reveal>
        <section className="flex w-full flex-col bg-white xl:h-170 xl:flex-row">
          <div className="relative h-150 w-full xl:h-full xl:w-2/3">
            <img
              src="/homeSection/discountImage.webp"
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/40 p-4 text-center text-white">
              <span className="text-sm lg:text-lg">Daily Discount</span>
              <h2 className="font-moda text-4xl xl:text-6xl">
                Save 30% on Today’s Picks
              </h2>
              <p className="max-w-lg text-sm xl:text-lg">
                The discounted collection is updated every 24 hours—pick your
                favorites before it changes.
              </p>
              {discounted[0] && (
                <Countdown
                  boxed
                  expiresAt={discounted[0].daily_discounts[0].expires_at}
                />
              )}
              <Link
                href="/products?discount=true"
                className="border border-white px-7 py-5 text-sm font-semibold transition hover:bg-white hover:text-black"
              >
                SHOP THE DROP →
              </Link>
            </div>
          </div>
          {discounted.length > 1 && (
            <aside className="hidden h-full w-1/3 min-w-0 bg-[#F1EEEA] p-3 xl:block">
              <p className="border-b border-gray-400 p-3 text-lg text-gray-700">
                Other Discount Products
              </p>
              <Carousel>
                {discounted.slice(1).map((p) => (
                  <ProductGrid key={p.id} products={[p]} single />
                ))}
              </Carousel>
            </aside>
          )}
        </section>
      </Reveal>

      <Reveal>
        <section className="px-2 pt-12 pb-8 2xl:mx-auto 2xl:max-w-4/5">
          <header className="mb-4 text-center">
            <h2 className="text-lg font-semibold lg:text-3xl">New Arrivals</h2>
            <p className="text-sm text-gray-500 lg:text-lg">
              Discover the latest pieces, curated for your everyday style.
            </p>
          </header>
          <ProductGrid products={products.slice(0, 8)} />
          <p className="py-4 text-center">
            <Link
              href="/products"
              className="border-b border-gray-700 font-ysabeau text-gray-700"
            >
              View All
            </Link>
          </p>
        </section>
      </Reveal>

      <Reveal>
        <section className="flex min-h-120 flex-col items-center justify-center gap-4 px-4 text-center">
          <h2 className="text-6xl">Join Us!</h2>
          <p className="max-w-2xl text-sm">
            Receive news on the latest releases and exclusive offers directly in
            your email, and get early access to new collections and member-only
            promotions.
          </p>
          <input
            type="email"
            placeholder="Our Email..."
            aria-label="Email"
            className="input !w-4/5 max-w-md"
          />
          <button type="button" className="btn">
            Subscribe
          </button>
        </section>
      </Reveal>
    </main>
  );
}
