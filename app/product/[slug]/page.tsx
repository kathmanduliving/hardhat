import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCart } from "@/components/cart/AddToCart.tsx";
import { ProductCard } from "@/components/ProductCard.tsx";
import { ProductImage } from "@/components/ProductImage.tsx";
import { CATEGORIES } from "@/lib/categories.ts";
import { getHelmet, listHelmets } from "@/lib/db.ts";
import { npr } from "@/lib/format.ts";

export async function generateStaticParams() {
  const helmets = await listHelmets();
  return helmets.map((h) => ({ slug: h.slug }));
}

function Skeleton() {
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-2">
      <div className="aspect-square animate-pulse rounded-2xl border border-line bg-surface" />
      <div className="space-y-4">
        <div className="h-10 w-3/4 animate-pulse rounded bg-surface" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-surface" />
        <div className="h-24 animate-pulse rounded bg-surface" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-10"><Skeleton /></div>}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const helmet = await getHelmet(slug);
  if (!helmet) notFound();

  const category = CATEGORIES.find((c) => c.slug === helmet.category);
  const onSale =
    helmet.compare_at_npr !== null && helmet.compare_at_npr > helmet.price_npr;
  const related = (await listHelmets({ category: helmet.category, limit: 5 }))
    .filter((h) => h.id !== helmet.id)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <nav className="text-xs text-muted">
        <Link href="/shop" className="transition-colors hover:text-foreground">
          Helmets
        </Link>
        {category && (
          <>
            {" / "}
            <Link
              href={`/shop?category=${category.slug}`}
              className="transition-colors hover:text-foreground"
            >
              {category.name}
            </Link>
          </>
        )}
        {" / "}
        <span className="text-foreground">{helmet.brand}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-surface">
            <ProductImage
              src={helmet.colors[0].image}
              alt={helmet.name}
              seed={`hero-${helmet.id}`}
              hex={helmet.colors[0].hex}
              sizes="(min-width: 1024px) 50vw, 100vw"
              eager
              artClassName="p-[14%]"
            />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {helmet.colors.map((c) => (
              <div
                key={c.name}
                title={c.name}
                className="relative aspect-square overflow-hidden rounded-xl border border-line bg-background"
              >
                <ProductImage
                  src={c.image}
                  alt={`${helmet.name} in ${c.name}`}
                  seed={`thumb-${helmet.id}-${c.name}`}
                  hex={c.hex}
                  sizes="25vw"
                  artClassName="p-[10%]"
                />
              </div>
            ))}
          </div>
          {helmet.colors.some((c) => c.image) && (
            <p className="text-xs text-muted">
              Images are illustrative. Graphics and finish may differ slightly
              from the helmet you receive.
            </p>
          )}
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
            {helmet.brand}
          </p>
          <h1 className="font-display mt-2 text-3xl font-extrabold uppercase leading-tight tracking-tight sm:text-4xl">
            {helmet.name}
          </h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-semibold">
              {npr(helmet.price_npr)}
            </span>
            {onSale && helmet.compare_at_npr !== null && (
              <span className="text-muted line-through">
                {npr(helmet.compare_at_npr)}
              </span>
            )}
          </div>
          <p className="mt-5 leading-relaxed text-muted">{helmet.description}</p>

          <AddToCart helmet={helmet} />

          <dl className="mt-10 divide-y divide-line border-t border-line text-sm">
            {Object.entries(helmet.specs).map(([key, value]) => (
              <div key={key} className="flex justify-between gap-6 py-3">
                <dt className="text-muted">{key}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-xl font-semibold tracking-tight">
            More {category?.name.toLowerCase() ?? "helmets"}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((h) => (
              <ProductCard key={h.id} helmet={h} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
