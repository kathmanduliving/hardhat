# Helmet Store v1 — Design

Date: 2026-11-16
Status: approved

## Goal

E-commerce front end for selling motorcycle helmets. Homepage leads with an
interactive 3D helmet. Product browsing modelled on motoworldnepal.com.
Dummy data now, Supabase later — the swap must not touch any component.

## Scope

In: home, shop grid with filters, product detail, client-side cart.
Out (v1): auth, checkout, payments, search, reviews, admin, i18n, orders.

Market: Nepal. Currency NPR, formatted `NPR 6,399` (`en-IN` grouping, no decimals).

## Stack

Existing: Next 16 (App Router, `cacheComponents`), React 19, TypeScript,
Tailwind 4 (`@tailwindcss/turbopack`).

Added: nothing. (A three.js / GLB hero was built and removed — see
Homepage.)

## Visual system

Light theme, chosen from research across ~100 sites (foreign moto brands,
premium light-theme retail, Nepali and Indian e-commerce). Tokens live in
`app/globals.css`:

| Token | Hex | Role |
|---|---|---|
| background | #F7F5F0 | warm paper, ~9% below white in luminance |
| surface | #EDE8DF | warm stone panels and tiles |
| foreground | #1A1A1C | graphite text, dark bands, selected states |
| muted | #5E5A53 | secondary text (6.29:1 on paper) |
| line / line-strong | #DCD5C8 / #8C857A | dividers / control outlines (3.35:1) |
| accent | #B3122E | deep crimson: CTAs and feature callouts only |

Crimson is Nepal's national colour but darker than the racing red local
shops use. Orange (Daraz, KTM), green (eSewa) and purple (Khalti) were
avoided as locally owned. Selected filters and sizes and the Sale badge use
graphite, so the accent keeps its meaning.

Type: Archivo at its widest (`font-display`, wdth 125) for headings; Geist
for body.

## Architecture

```
app/
  layout.tsx          root shell: header, cart provider, footer
  page.tsx            home
  shop/page.tsx       filtered grid (searchParams)
  product/[slug]/page.tsx
components/
  HeroPicker.tsx      client, colour-picker hero
  ProductCard.tsx
  HelmetArt.tsx       vector helmet, tinted per product colour
  ProductImage.tsx    photo when one exists, vector art when not
  shop/Filters.tsx
  cart/CartProvider.tsx, CartDrawer.tsx, AddToCart.tsx, QuickAdd.tsx
  nav/Header.tsx, Footer.tsx
lib/
  types.ts            Helmet, CartItem
  db.ts               async data access — the ONLY Supabase swap point
  data/helmets.ts     dummy rows
  cart.ts             pure total/merge math
  format.ts           NPR formatter
```

Each unit has one job. Components import `lib/db` only through server
components; the cart is the only client-side state.

## Data layer

`lib/types.ts` mirrors the future Postgres table one-to-one:

```ts
type Helmet = {
  id: string
  slug: string
  name: string
  brand: string           // LS2 | AGV | HJC | Axor | Shark
  category: string        // full-face | modular | half-face | off-road
  price_npr: number
  compare_at_npr: number | null   // non-null => sale badge
  images: string[]
  sizes: string[]
  colors: { name: string; hex: string }[]
  stock: number
  description: string
  specs: Record<string, string>
  featured: boolean
}
```

`lib/db.ts` exports async functions only:

- `listHelmets(opts?: { category?; brand?; sort?; limit? }): Promise<Helmet[]>`
- `getHelmet(slug: string): Promise<Helmet | null>`
- `listBrands(): Promise<{ name: string; count: number }[]>`
- `listCategories(): Promise<{ slug: string; name: string; count: number }[]>`

Sort values: `featured` (default), `price-asc`, `price-desc`, `newest`.
Bodies filter the in-memory array today. Supabase migration replaces the
bodies with `supabase.from('helmets')` queries; signatures and all call
sites stay identical.

Catalog: 16 helmets, 5 brands, 4 categories.

Product photography does not exist yet, and the freely licensed stock that
does exist is crash-test and rider photography, not product shots — a grid of
it looks broken rather than sparse. So colourways carry AI-generated stand-in
photos without brand marks (`colors[].image`, files in `public/products/`),
and the product page labels them illustrative. A colourway without one falls
back to `components/HelmetArt.tsx`, a vector helmet tinted with its colour.
`components/ProductImage.tsx` holds the single branch. Distributor
photography replaces the stand-ins by swapping files; remote hosts go in
`next.config.ts` `images.remotePatterns` if they are served from elsewhere.

## Homepage

1. **Colour-picker hero** (`components/HeroPicker.tsx`): a photographed
   full-face helmet that re-tints as the visitor picks one of five
   swatches. The paint is pre-lightened to neutral
   (`public/hero/helmet-base.jpg`) and the swatch colour is multiplied over it
   through a shell-only mask (`helmet-shell.png`), so shading, visor and trim
   stay photographic. Each swatch is a real full-face product colourway
   (`HERO_COLOURWAYS` in `app/page.tsx`), so "View this helmet" always
   opens the helmet on screen. Swatches are a native radio group; nothing
   moves unless the visitor acts. Replaced a WebGL helmet the owner found
   "too much", then a flat vector helmet the owner found "too basic"; this
   one ships no 3D library.
2. **Trust band** (graphite): authorised dealer, certification, delivery
   inside and outside the valley, payment (COD, eSewa, Khalti, card).
3. Shop-by-brand tiles (5).
4. Hot Items — `featured` helmets, same `ProductCard` as the shop grid.
5. Shop-by-category tiles (4).
6. Footer (graphite).

## Shop

Grid: 2 cols mobile, 3 tablet, 4 desktop. Filters (category, brand, sort)
live in the URL `searchParams` so the page stays a server component and
links are shareable. Empty state when filters match nothing.

`ProductCard`: image, category + brand tags, name, NPR price,
struck-through compare price when on sale, `Best Seller` overlay for
featured, add-to-cart button.

## Product detail

Image gallery (thumbs + main), brand/category breadcrumb, price, size
select, colour swatches, stock line, add-to-cart, spec table,
description. Out of stock disables the button. `generateStaticParams`
over all slugs; 404 via `notFound()` for unknown slugs.

## Cart

`CartProvider` (client context) holds `CartItem[]`
(`helmetId, slug, name, image, colorHex, price_npr, size, color, qty` —
`colorHex` tints the vector fallback in the drawer). Same
helmet with the same size and colour merges and increments qty; a
different size or colour is a separate line.

The items live in `lib/cart-store.ts`, a browser-only module read through
`useSyncExternalStore`; `localStorage` under `hht.cart.v1` only persists
them. That keeps the first client render consistent with the server's empty
cart without setting state from an effect, and syncs open tabs through the
`storage` event. Every storage call is wrapped in try/catch, so blocked or
private-mode storage degrades to a session-only cart.
Drawer: line items, qty steppers, remove, subtotal, disabled
"Checkout — coming soon".

## Error handling

- Unknown slug: `notFound()`.
- Bad `searchParams` values: ignored, fall back to defaults.
- `localStorage` throws or holds malformed JSON: start with an empty
  cart, never crash.

## Testing

One `node --test` file, `lib/lib.test.ts`, covering the logic that can
silently break: `listHelmets` filtering and each sort order,
`getHelmet` hit and miss, cart merge-vs-new-line and subtotal maths.
No test framework, no fixtures. Presentational components are not
tested.

## Supabase migration (future, not v1)

`helmets` table matching `Helmet`. Rewrite the four function bodies in
`lib/db.ts`. Cart moves server-side with auth. Nothing else changes.
