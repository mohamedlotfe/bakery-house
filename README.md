# Bakery House website

Bilingual (Arabic first, English second) landing page, menu and WhatsApp ordering flow for Bakery House, a homemade bakery and dessert brand in Egypt.

Built with Next.js 16 (App Router, static export), Tailwind CSS 4, Zustand and Phosphor icons. Fonts are self hosted: Lalezar for headings and Alexandria for everything else. Both cover Arabic and Latin and are free for commercial use (SIL Open Font License).

## Quick start

```bash
npm install
npm run dev        # site only, http://localhost:3000 (no stock API: stock shows as unlimited)
npm run preview    # build + run the real Worker with a local database, http://localhost:8787
npm test           # unit tests
npm run lint
npm run typecheck  # site + Worker
```

For `npm run preview`, create a `.dev.vars` file (git ignored) with a local admin password:

```
ADMIN_PASSWORD=choose-a-local-password
```

## Deploy (Cloudflare Workers)

The site runs on Cloudflare Workers: `wrangler.jsonc` serves the static export in `out/` and runs `worker/index.ts` for `/api/*`.

- Cloudflare builds every push to `main` with `npm run build`, then `npx wrangler deploy`.
- **Database:** on the first deploy Wrangler creates the D1 database `bakery-house-db` and binds it as `DB`. Tables are created automatically on the first API request.
- **Admin password:** in the Cloudflare dashboard open the Worker → Settings → Variables and Secrets → Add → type **Secret**, name `ADMIN_PASSWORD`. Deploys never delete secrets.
- `siteUrl` in `src/config/business.ts` is the live address (used for SEO tags and the sitemap). Update it if you add a custom domain.

## Where to change things

| What | File |
|---|---|
| WhatsApp number, Vodafone Cash number, delivery fee, social links, WhatsApp groups | `src/config/business.ts` |
| **Prices** (all in one place, each marked `confirmed` or `placeholder`) | `src/data/prices.ts` |
| Products, categories, fillings, sauces, availability | `src/data/menu.ts` |
| All Arabic text | `src/i18n/ar.ts` |
| All English text (TypeScript checks that its keys match `ar.ts`) | `src/i18n/en.ts` |
| Colours and text styles | `src/app/globals.css` |
| Product photos | `public/images/products/` (regenerate with `scripts/prepare_images.py`) |

To mark a product sold out, set `availability: "soldOut"` in `menu.ts`. Use `"preorder"` for items that need to be booked ahead.

### Prices

Prices for the donuts, breakfast boxes and extras come from the printed menu (`status: "confirmed"`). Every other price is an **estimate** (`status: "placeholder"`). The site shows a small "estimated price" tag on those products until you set `showPlaceholderPriceTag: false` in `business.ts`.

## How ordering works

1. **Menu.** Customers add items. Products with choices open a sheet for fillings, sauce and toppings.
2. **Cart.** The cart is saved in the browser (localStorage). It shows the items total, a flat 15 EGP delivery fee and the order total.
3. **Details.** Name, Egyptian mobile and address are validated. Numbers starting 010, 011, 012 or 015 are accepted, including +20 and 0020 prefixes and Arabic numerals. They are normalized to `+201XXXXXXXXX`.
4. **Payment.** The page shows the Vodafone Cash number, the exact amount and the order reference (`BH-YYMMDD-XXXX`). The customer must upload a transfer screenshot (JPG, PNG, WEBP or HEIC, up to 10 MB). It can be previewed, replaced or removed.
5. **WhatsApp.** The site opens `wa.me/201010907593` with a prefilled, URL-encoded order message. The customer is told clearly to attach the screenshot themselves. On phones that support it, a share button sends the image straight to WhatsApp.
6. **Success screen.** It shows the reference, a summary, the total and the payment status "Awaiting verification". It never says paid or confirmed.

## Daily stock and orders

- Every product can be ordered **10 times per day** by default (`stock.defaultDailyQty` in `src/config/business.ts`). A box counts as 1.
- The day follows Cairo time and resets automatically at midnight.
- The menu shows "only N left" at 3 or fewer and closes a product at 0. The cart blocks quantities above what is left.
- Stock is reserved when the customer taps "Send order on WhatsApp". The server checks it in one database transaction, so two customers can never buy the last unit.
- Cancelling an order on the admin page returns its items to stock.
- **Admin page:** `/admin/` (password = `ADMIN_PASSWORD`). See today's orders, mark them paid or cancelled, set quantities for one day or change a product's default.
- Abuse guard: at most 5 active orders per phone number per day.

## Limitations

- **The payment screenshot is not uploaded.** The customer sends it on WhatsApp.
- **Payment is verified by hand.** Mark the order "paid" on the admin page after checking the transfer.
- **Unpaid orders keep their stock** until you cancel them on the admin page.

## Project structure

```
src/
  app/(ar)/...          Arabic routes (default, dir="rtl")
  app/(en)/en/...       English routes (dir="ltr")
  app/(admin)/admin/    admin page (stock + orders)
  app/global-not-found  branded 404
  components/           layout, landing, menu, checkout, ui
  config/business.ts    business settings
  data/                 menu + prices
  i18n/                 dictionaries, locale helpers, provider
  lib/                  phone, pricing, order/WhatsApp, validation, upload, SEO
  store/                cart, checkout, UI state (Zustand)
  views/pages.tsx       page factories shared by both locales
worker/                 Cloudflare Worker: /api/* and D1 schema
tests/                  Vitest unit tests
scripts/                image preparation
```

The language choice is remembered in localStorage (`bh-locale`). A visitor who picked English is sent to `/en` on their next visit.
