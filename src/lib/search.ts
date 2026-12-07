"use client";

import { DETAILS } from "@/data/details";
import { TOPICS } from "@/data/help";
import { CATEGORIES, PRODUCTS, type Product } from "@/data/products";
import { createStore } from "./store";

/*
 * Every word of the query has to match something. A name weighs more than a type, a type more than a description.
 * One slip of the finger is forgiven in words of four letters and more, two in long ones.
 */

const SYNONYMS: Record<string, string> = {
  outerwear: "jacket jackets coat coats shell windbreaker parka vest",
  tees: "tee tees tshirt t-shirt shirt shirts top tops longsleeve",
  hoodies: "hoodie hoodies sweatshirt sweatshirts sweater sweat fleece jumper",
  bottoms: "pants pant trousers trouser cargo cargos shorts joggers track jeans",
  layers: "base thermal knit knitwear sweater jumper layer layers",
  accessories: "bag bags sling hat hats cap beanie accessory",
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'`]/g, "")
    .replace(/[^a-z0-9а-яёіїєґ]+/g, " ")
    .trim();

const words = (s: string) => norm(s).split(" ").filter(Boolean);

/** Edit distance, stops counting past the limit */
function near(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...next) > limit) return false;
    row = next;
  }
  return row[b.length] <= limit;
}

type Field = { words: string[]; weight: number };

const entry = (p: Product): Field[] => [
  { words: words(p.name), weight: 12 },
  { words: words(`${CATEGORIES.find((c) => c.slug === p.category)!.name} ${SYNONYMS[p.category]}`), weight: 6 },
  { words: words(`${p.color.name} ${p.fit} ${p.fit}s ${p.fit}swear`), weight: 5 },
  { words: words(`${p.isNew ? "new latest" : ""} ${p.oldPrice ? "sale discount" : ""} ${p.customizable ? "print printable custom blank" : ""}`), weight: 5 },
  { words: p.sizes.filter((s) => !p.soldOut.includes(s)).map((s) => s.toLowerCase()), weight: 3 },
  { words: words(`${p.material} ${p.fabric}`), weight: 3 },
  { words: words(`${p.description} ${DETAILS[p.slug].points.join(" ")}`), weight: 2 },
];

const INDEX = PRODUCTS.map((p) => ({ item: p, fields: entry(p) }));
const HELP = TOPICS.flatMap((t) => [
  { item: { title: t.title, text: t.lead, href: `/help#${t.id}` }, fields: [{ words: words(t.title), weight: 12 }, { words: words(t.words), weight: 8 }, { words: words(t.lead), weight: 2 }] },
  ...t.faq.map((f) => ({ item: { title: f.q, text: f.a, href: `/help#${t.id}` }, fields: [{ words: words(f.q), weight: 8 }, { words: words(f.a), weight: 2 }] })),
]);

const VOCABULARY = new Set([...INDEX, ...HELP].flatMap((e) => e.fields.flatMap((f) => f.words)));
const isKnown = (q: string) => VOCABULARY.has(q) || [...VOCABULARY].some((w) => w.startsWith(q));

/** Too common to tell anything apart */
const SKIP = new Set(["a", "an", "the", "for", "with", "and", "of", "in", "on", "to", "my", "i", "is", "do", "how", "what", "where"]);

function score(fields: Field[], query: string[], exactShort: boolean) {
  let total = 0;
  for (const q of query) {
    const loose = q.length >= 4 && !isKnown(q);
    let best = 0;
    for (const f of fields) {
      for (const w of f.words) {
        let s = 0;
        if (w === q) s = f.weight;
        else if (q.length >= 2 && w.startsWith(q)) s = f.weight * 0.8;
        else if (q.length >= 4 && w.includes(q)) s = f.weight * 0.5;
        else if (loose && w.length >= 4 && near(q, w, q.length >= 7 ? 2 : 1)) s = f.weight * 0.4;
        if (s > best) best = s;
      }
    }
    if (!best && !(exactShort && q.length === 1)) return 0;
    total += best;
  }
  return total;
}

function run<T>(index: { item: T; fields: Field[] }[], raw: string): T[] {
  const all = words(raw);
  const query = all.filter((w) => !SKIP.has(w));
  if (!query.length) return [];
  return index
    .map((e) => ({ item: e.item, s: score(e.fields, query, query.length > 1) }))
    .filter((e) => e.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((e) => e.item);
}

export const searchProducts = (q: string) => run(INDEX, q);
export const searchHelp = (q: string) => run(HELP, q);

/** Types whose name or synonym starts like the query */
export function searchTypes(raw: string) {
  const q = words(raw).pop();
  if (!q || q.length < 2) return [];
  return CATEGORIES.filter((c) => words(`${c.name} ${SYNONYMS[c.slug]}`).some((w) => w.startsWith(q)));
}

export const POPULAR = ["Cargo", "Black jacket", "Hoodie", "Reflective", "Sale", "Bag"];

/* ── Recent ── */

const recent = createStore<string[]>("ofform-searches", []);
export const useRecent = recent.use;
export const clearRecent = () => recent.set([]);
export function remember(q: string) {
  const v = q.trim();
  if (v.length > 1) recent.set([v, ...recent.get().filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 5));
}

export const SEARCH_OPEN = "ofform:search";
export const openSearch = () => window.dispatchEvent(new Event(SEARCH_OPEN));
