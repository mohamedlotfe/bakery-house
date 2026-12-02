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

  /**
   * Social links. Set to null to hide. The printed menu shows Facebook and
   * Instagram icons but the actual page links have not been provided yet.
   */
  social: {
    facebook: null as string | null,
    instagram: null as string | null,
  },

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
