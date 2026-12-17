import Link from "next/link";
import { HeroPicker } from "@/components/HeroPicker.tsx";
import type { HeroPick } from "@/components/HeroPicker.tsx";
import { ProductCard } from "@/components/ProductCard.tsx";
import { getHelmet, listBrands, listCategories, listHelmets } from "@/lib/db.ts";

/**
 * The colourways the hero offers, in swatch order. Each is a real
 * product, so a pick that stops existing (renamed slug, retired colour) is
 * skipped rather than linking nowhere. The hero photo is a full-face helmet,
 * so only full-face, single-colour colourways belong here, and none whose
 * product name already names a different colour.
 */
const HERO_COLOURWAYS = [
  { slug: "ls2-ff353-rapid-street", color: "Racing Red" },
  { slug: "agv-k1-s-grey", color: "Rossi Blue" },
  { slug: "ls2-ff353-rapid-street", color: "Nardo Grey" },
  { slug: "ls2-rookie-gloss-white", color: "Gloss White" },
  { slug: "ls2-ff353-rapid-street", color: "Matte Black" },
];

/** What a Kathmandu buyer checks before trusting a helmet shop. */
const PROMISES = [
  { title: "Authorised dealer", body: "Genuine stock with brand warranty and a VAT bill." },
  { title: "Certified only", body: "ECE 22.06 or DOT on every helmet we sell." },
  { title: "Delivered across Nepal", body: "Inside the valley next day, outside in 2–5 days." },
  { title: "Pay how you like", body: "Cash on delivery, eSewa, Khalti or card." },
];

async function heroPicks(): Promise<HeroPick[]> {
  const found = await Promise.all(
    HERO_COLOURWAYS.map(async ({ slug, color }) => {
      const helmet = await getHelmet(slug);
      const colour = helmet?.colors.find((c) => c.name === color);
      if (!helmet || !colour) return null;
      return {
        slug,
        name: helmet.name,
        price_npr: helmet.price_npr,
        colorName: colour.name,
        hex: colour.hex,
      };
    }),
  );
  return found.filter((p) => p !== null);
}

export default async function Home() {
  const [picks, featured, categories, brands] = await Promise.all([
    heroPicks(),
    listHelmets({ limit: 8 }),
    listCategories(),
    listBrands(),
  ]);

  return (
    <div>
      <HeroPicker picks={picks} />

      <section className="bg-foreground text-background">
        <ul className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:grid-cols-2 sm:py-10 lg:grid-cols-4">
          {PROMISES.map((p) => (
            <li key={p.title}>
              <p className="text-sm font-semibold">{p.title}</p>
              <p className="mt-1 text-sm text-background/70">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
        <h2 className="font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
          Shop by brand
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {brands.map((b) => (
            <Link
              key={b.name}
              href={`/shop?brand=${encodeURIComponent(b.name)}`}
              className="rounded-xl bg-surface px-4 py-6 text-center transition-colors hover:bg-line"
            >
              <span className="font-display text-sm font-bold uppercase tracking-wider">
                {b.name}
              </span>
              <span className="mt-1 block text-[11px] text-muted">
                {b.count} helmets
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-12 sm:pb-16">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
            Hot items
          </h2>
          <Link
            href="/shop"
            className="text-sm text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            View all →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {featured.map((helmet, i) => (
            <ProductCard key={helmet.id} helmet={helmet} eager={i < 4} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-12 sm:pb-16">
        <h2 className="font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
          Shop by type
        </h2>
        <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/shop?category=${c.slug}`}
              className="group rounded-2xl bg-surface p-6 transition-colors hover:bg-line sm:p-8"
            >
              <span className="text-lg font-semibold">{c.name}</span>
              <span className="mt-1 block text-sm text-muted">
                {c.count} helmets
              </span>
              {/* Always visible: a hover-only reveal never appears on touch. */}
              <span className="mt-6 block text-sm font-medium text-accent">
                Browse <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
