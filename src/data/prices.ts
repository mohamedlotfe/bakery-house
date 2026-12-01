/**
 * All prices in one place, in Egyptian pounds (EGP).
 *
 * status "confirmed"   → copied from the printed Bakery House menu.
 * status "placeholder" → estimated for review. NOT a confirmed business price.
 *
 * To change a price, edit the number here. Nothing else needs to change.
 */
export type PriceStatus = "confirmed" | "placeholder";
export type PriceEntry = { egp: number; status: PriceStatus };

export const productPrices = {
  // Sweet donuts (printed menu)
  "donut-classic": { egp: 55, status: "confirmed" },
  "bomboloni-sugar": { egp: 65, status: "confirmed" },
  "bomboloni-topping": { egp: 70, status: "confirmed" },
  "donut-volcano": { egp: 80, status: "confirmed" },

  // Savory donuts and breakfast boxes (printed menu)
  "savory-donut": { egp: 75, status: "confirmed" },
  "box-150": { egp: 150, status: "confirmed" },
  "box-290": { egp: 290, status: "confirmed" },
  "box-350": { egp: 350, status: "confirmed" },
  "box-460": { egp: 460, status: "confirmed" },
  "box-480": { egp: 480, status: "confirmed" },
  "box-550": { egp: 550, status: "confirmed" },

  // Extras (printed menu)
  "extra-coffee-shake": { egp: 35, status: "confirmed" },
  "extra-nuts": { egp: 35, status: "confirmed" },
  "extra-candy": { egp: 30, status: "confirmed" },
  "extra-honey": { egp: 35, status: "confirmed" },

  // From product photos, prices still to be confirmed
  "breakfast-box-single": { egp: 210, status: "placeholder" },
  "mini-pizza-box": { egp: 380, status: "placeholder" },
  "mini-sandwich-box": { egp: 320, status: "placeholder" },
  "kids-snack-box": { egp: 260, status: "placeholder" },
  "honey-cake": { egp: 650, status: "placeholder" },
  "honey-cake-slice": { egp: 95, status: "placeholder" },
  "chocolate-box": { egp: 750, status: "placeholder" },
  "cookie-pie": { egp: 420, status: "placeholder" },
  "brownies-cake": { egp: 480, status: "placeholder" },
  "mango-tiramisu": { egp: 220, status: "placeholder" },
  "cinnamon-rolls": { egp: 290, status: "placeholder" },
  "cinnabon-extra-nuts": { egp: 360, status: "placeholder" },
} satisfies Record<string, PriceEntry>;

/** Extra charges for option choices (added per unit). */
export const optionPrices = {
  /** "إضافة بلوبيري او فراولة او فستق" on sweet donuts (printed menu). */
  "fruit-topping": { egp: 20, status: "confirmed" },
} satisfies Record<string, PriceEntry>;

export type ProductPriceId = keyof typeof productPrices;
export type OptionPriceId = keyof typeof optionPrices;
