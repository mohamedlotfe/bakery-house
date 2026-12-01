# Bakery House website

Bilingual (Arabic first, English second) landing page, menu and WhatsApp ordering flow for Bakery House, a homemade bakery and dessert brand in Egypt.

Built with Next.js 16 (App Router, static export), Tailwind CSS 4, Zustand and Phosphor icons. Fonts are self hosted: Lalezar for headings and Alexandria for everything else. Both cover Arabic and Latin and are free for commercial use (SIL Open Font License).

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000 (Arabic), /en for English
npm test           # unit tests: phone validation, pricing, order message, uploads
npm run lint
npm run build      # static site in ./out
```

## Deploy

`npm run build` writes plain HTML, CSS and JS to `out/`. Upload that folder to any static host:

- **Vercel:** import the repo. No settings needed.
- **Netlify or Cloudflare Pages:** set the build command to `npm run build` and the output folder to `out`.

Before launch, set `siteUrl` in `src/config/business.ts` to the real domain. It feeds the SEO tags and the sitemap.

## Where to change things

| What | File |
|---|---|
| WhatsApp number, Vodafone Cash number, delivery fee, social links | `src/config/business.ts` |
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

## Current limitations (frontend only)

This version has **no backend**. Specifically:

- **Orders are not stored anywhere** except the customer's own browser and the WhatsApp chat they send.
- **The payment screenshot is never uploaded.** It stays in the browser's memory for preview and sharing, and the customer must attach it in WhatsApp.
- **Payment is not verified by the site.** The bakery checks the transfer manually and confirms in WhatsApp.
- **Prices can be changed by a technical user** in their own browser. The WhatsApp message always shows itemized prices, so check totals against the menu.

A natural next step is a small backend (for example Supabase or a serverless function plus storage) to save orders and screenshots and give the bakery an order list.

## Project structure

```
src/
  app/(ar)/...          Arabic routes (default, dir="rtl")
  app/(en)/en/...       English routes (dir="ltr")
  app/global-not-found  branded 404
  components/           layout, landing, menu, checkout, ui
  config/business.ts    business settings
  data/                 menu + prices
  i18n/                 dictionaries, locale helpers, provider
  lib/                  phone, pricing, order/WhatsApp, validation, upload, SEO
  store/                cart, checkout, UI state (Zustand)
  views/pages.tsx       page factories shared by both locales
tests/                  Vitest unit tests
scripts/                image preparation
```

The language choice is remembered in localStorage (`bh-locale`). A visitor who picked English is sent to `/en` on their next visit.
