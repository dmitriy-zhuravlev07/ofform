export type BlankColor = "white" | "black" | "graphite" | "lime";
export type Side = "front" | "back";

/** Print area in percent of the square photo, cm is its real width */
export type Area = { x: number; y: number; w: number; h: number; cm: number };

export type Blank = { key: string; name: string; price: number; material: string; sizes: string[]; areas: { front: Area; back?: Area } };

const SIZES = ["XS", "S", "M", "L", "XL"];
const ONE = ["One size"];

export const BLANKS: Blank[] = [
  { key: "tee", name: "Tee", price: 38, material: "Cotton jersey, 240 gsm", sizes: SIZES, areas: { front: { x: 33, y: 21, w: 34, h: 44, cm: 32 }, back: { x: 33, y: 17, w: 34, h: 46, cm: 32 } } },
  { key: "hoodie", name: "Hoodie", price: 74, material: "Brushed cotton fleece, 420 gsm", sizes: SIZES, areas: { front: { x: 35, y: 28, w: 30, h: 29, cm: 30 }, back: { x: 34, y: 34, w: 32, h: 42, cm: 34 } } },
  { key: "sweat", name: "Sweatshirt", price: 62, material: "Cotton loopback, 380 gsm", sizes: SIZES, areas: { front: { x: 34, y: 23, w: 32, h: 42, cm: 32 }, back: { x: 34, y: 18, w: 32, h: 44, cm: 34 } } },
  { key: "tote", name: "Tote", price: 28, material: "Cotton canvas, 340 gsm", sizes: ONE, areas: { front: { x: 30, y: 52, w: 40, h: 38, cm: 28 } } },
  { key: "cap", name: "Cap", price: 34, material: "Cotton ripstop", sizes: ONE, areas: { front: { x: 33, y: 37, w: 34, h: 22, cm: 12 } } },
];

/** Ink that reads best on the fabric */
export const BLANK_COLORS: { key: BlankColor; name: string; hex: string; ink: string }[] = [
  { key: "black", name: "Black", hex: "#222224", ink: "#b8f400" },
  { key: "white", name: "White", hex: "#f3f3f1", ink: "#0a0a0a" },
  { key: "graphite", name: "Graphite", hex: "#545658", ink: "#ffffff" },
  { key: "lime", name: "Lime", hex: "#b8f400", ink: "#0a0a0a" },
];

export const blankImage = (key: string, color: BlankColor, side: Side = "front") => `/img/blanks/${key}-${side}-${color}.webp`;
export const blankOf = (key: string) => BLANKS.find((b) => b.key === key) ?? BLANKS[0];
export const colorOf = (key: string) => BLANK_COLORS.find((c) => c.key === key) ?? BLANK_COLORS[0];
