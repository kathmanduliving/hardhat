"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { npr } from "@/lib/format.ts";

export type HeroPick = {
  slug: string;
  /** Product names already lead with the brand. */
  name: string;
  price_npr: number;
  colorName: string;
  hex: string;
};

/**
 * Homepage hero: one photographed full-face helmet that re-tints as the
 * visitor picks a colour. The photo's paint is pre-lightened to neutral
 * (public/hero/helmet-base.jpg) and a colour layer is multiplied over it
 * through a shell-only mask (helmet-shell.png), so visor, vents and trim keep
 * their own colour while the shading stays the photo's.
 * Every swatch is a real product in a real colourway, so the call to action
 * always leads to the helmet on screen.
 *
 * The swatches are a native radio group, so arrow keys, focus and the checked
 * state come from the browser. Nothing moves unless the visitor acts.
 */
export function HeroPicker({ picks }: { picks: HeroPick[] }) {
  const [index, setIndex] = useState(0);
  const pick = picks[index];
  if (!pick) return null;

  return (
    <section className="border-b border-line">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 py-8 sm:py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
        <div className="relative mx-auto aspect-square w-full max-w-[22rem] sm:max-w-md lg:order-2 lg:col-span-7 lg:max-w-[36rem]">
          <div className="absolute inset-0 isolate overflow-hidden rounded-[2rem]">
            <Image
              src="/hero/helmet-base.jpg"
              alt={`Full-face helmet in ${pick.colorName}`}
              fill
              loading="eager"
              sizes="(min-width: 1024px) 36rem, 90vw"
              className="object-cover"
            />
            <div
              aria-hidden
              style={{
                backgroundColor: pick.hex,
                maskImage: "url(/hero/helmet-shell.png)",
                maskSize: "100% 100%",
              }}
              className="absolute inset-0 mix-blend-multiply transition-[background-color] duration-300"
            />
          </div>
        </div>

        <div className="lg:order-1 lg:col-span-5">
          <p className="text-[11px] uppercase tracking-[0.3em] text-muted">
            Kathmandu · Authorised dealer
          </p>
          <h1 className="font-display mt-3 text-4xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl">
            Ride in
            <br />
            your colour.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
            Certified full face, modular, open face and off-road helmets from
            LS2, AGV, HJC, Axor and Shark, fitted in our Kathmandu showroom.
          </p>

          <fieldset className="mt-7">
            <legend className="text-[11px] uppercase tracking-wider text-muted">
              Pick a colour
            </legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {picks.map((p, i) => (
                <label key={`${p.slug}-${p.colorName}`} className="cursor-pointer">
                  <input
                    type="radio"
                    name="hero-colour"
                    value={i}
                    checked={i === index}
                    onChange={() => setIndex(i)}
                    className="peer sr-only"
                  />
                  <span className="sr-only">
                    {p.colorName}, {p.name}
                  </span>
                  {/* 44px target; the line-strong ring keeps pale swatches
                      visible on paper (3.35:1), and the checked state is a
                      thicker graphite ring plus offset, not colour alone. */}
                  <span
                    aria-hidden
                    style={{ backgroundColor: p.hex }}
                    className="block size-11 rounded-full border border-line-strong ring-offset-2 ring-offset-background transition-shadow peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-foreground"
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <p aria-live="polite" className="mt-5 text-sm">
            <span className="font-semibold">{pick.name}</span>
            <span className="text-muted">
              {" "}
              · {pick.colorName} · {npr(pick.price_npr)}
            </span>
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/product/${pick.slug}`}
              className="rounded-full bg-accent px-6 py-3 text-xs font-semibold uppercase tracking-wider text-accent-ink transition-colors hover:bg-accent-hover sm:px-7 sm:py-3.5 sm:text-sm"
            >
              View this helmet
            </Link>
            <Link
              href="/shop"
              className="rounded-full border border-foreground px-6 py-3 text-xs font-semibold uppercase tracking-wider transition-colors hover:bg-foreground hover:text-background sm:px-7 sm:py-3.5 sm:text-sm"
            >
              Shop all helmets
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
