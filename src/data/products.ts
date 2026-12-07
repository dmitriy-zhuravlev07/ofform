export type Color = { key: string; name: string; hex: string };

export type Fabric = "cotton" | "nylon" | "knit" | "mesh";

export type Fit = "women" | "men";

export type Product = {
  slug: string;
  name: string;
  category: string;
  /** shown on a woman or on a man, never mixed in one list */
  fit: Fit;
  price: number;
  oldPrice?: number;
  color: Color;
  sizes: string[];
  soldOut: string[];
  images: string[];
  fabric: Fabric;
  isNew?: boolean;
  customizable?: boolean;
  material: string;
  description: string;
};

export type Category = { slug: string; name: string; intro: string };

export const CATEGORIES: Category[] = [
  { slug: "outerwear", name: "Outerwear", intro: "Shells, parkas and vests with somewhere to put everything." },
  { slug: "tees", name: "Tees", intro: "Printed, panelled, see-through or left empty for your own print." },
  { slug: "hoodies", name: "Hoodies & Sweats", intro: "Heavy fleece with the seams on the wrong side." },
  { slug: "bottoms", name: "Bottoms", intro: "Cargo, track and apron cuts, sized by the waist in inches." },
  { slug: "layers", name: "Layers", intro: "What goes under the shell, or over nothing at all." },
  { slug: "accessories", name: "Accessories", intro: "One size, made to be worn every day." },
];

const C = {
  black: { key: "black", name: "Black", hex: "#141414" },
  graphite: { key: "graphite", name: "Graphite", hex: "#3c3e40" },
  grey: { key: "grey", name: "Washed grey", hex: "#6a6c6c" },
} satisfies Record<string, Color>;

const APPAREL = ["XS", "S", "M", "L", "XL"];
const WAIST = ["28", "30", "32", "34", "36"];
const ONE = ["One size"];

type Seed = Omit<Product, "images" | "soldOut"> & { soldOut?: string[] };

const make = (p: Seed): Product => ({
  soldOut: [],
  images: [`/img/products/${p.slug}-1.jpg`, `/img/products/${p.slug}-2.jpg`],
  ...p,
});

export const PRODUCTS: Product[] = [
  make({ slug: "shard-tee", fit: "women", fabric: "cotton", name: "Shard Tee", category: "tees", price: 54, color: C.black, sizes: APPAREL, isNew: true, material: "Cotton jersey, 240 gsm", description: "The mark comes apart on its way down your back." }),
  make({ slug: "panel-longsleeve", fit: "men", fabric: "cotton", name: "Panel Longsleeve", category: "tees", price: 64, color: C.black, sizes: APPAREL, isNew: true, material: "Cotton and elastane jersey", description: "A pattern sheet that forgot to hide its seams." }),
  make({ slug: "mesh-layer-tee", fit: "women", fabric: "mesh", name: "Mesh Layer Tee", category: "tees", price: 58, color: C.graphite, sizes: APPAREL, material: "Recycled polyester mesh", description: "Half of it is air. Goes over anything, or nothing." }),
  make({ slug: "block-tee", fit: "men", fabric: "cotton", name: "Washed Block Tee", category: "tees", price: 48, color: C.grey, sizes: APPAREL, customizable: true, material: "Cotton jersey, 220 gsm", description: "The loudest thing about it is what is missing." }),
  make({ slug: "seam-hoodie", fit: "men", fabric: "cotton", name: "Raw Seam Hoodie", category: "hoodies", price: 128, color: C.graphite, sizes: APPAREL, isNew: true, material: "Brushed cotton fleece, 440 gsm", description: "Turned inside out and left that way." }),
  make({ slug: "funnel-zip-hoodie", fit: "women", fabric: "cotton", name: "Funnel Zip Hoodie", category: "hoodies", price: 118, color: C.black, sizes: APPAREL, isNew: true, customizable: true, material: "Bonded cotton fleece", description: "For the days you would rather not be talked to." }),
  make({ slug: "offset-sweat", fit: "men", fabric: "cotton", name: "Offset Panel Sweat", category: "hoodies", price: 88, oldPrice: 108, color: C.grey, sizes: APPAREL, customizable: true, material: "Cotton loopback, 380 gsm", description: "Every panel moved a few centimetres from where it should be." }),
  make({ slug: "split-shell", fit: "women", fabric: "nylon", name: "Split Shell Jacket", category: "outerwear", price: 248, color: C.black, sizes: APPAREL, isNew: true, material: "Three-layer matte nylon", description: "A rain shell cut in two and put back slightly wrong." }),
  make({ slug: "storm-parka", fit: "women", fabric: "nylon", name: "Long Storm Parka", category: "outerwear", price: 320, color: C.black, sizes: APPAREL, soldOut: ["XS", "S"], isNew: true, material: "Coated nylon, quilted lining", description: "Long enough to wait for the last train in the rain." }),
  make({ slug: "utility-vest", fit: "men", fabric: "nylon", name: "Utility Vest", category: "outerwear", price: 156, color: C.graphite, sizes: APPAREL, isNew: true, material: "Ripstop nylon", description: "A bag that agreed to be a vest." }),
  make({ slug: "liner-jacket", fit: "women", fabric: "nylon", name: "Quilted Liner", category: "outerwear", price: 174, color: C.graphite, sizes: APPAREL, isNew: true, material: "Crinkled nylon, recycled fill", description: "A lining that got tired of being inside." }),
  make({ slug: "harness-cargo", fit: "men", fabric: "nylon", name: "Harness Cargo", category: "bottoms", price: 168, color: C.black, sizes: WAIST, isNew: true, material: "Ripstop and stretch nylon", description: "Straps that hold something, pockets that hold the rest." }),
  make({ slug: "curve-track", fit: "women", fabric: "nylon", name: "Curved Track Pant", category: "bottoms", price: 112, color: C.graphite, sizes: WAIST, isNew: true, material: "Stretch nylon", description: "Straight legs were never the only option." }),
  make({ slug: "apron-trouser", fit: "men", fabric: "cotton", name: "Apron Trouser", category: "bottoms", price: 146, color: C.black, sizes: WAIST, material: "Crisp technical twill", description: "Half trouser, half coat, depending on the wind." }),
  make({ slug: "tech-short", fit: "men", fabric: "nylon", name: "Vent Short", category: "bottoms", price: 84, oldPrice: 104, color: C.grey, sizes: WAIST, material: "Ripstop nylon", description: "Shorts that stopped below the knee." }),
  make({ slug: "thermal-top", fit: "women", fabric: "cotton", name: "Thermal Seam Top", category: "layers", price: 72, color: C.black, sizes: APPAREL, isNew: true, material: "Brushed stretch jersey", description: "An anatomy drawing you can wear." }),
  make({ slug: "ladder-knit", fit: "women", fabric: "knit", name: "Ladder Knit", category: "layers", price: 138, color: C.graphite, sizes: APPAREL, material: "Wool and cotton blend", description: "Dropped stitches all over, held together by stubbornness." }),
  make({ slug: "block-sling", fit: "women", fabric: "nylon", name: "Block Sling", category: "accessories", price: 86, color: C.black, sizes: ONE, isNew: true, material: "Coated nylon, metal buckle", description: "Sits where a seat belt would." }),
  make({ slug: "split-cap", fit: "men", fabric: "nylon", name: "Split Cap", category: "accessories", price: 42, color: C.black, sizes: ONE, customizable: true, material: "Ripstop nylon", description: "A brim that could not decide which way to look." }),
  make({ slug: "short-beanie", fit: "women", fabric: "knit", name: "Short Beanie", category: "accessories", price: 34, color: C.graphite, sizes: ONE, material: "Ribbed cotton", description: "Sits above the ears and refuses to move." }),
];

/** Default order of the shop: types are mixed on purpose */
export const FEATURED = ["split-shell", "thermal-top", "harness-cargo", "seam-hoodie", "shard-tee", "storm-parka", "curve-track", "block-sling", "utility-vest", "ladder-knit", "funnel-zip-hoodie", "apron-trouser", "mesh-layer-tee", "offset-sweat", "split-cap", "liner-jacket", "panel-longsleeve", "tech-short", "block-tee", "short-beanie"];

/** Best sellers, in order */
export const BEST = ["utility-vest", "ladder-knit", "apron-trouser", "mesh-layer-tee", "block-tee", "liner-jacket", "panel-longsleeve", "short-beanie", "tech-short"];

export const bySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug)!;

export const FITS: { key: Fit; name: string }[] = [
  { key: "women", name: "Women" },
  { key: "men", name: "Men" },
];

export const countFor = (fit: Fit, category?: string) => PRODUCTS.filter((p) => p.fit === fit && (!category || p.category === category)).length;

/** Only the types that fit has something in */
export const categoriesFor = (fit: Fit) => CATEGORIES.filter((c) => countFor(fit, c.slug) > 0);

export const formatPrice = (n: number) => `$${n.toLocaleString("en-US")}`;

/** pin: position of the marker on the photo, percent */
export type Look = { key: string; name: string; image: string; /** width / height of the photo */ ratio: number; alt: string; items: { slug: string; pin?: [number, number] }[] };

export const LOOKS: Look[] = [
  {
    key: "rain",
    name: "Built for rain",
    image: "/img/hero/look-1.jpg",
    ratio: 1562 / 1122,
    alt: "Crouching model in a black shell jacket with a silver sleeve print, strapped cargo trousers and a chest sling",
    items: [
      { slug: "split-shell", pin: [44, 33] },
      { slug: "harness-cargo", pin: [48, 76] },
      { slug: "block-sling", pin: [27, 58] },
    ],
  },
  {
    key: "inside-out",
    name: "Inside out",
    image: "/img/hero/look-2.jpg",
    ratio: 1562 / 1122,
    alt: "Model seated on a concrete block in a graphite hoodie with raw outer seams, piped track pants and a split-brim cap",
    items: [
      { slug: "seam-hoodie", pin: [23, 40] },
      { slug: "curve-track", pin: [12, 78] },
      { slug: "split-cap", pin: [36, 10] },
    ],
  },
  {
    key: "last-train",
    name: "Last train home",
    image: "/img/hero/look-3.jpg",
    ratio: 1562 / 1122,
    alt: "Model in a long black parka over a thermal top and apron trousers",
    items: [
      { slug: "storm-parka", pin: [15, 42] },
      { slug: "thermal-top", pin: [32, 33] },
      { slug: "apron-trouser", pin: [32, 76] },
    ],
  },
];
