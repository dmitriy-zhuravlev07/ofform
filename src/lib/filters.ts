import { CATEGORIES, FEATURED, FITS, type Fabric, type Fit, type Product } from "@/data/products";

/*
 * The whole state of the shop lives in the address:
 * one type is a page (/shop/bottoms), everything else is a query.
 */
export type FlagKey = "new" | "sale" | "print";
export type SortKey = "featured" | "newest" | "low" | "high";

export type Filters = {
  fit: Fit | null;
  types: string[];
  sizes: string[];
  colors: string[];
  fabrics: Fabric[];
  min?: number;
  max?: number;
  flags: FlagKey[];
  sort: SortKey;
};

export const EMPTY: Filters = { fit: null, types: [], sizes: [], colors: [], fabrics: [], flags: [], sort: "featured" };

export const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "low", label: "Price, low first" },
  { key: "high", label: "Price, high first" },
];

export const FLAGS: { key: FlagKey; label: string; test: (p: Product) => boolean }[] = [
  { key: "new", label: "New in", test: (p) => !!p.isNew },
  { key: "sale", label: "On sale", test: (p) => !!p.oldPrice },
  { key: "print", label: "Has a blank to print", test: (p) => !!p.customizable },
];

export const FABRICS: { key: Fabric; label: string }[] = [
  { key: "cotton", label: "Cotton" },
  { key: "nylon", label: "Nylon" },
  { key: "knit", label: "Knit" },
  { key: "mesh", label: "Mesh" },
];

/* ── Address ── */

type Params = { get: (k: string) => string | null };

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);
const num = (v: string | null) => (v && /^\d+$/.test(v) ? Number(v) : undefined);
const isType = (t: string) => CATEGORIES.some((c) => c.slug === t);

export function parseFilters(path: string, q: Params): Filters {
  const own = path.split("/")[2];
  const types = [...new Set([...(own ? [own] : []), ...list(q.get("type"))])].filter(isType);
  const sort = q.get("sort");
  return {
    fit: FITS.find((f) => f.key === q.get("for"))?.key ?? null,
    types,
    sizes: list(q.get("size")),
    colors: list(q.get("color")),
    fabrics: list(q.get("fabric")).filter((f): f is Fabric => FABRICS.some((x) => x.key === f)),
    min: num(q.get("min")),
    max: num(q.get("max")),
    flags: FLAGS.filter((f) => q.get(f.key) === "1").map((f) => f.key),
    sort: SORTS.find((s) => s.key === sort)?.key ?? "featured",
  };
}

export function toUrl(f: Filters) {
  const q: string[] = [];
  if (f.fit) q.push(`for=${f.fit}`);
  if (f.types.length > 1) q.push(`type=${f.types.join(",")}`);
  if (f.sizes.length) q.push(`size=${f.sizes.join(",")}`);
  if (f.colors.length) q.push(`color=${f.colors.join(",")}`);
  if (f.fabrics.length) q.push(`fabric=${f.fabrics.join(",")}`);
  if (f.min !== undefined) q.push(`min=${f.min}`);
  if (f.max !== undefined) q.push(`max=${f.max}`);
  f.flags.forEach((k) => q.push(`${k}=1`));
  if (f.sort !== "featured") q.push(`sort=${f.sort}`);
  return `/shop${f.types.length === 1 ? `/${f.types[0]}` : ""}${q.length ? `?${q.join("&")}` : ""}`;
}

/* ── Matching ── */

type Group = "fit" | "types" | "sizes" | "colors" | "fabrics" | "price" | "flags";

const TESTS: Record<Group, (p: Product, f: Filters) => boolean> = {
  fit: (p, f) => !f.fit || p.fit === f.fit,
  types: (p, f) => !f.types.length || f.types.includes(p.category),
  // a size counts only while it is in stock
  sizes: (p, f) => !f.sizes.length || f.sizes.some((s) => p.sizes.includes(s) && !p.soldOut.includes(s)),
  colors: (p, f) => !f.colors.length || f.colors.includes(p.color.key),
  fabrics: (p, f) => !f.fabrics.length || f.fabrics.includes(p.fabric),
  price: (p, f) => p.price >= (f.min ?? 0) && p.price <= (f.max ?? Infinity),
  flags: (p, f) => f.flags.every((k) => FLAGS.find((x) => x.key === k)!.test(p)),
};

const GROUPS = Object.keys(TESTS) as Group[];

const match = (items: Product[], f: Filters, skip?: Group) => items.filter((p) => GROUPS.every((g) => g === skip || TESTS[g](p, f)));

export function apply(items: Product[], f: Filters) {
  const rank = (p: Product) => FEATURED.indexOf(p.slug);
  const by: Record<SortKey, (a: Product, b: Product) => number> = {
    featured: (a, b) => rank(a) - rank(b),
    newest: (a, b) => Number(!!b.isNew) - Number(!!a.isNew) || rank(a) - rank(b),
    low: (a, b) => a.price - b.price || rank(a) - rank(b),
    high: (a, b) => b.price - a.price || rank(a) - rank(b),
  };
  return match(items, f).sort(by[f.sort]);
}

/* ── Facets: every number is what you get after the click ── */

export type Option = { key: string; label: string; count: number; hex?: string };

export type Facets = {
  types: Option[];
  sizes: { label: string; options: Option[] }[];
  colors: Option[];
  fabrics: Option[];
  flags: Option[];
  price: { floor: number; ceil: number; step: number };
};

const STEP = 20;

export function facets(items: Product[], f: Filters): Facets {
  const count = (pool: Product[], test: (p: Product) => boolean) => pool.filter(test).length;

  const typePool = match(items, f, "types");
  const sizePool = match(items, f, "sizes");
  const colorPool = match(items, f, "colors");
  const fabricPool = match(items, f, "fabrics");
  const result = match(items, f);

  // sizes offered by the chosen types, whatever else is ticked
  const typed = match(items, { ...EMPTY, fit: f.fit, types: f.types });
  const seen = (keys: string[]) => keys.filter((k) => typed.some((p) => p.sizes.includes(k)) || f.sizes.includes(k));
  const sizeOption = (s: string): Option => ({ key: s, label: s, count: count(sizePool, (p) => p.sizes.includes(s) && !p.soldOut.includes(s)) });
  const letters = seen(["XS", "S", "M", "L", "XL"]);
  const waist = seen(["28", "30", "32", "34", "36"]);

  const prices = items.map((p) => p.price);
  const floor = Math.floor(Math.min(...prices) / STEP) * STEP;
  const ceil = Math.ceil(Math.max(...prices) / STEP) * STEP;
  const colors = [...new Map(items.map((p) => [p.color.key, p.color])).values()];

  return {
    types: CATEGORIES.map((c) => ({ key: c.slug, label: c.name, count: count(typePool, (p) => p.category === c.slug) })),
    sizes: [
      { label: "Clothing", options: letters.map(sizeOption) },
      { label: "Waist, inches", options: waist.map(sizeOption) },
    ].filter((g) => g.options.length),
    colors: colors.map((c) => ({ key: c.key, label: c.name, hex: c.hex, count: count(colorPool, (p) => p.color.key === c.key) })),
    fabrics: FABRICS.map((x) => ({ key: x.key, label: x.label, count: count(fabricPool, (p) => p.fabric === x.key) })),
    flags: FLAGS.map((x) => ({ key: x.key, label: x.label, count: count(result, x.test) })),
    price: { floor, ceil, step: STEP },
  };
}

/* ── Active filters as removable chips ── */

export type Chip = { key: string; label: string; without: Filters };

export const toggle = <T>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export function chips(f: Filters, items: Product[]): Chip[] {
  const out: Chip[] = [];
  if (f.fit) out.push({ key: "fit", label: FITS.find((x) => x.key === f.fit)!.name, without: { ...f, fit: null } });
  f.types.forEach((t) => out.push({ key: t, label: CATEGORIES.find((c) => c.slug === t)!.name, without: { ...f, types: toggle(f.types, t) } }));
  f.sizes.forEach((s) => out.push({ key: `s${s}`, label: `Size ${s}`, without: { ...f, sizes: toggle(f.sizes, s) } }));
  f.colors.forEach((c) => out.push({ key: c, label: items.find((p) => p.color.key === c)?.color.name ?? c, without: { ...f, colors: toggle(f.colors, c) } }));
  f.fabrics.forEach((x) => out.push({ key: x, label: FABRICS.find((y) => y.key === x)!.label, without: { ...f, fabrics: toggle(f.fabrics, x) } }));
  if (f.min !== undefined || f.max !== undefined) {
    const label = f.min === undefined ? `Up to $${f.max}` : f.max === undefined ? `From $${f.min}` : `$${f.min} to $${f.max}`;
    out.push({ key: "price", label, without: { ...f, min: undefined, max: undefined } });
  }
  f.flags.forEach((k) => out.push({ key: k, label: FLAGS.find((x) => x.key === k)!.label, without: { ...f, flags: toggle(f.flags, k) } }));
  return out;
}

export function heading(f: Filters) {
  const type = f.types.length === 1 ? CATEGORIES.find((c) => c.slug === f.types[0]) : undefined;
  if (type && f.fit) return `${f.fit === "women" ? "Women’s" : "Men’s"} ${type.name.toLowerCase()}`;
  if (type) return type.name;
  if (f.fit) return f.fit === "women" ? "Womenswear" : "Menswear";
  if (f.flags.length === 1 && f.flags[0] !== "print") return f.flags[0] === "new" ? "New in" : "Sale";
  return "Everything";
}
