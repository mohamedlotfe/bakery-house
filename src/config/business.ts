/**
 * Business settings. Edit this file to change contact numbers, fees and links.
 * Everything here is used across the site, the checkout and the WhatsApp message.
 */
export const business = {
  brandName: "Bakery House",
  brandNameAr: "بيكري هاوس",

  /** Public site URL, used for SEO tags and the sitemap. Replace before launch. */
  siteUrl: "https://bakery-house.mhmdlotfy9.workers.dev",

  /** WhatsApp number that receives orders, international format without "+". */
  whatsappNumber: "201010907593",
  /** Same number as people dial it locally, used for display. */
  whatsappDisplay: "01010907593",

  /** Vodafone Cash wallet that receives payments (local format). */
  vodafoneCashNumber: "01010907593",

  /** Flat delivery fee in EGP, added once per order. */
  deliveryFee: 15,

  /** Social accounts shown in the footer and the mobile menu. Remove an entry to hide it. */
  social: [
    { id: "instagram", label: "Instagram", handle: "bakeryhouse_11", url: "https://www.instagram.com/bakeryhouse_11/" },
    { id: "tiktok", label: "TikTok", handle: "bakery.house2", url: "https://www.tiktok.com/@bakery.house2" },
    { id: "facebook", label: "Facebook", handle: "bakes.house.2025", url: "https://www.facebook.com/bakes.house.2025" },
  ],

  /** WhatsApp community groups (offers and new products). */
  whatsappGroups: [
    "https://chat.whatsapp.com/GmcrubZ2BSL9s9AQkdaFPF",
    "https://chat.whatsapp.com/I9LA3AHZVxR0R3rlzOyQkC",
  ],

  /** Screenshot upload rules. */
  upload: {
    maxBytes: 10 * 1024 * 1024,
    acceptedTypes: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
  },

  /**
   * While prices are still estimates, show a small "estimated price" tag on
   * products whose price is marked "placeholder" in src/data/prices.ts.
   * Set to false once all prices are confirmed.
   */
  showPlaceholderPriceTag: true,

  /**
   * Daily stock. Every product can be ordered this many times per day
   * (Cairo time) unless the admin page sets a different number.
   * One unit = one product as listed on the menu (a box counts as 1).
   */
  stock: {
    defaultDailyQty: 10,
    /** Show "only N left" when remaining stock is at or below this. */
    lowStockThreshold: 3,
    /** Simple abuse guard: active orders allowed per phone number per day. */
    maxOrdersPerPhonePerDay: 5,
    timeZone: "Africa/Cairo",
  },
} as const;

export type Business = typeof business;
