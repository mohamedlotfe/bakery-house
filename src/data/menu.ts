/**
 * Menu data: categories, products and their options, in Arabic and English.
 * Prices live in ./prices.ts. Business settings live in ../config/business.ts.
 *
 * Names marked "from printed menu" are copied from the Bakery House menu.
 * Names marked "proposed" were written for products seen in photos and need
 * the owner's confirmation.
 */
import type { OptionPriceId, ProductPriceId } from "./prices";

export type L = { ar: string; en: string };
export type Availability = "available" | "soldOut" | "preorder";

export type OptionChoice = { id: string; name: L; priceId?: OptionPriceId };
export type OptionGroup = {
  id: string;
  name: L;
  /** single: radio buttons, multi: checkboxes */
  kind: "single" | "multi";
  min: number;
  max: number;
  choices: OptionChoice[];
};

export type ProductImage = {
  /** file name stem inside /public/images/products */
  name: string;
  /** available widths, see scripts/prepare_images.py */
  widths: number[];
  /** intrinsic aspect ratio (width / height) of the stored file */
  ratio: number;
  /** true when the only source is a low resolution screenshot */
  lowRes?: boolean;
};

export type Product = {
  id: ProductPriceId;
  categoryId: CategoryId;
  name: L;
  description: L;
  image: ProductImage | null;
  availability: Availability;
  options?: OptionGroup[];
  featured?: boolean;
};

export type CategoryId =
  | "sweet-donuts"
  | "breakfast-boxes"
  | "gatherings"
  | "cakes"
  | "cinnamon"
  | "extras";

export const categories: { id: CategoryId; name: L }[] = [
  { id: "breakfast-boxes", name: { ar: "دوناتس حادق وبوكسات الفطار", en: "Savory donuts & breakfast boxes" } },
  { id: "sweet-donuts", name: { ar: "دوناتس حلو", en: "Sweet donuts" } },
  { id: "cakes", name: { ar: "كيك وحلويات", en: "Cakes & desserts" } },
  { id: "cinnamon", name: { ar: "سينابون", en: "Cinnamon rolls" } },
  { id: "gatherings", name: { ar: "بوكسات العزومات", en: "Gathering boxes" } },
  { id: "extras", name: { ar: "إضافات", en: "Extras" } },
];

/* ---------- Option groups (from printed menu) ---------- */

const sauceChoices: OptionChoice[] = [
  { id: "nutella", name: { ar: "نوتيلا", en: "Nutella" } },
  { id: "white-nutella", name: { ar: "وايت نوتيلا", en: "White Nutella" } },
  { id: "kinder", name: { ar: "كيندر", en: "Kinder" } },
  { id: "caramel", name: { ar: "كراميل", en: "Caramel" } },
  { id: "frutti", name: { ar: "فروتشية", en: "Frutti" } },
  { id: "raffaello", name: { ar: "رافايلو", en: "Raffaello" } },
  { id: "coffee", name: { ar: "قهوة", en: "Coffee" } },
  { id: "pistachio", name: { ar: "فستق", en: "Pistachio" } },
];

const sauce: OptionGroup = {
  id: "sauce",
  name: { ar: "الصوص", en: "Sauce" },
  kind: "single",
  min: 1,
  max: 1,
  choices: sauceChoices,
};

const fruitTopping: OptionGroup = {
  id: "fruit",
  name: { ar: "إضافة فواكه أو فستق", en: "Fruit or pistachio topping" },
  kind: "single",
  min: 0,
  max: 1,
  choices: [
    { id: "blueberry", name: { ar: "بلوبيري", en: "Blueberry" }, priceId: "fruit-topping" },
    { id: "strawberry", name: { ar: "فراولة", en: "Strawberry" }, priceId: "fruit-topping" },
    { id: "pistachio", name: { ar: "فستق", en: "Pistachio" }, priceId: "fruit-topping" },
  ],
};

const fillingChoices: OptionChoice[] = [
  { id: "red-cheddar", name: { ar: "شيدر أحمر", en: "Red cheddar" } },
  { id: "nz-cheddar", name: { ar: "شيدر نيوزلاندي", en: "New Zealand cheddar" } },
  { id: "roumy", name: { ar: "جبنة رومي", en: "Roumy cheese" } },
  { id: "flamenk", name: { ar: "جبنة فلامنك", en: "Flamenk cheese" } },
  { id: "emmental", name: { ar: "جبنة إمنتال", en: "Emmental cheese" } },
  { id: "luncheon", name: { ar: "لانشون", en: "Luncheon" } },
  { id: "smoked-turkey", name: { ar: "تركي مدخن", en: "Smoked turkey" } },
  { id: "smoked-turkey-breast", name: { ar: "فصوص رومي مدخن", en: "Smoked turkey breast" } },
];

function fillings(max: number): OptionGroup {
  return {
    id: "fillings",
    name: max === 1 ? { ar: "الحشوة", en: "Filling" } : { ar: "الحشوات", en: "Fillings" },
    kind: max === 1 ? "single" : "multi",
    min: 1,
    max,
    choices: fillingChoices,
  };
}

const bomboloniSauce: OptionGroup = { ...sauce, id: "bomboloni-sauce", name: { ar: "صوص البومبلوني", en: "Bomboloni sauce" } };

const img = (name: string, ratio: number, lowRes = false): ProductImage => ({
  name,
  ratio,
  widths: lowRes ? [240, 480] : [480, 960],
  lowRes,
});

/* ---------- Products ---------- */

export const products: Product[] = [
  // Savory donuts and breakfast boxes — names and contents from printed menu
  {
    id: "savory-donut",
    categoryId: "breakfast-boxes",
    name: { ar: "دونات حادق (القطعة)", en: "Savory donut (single)" },
    description: { ar: "دونات طرية محشية بالحشوة اللي تختارها مع خس طازة.", en: "A soft donut bun filled with the filling you choose and fresh lettuce." },
    image: img("box-150", 210 / 128, true),
    availability: "available",
    options: [fillings(1)],
  },
  {
    id: "box-150",
    categoryId: "breakfast-boxes",
    name: { ar: "بوكس ٢ دونات حادق", en: "Box of 2 savory donuts" },
    description: { ar: "٢ قطع دوناتس حادق بالحشوات اللي تختارها.", en: "2 savory donuts with the fillings you choose." },
    image: img("box-150", 210 / 128, true),
    availability: "available",
    options: [fillings(2)],
  },
  {
    id: "box-290",
    categoryId: "breakfast-boxes",
    name: { ar: "بوكس ٣ دونات حادق", en: "Box of 3 savory donuts" },
    description: { ar: "٣ قطع دوناتس حادق، مكسرات وكوفي شيك.", en: "3 savory donuts, mixed nuts and a coffee shake." },
    image: img("box-290", 210 / 128, true),
    availability: "available",
    options: [fillings(3)],
  },
  {
    id: "box-350",
    categoryId: "breakfast-boxes",
    name: { ar: "بوكس فطار ٢ حادق و٢ بومبلوني", en: "Breakfast box: 2 savory, 2 bomboloni" },
    description: { ar: "٢ قطع دوناتس حادق، ٢ بومبلوني سي تويند، مكسرات وكوفي شيك.", en: "2 savory donuts, 2 bomboloni, mixed nuts and a coffee shake." },
    image: img("box-350", 210 / 128, true),
    availability: "available",
    options: [fillings(2), bomboloniSauce],
  },
  {
    id: "box-460",
    categoryId: "breakfast-boxes",
    name: { ar: "بوكس فطار ٣ حادق و٢ بومبلوني بالعسل", en: "Breakfast box: 3 savory, 2 bomboloni, honey" },
    description: { ar: "٣ قطع دوناتس حادق، ٢ بومبلوني سي تويند، عسل نحل وكوفي شيك.", en: "3 savory donuts, 2 bomboloni, honey and a coffee shake." },
    image: img("box-460", 210 / 128, true),
    availability: "available",
    options: [fillings(3), bomboloniSauce],
  },
  {
    id: "box-480",
    categoryId: "breakfast-boxes",
    name: { ar: "بوكس فطار بالكاندي", en: "Breakfast box with candy" },
    description: { ar: "١ قطعة دوناتس حادق، كوفي شيك، مكسرات، بسوست ميني وكاندي.", en: "1 savory donut, coffee shake, mixed nuts, mini bites and candy." },
    image: img("box-480", 210 / 128, true),
    availability: "available",
    options: [fillings(1)],
  },
  {
    id: "box-550",
    categoryId: "breakfast-boxes",
    name: { ar: "البوكس الكبير", en: "The big breakfast box" },
    description: { ar: "٣ قطع دوناتس حادق، ٢ بومبلوني سي تويند، مكسرات، عسل نحل وكوفي شيك.", en: "3 savory donuts, 2 bomboloni, mixed nuts, honey and a coffee shake." },
    image: img("box-550", 210 / 128, true),
    availability: "available",
    options: [fillings(3), bomboloniSauce],
  },
  {
    // proposed name, from product photo
    id: "breakfast-box-single",
    categoryId: "breakfast-boxes",
    name: { ar: "بوكس فطار فردي", en: "Single breakfast box" },
    description: { ar: "دونات شوكولاتة، ساندوتش دونات حادق، علبة مكسرات ومشروب لبن.", en: "A chocolate donut, a savory donut sandwich, a cup of nuts and a milk drink." },
    image: img("breakfast-box", 1199 / 1312),
    availability: "available",
  },

  // Sweet donuts — names from printed menu
  {
    id: "donut-classic",
    categoryId: "sweet-donuts",
    name: { ar: "دونات كلاسيك", en: "Classic donut" },
    description: { ar: "دونات طرية بالصوص اللي تحبه.", en: "A soft donut with the sauce you like." },
    image: img("donuts", 109 / 80, true),
    availability: "available",
    options: [sauce, fruitTopping],
  },
  {
    id: "bomboloni-sugar",
    categoryId: "sweet-donuts",
    name: { ar: "بومبلوني سكر حشو", en: "Sugar bomboloni, filled" },
    description: { ar: "بومبلوني بالسكر محشي بالصوص اللي تختاره.", en: "Sugar coated bomboloni filled with your choice of sauce." },
    image: img("donuts", 109 / 80, true),
    availability: "available",
    options: [sauce, fruitTopping],
  },
  {
    id: "bomboloni-topping",
    categoryId: "sweet-donuts",
    name: { ar: "بومبلوني حشو وتوبنج", en: "Bomboloni, filling and topping" },
    description: { ar: "بومبلوني محشي ومغطي بالصوص اللي تختاره.", en: "Bomboloni filled and topped with your choice of sauce." },
    image: img("donuts", 109 / 80, true),
    availability: "available",
    options: [sauce, fruitTopping],
  },
  {
    id: "donut-volcano",
    categoryId: "sweet-donuts",
    name: { ar: "فواكانو", en: "Volcano donut" },
    description: { ar: "دونات فواكانو بالصوص اللي تختاره.", en: "Our volcano donut with your choice of sauce." },
    image: img("donuts", 109 / 80, true),
    availability: "available",
    options: [sauce, fruitTopping],
  },

  // Cakes and desserts — proposed names from photos and Instagram highlights
  {
    id: "honey-cake",
    categoryId: "cakes",
    name: { ar: "كيكة العسل", en: "Honey cake" },
    description: { ar: "طبقات رقيقة بالعسل وكريمة خفيفة، مغطية بفتات الكيك والجوز واللوز.", en: "Thin honey layers with light cream, covered in cake crumbs, walnuts and almonds." },
    image: img("honey-cake", 1141 / 1379),
    availability: "available",
    featured: true,
  },
  {
    id: "honey-cake-slice",
    categoryId: "cakes",
    name: { ar: "قطعة كيكة العسل", en: "Honey cake slice" },
    description: { ar: "قطعة كبيرة من كيكة العسل بالكاجو والجوز، في علبة جاهزة للأكل.", en: "A generous slice of honey cake with cashews and walnuts, boxed and ready to eat." },
    image: img("honey-cake-slice", 1109 / 1418),
    availability: "available",
    featured: true,
  },
  {
    id: "chocolate-box",
    categoryId: "cakes",
    name: { ar: "علبة شوكولاتة مشكلة", en: "Assorted chocolate box" },
    description: { ar: "٢٥ قطعة شوكولاتة بيضاء وبالفستق وباللبن، مزينة بالمكسرات.", en: "25 pieces of white, pistachio and milk chocolate, topped with nuts." },
    image: img("chocolate-box", 1396 / 1127),
    availability: "available",
    featured: true,
  },
  {
    id: "mango-tiramisu",
    categoryId: "cakes",
    name: { ar: "تيراميسو مانجو", en: "Mango tiramisu" },
    description: { ar: "تيراميسو بطبقات الكريمة والمانجو.", en: "Tiramisu layered with cream and mango." },
    image: img("mango-tiramisu", 111 / 140, true),
    availability: "available",
  },
  {
    id: "cookie-pie",
    categoryId: "cakes",
    name: { ar: "كوكي باي", en: "Cookie pie" },
    description: { ar: "كوكي باي بالشوكولاتة في صينية كاملة.", en: "A whole chocolate cookie pie in its baking tin." },
    image: img("cookie-pie", 1, true),
    availability: "available",
  },
  {
    id: "brownies-cake",
    categoryId: "cakes",
    name: { ar: "براونيز كيك", en: "Brownies cake" },
    description: { ar: "براونيز كيك بطبقة شوكولاتة كريمي.", en: "Brownie cake under a creamy chocolate topping." },
    image: img("brownies-cake", 1, true),
    availability: "available",
  },

  // Cinnamon rolls
  {
    id: "cinnamon-rolls",
    categoryId: "cinnamon",
    name: { ar: "سينابون", en: "Cinnamon rolls" },
    description: { ar: "لفائف سينابون طرية بحشوة القرفة.", en: "Soft rolls with a cinnamon swirl." },
    image: img("cinnamon-rolls", 1194 / 1493),
    availability: "available",
    featured: true,
  },
  {
    id: "cinnabon-extra-nuts",
    categoryId: "cinnamon",
    name: { ar: "سينابون مكسرات إكسترا", en: "Cinnabon extra nuts" },
    description: { ar: "سينابون بصوص وطبقة غنية من المكسرات.", en: "Cinnamon rolls with sauce and a generous layer of nuts." },
    image: img("cinnabon-extra-nuts", 89 / 97, true),
    availability: "available",
  },

  // Gathering boxes — proposed names from photos
  {
    id: "mini-sandwich-box",
    categoryId: "gatherings",
    name: { ar: "بوكس ميني ساندوتشات", en: "Mini sandwich box" },
    description: { ar: "٦ ساندوتشات ميني بالتركي المدخن واللحوم المدخنة وتشكيلة أجبان وخس.", en: "6 mini sandwiches with smoked turkey, cured meats, assorted cheeses and lettuce." },
    image: img("mini-sandwich-box", 1242 / 1350),
    availability: "available",
    featured: true,
  },
  {
    id: "mini-pizza-box",
    categoryId: "gatherings",
    name: { ar: "بوكس ميني بيتزا", en: "Mini pizza box" },
    description: { ar: "بوكس ميني بيتزا بالموتزاريلا والخضار، مناسب للعزومات.", en: "A box of mini pizzas with mozzarella and vegetables, made for gatherings." },
    image: img("mini-pizza-box", 1672 / 941),
    availability: "available",
    featured: true,
  },
  {
    id: "kids-snack-box",
    categoryId: "gatherings",
    name: { ar: "بوكس سناكس", en: "Snack box" },
    description: { ar: "٤ ساندوتشات ميني، لبن بالشوكولاتة و٣ ألواح شوكولاتة.", en: "4 mini sandwiches, a chocolate milk and 3 chocolate bars." },
    image: img("kids-snack-box", 1199 / 1312),
    availability: "available",
  },

  // Extras — from printed menu
  {
    id: "extra-coffee-shake",
    categoryId: "extras",
    name: { ar: "كوفي شيك", en: "Coffee shake" },
    description: { ar: "إضافة كوفي شيك لطلبك.", en: "Add a coffee shake to your order." },
    image: null,
    availability: "available",
  },
  {
    id: "extra-nuts",
    categoryId: "extras",
    name: { ar: "مكسرات", en: "Mixed nuts" },
    description: { ar: "إضافة علبة مكسرات لطلبك.", en: "Add a cup of mixed nuts to your order." },
    image: null,
    availability: "available",
  },
  {
    id: "extra-candy",
    categoryId: "extras",
    name: { ar: "كاندي", en: "Candy" },
    description: { ar: "إضافة كاندي لطلبك.", en: "Add candy to your order." },
    image: null,
    availability: "available",
  },
  {
    id: "extra-honey",
    categoryId: "extras",
    name: { ar: "عسل نحل", en: "Honey" },
    description: { ar: "إضافة عسل نحل لطلبك.", en: "Add honey to your order." },
    image: null,
    availability: "available",
  },
];

/** Order of featured products on the landing page. */
export const featuredIds: Product["id"][] = [
  "honey-cake",
  "mini-sandwich-box",
  "chocolate-box",
  "cinnamon-rolls",
  "mini-pizza-box",
  "honey-cake-slice",
];

const byId = new Map(products.map((p) => [p.id, p]));
export function getProduct(id: string): Product | undefined {
  return byId.get(id as Product["id"]);
}
