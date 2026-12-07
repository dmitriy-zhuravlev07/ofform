"use client";

import { useSyncExternalStore } from "react";
import { blankOf, colorOf } from "@/data/blanks";
import { bySlug, formatPrice, PRODUCTS } from "@/data/products";
import { designOf, isPrint, prints, saveDesign, unitPrice } from "./design";
import { createStore } from "./store";

export type CartLine = { slug: string; size: string; qty: number };

const MAX_QTY = 9;
const MAX_PRINTS = 200;
export const maxQty = (slug: string) => (isPrint(slug) ? MAX_PRINTS : MAX_QTY);
export const FREE_FROM = 200;
export const SHIPPING = 14;

const cart = createStore<CartLine[]>("ofform-cart", []);
const promo = createStore<string | null>("ofform-promo", null);
const wishlist = createStore<string[]>("ofform-wishlist", []);
const sizes = createStore<{ top?: string; waist?: string }>("ofform-sizes", {});
const seen = createStore<string[]>("ofform-seen", []);

/* ── Messages ── */

export const CART_ADDED = "ofform:added";
export const CART_OPEN = "ofform:bag";
export type Notice = { title: string; detail: string; action?: { label: string; run: () => void } };

export const notify = (detail: Notice) => window.dispatchEvent(new CustomEvent<Notice>(CART_ADDED, { detail }));
export const QUICK_OPEN = "ofform:quick";
export type QuickRequest = { slug: string; size?: string };
export const openQuick = (detail: QuickRequest) => window.dispatchEvent(new CustomEvent<QuickRequest>(QUICK_OPEN, { detail }));
export const openBag = () => window.dispatchEvent(new Event(CART_OPEN));

/* ── Bag ── */

const same = (a: { slug: string; size: string }, b: { slug: string; size: string }) => a.slug === b.slug && a.size === b.size;
const clamp = (n: number, slug: string) => Math.max(1, Math.min(maxQty(slug), n));
const pieceCount = (lines: CartLine[]) => lines.reduce((n, line) => n + line.qty, 0);

const merge = (lines: CartLine[], line: CartLine) => {
  const i = lines.findIndex((x) => same(x, line));
  return i < 0 ? [...lines, { ...line, qty: clamp(line.qty, line.slug) }] : lines.map((x, k) => (k === i ? { ...x, qty: clamp(x.qty + line.qty, line.slug) } : x));
};

export function addToCart(lines: { slug: string; size: string; qty?: number }[], message: Omit<Notice, "action">) {
  if (!lines.length) return;
  const before = cart.latest();
  const requested = lines.map((line) => ({ ...line, qty: line.qty ?? 1 }));
  const next = requested.reduce(merge, before);
  const added = pieceCount(next) - pieceCount(before);
  const wanted = pieceCount(requested);
  const action = { label: "View bag", run: openBag };

  if (added === 0) {
    notify({ title: "Quantity limit reached", detail: "The selected items are already at their limit in the bag.", action });
    return;
  }
  cart.set(next);
  if (added < wanted) {
    notify({ title: "Partly added to bag", detail: `${added} of ${wanted} pieces added. The bag reached its quantity limit for some items.`, action });
    return;
  }
  notify({ ...message, action });
}

/** Puts a removed line back */
export const addBack = (line: CartLine) => cart.set(merge(cart.get(), line));

export const setQty = (line: CartLine, qty: number) => cart.set(cart.get().map((l) => (same(l, line) ? { ...l, qty: clamp(qty, line.slug) } : l)));

/** Two sizes of one piece may become the same line */
export function setSize(line: CartLine, size: string) {
  const list = cart.get();
  const at = list.findIndex((l) => same(l, line));
  const twin = list.find((l) => l.slug === line.slug && l.size === size);
  if (at < 0 || line.size === size) return;
  cart.set(twin ? list.filter((l) => !same(l, line)).map((l) => (l === twin ? { ...l, qty: clamp(l.qty + line.qty, line.slug) } : l)) : list.map((l, i) => (i === at ? { ...l, size } : l)));
}

export function removeLine(line: CartLine, quiet = false) {
  const before = cart.get();
  cart.set(before.filter((l) => !same(l, line)));
  if (quiet) return;
  notify({
    title: "Removed from bag",
    detail: `${nameOf(line.slug)}, ${line.size}`,
    action: { label: "Undo", run: () => addBack(line) },
  });
}

export function saveForLater(line: CartLine) {
  removeLine(line, true);
  const print = isPrint(line.slug) && designOf(line.slug);
  if (print) saveDesign(print);
  else if (!wishlist.get().includes(line.slug)) wishlist.set([...wishlist.get(), line.slug]);
  notify({
    title: print ? "Kept in your designs" : "Moved to wishlist",
    detail: nameOf(line.slug),
    action: { label: "Undo", run: () => addBack(line) },
  });
}

export const clearCart = () => {
  cart.set([]);
  promo.set(null);
};

/* ── Promo codes ── */

type Promo = { code: string; label: string; percent: number; from: number };

const PROMOS: Promo[] = [
  { code: "OUTSIDE10", label: "10% off everything", percent: 10, from: 0 },
  { code: "FULLKIT", label: "15% off from $400", percent: 15, from: 400 },
];

/** Returns what went wrong, or null */
export function applyPromo(raw: string): string | null {
  const code = raw.trim().toUpperCase();
  if (!code) return "Enter a code first.";
  const p = PROMOS.find((x) => x.code === code);
  if (!p) return "We do not know this code.";
  const sum = subtotal(cart.get());
  if (sum < p.from) return `This code works from ${formatPrice(p.from)}. You are ${formatPrice(p.from - sum)} away.`;
  promo.set(code);
  return null;
}

export const removePromo = () => promo.set(null);

/* ── Totals ── */

/** Lines saved long ago may point to something that is gone */
const known = (lines: CartLine[]) => lines.filter((l) => l?.slug && l.qty > 0 && (isPrint(l.slug) ? !!designOf(l.slug) : PRODUCTS.some((p) => p.slug === l.slug)));

/** One design in several sizes counts together towards the volume price */
const unit = (line: CartLine, lines: CartLine[]) => {
  const d = isPrint(line.slug) && designOf(line.slug);
  return d ? unitPrice(d, lines.reduce((n, l) => n + (l.slug === line.slug ? l.qty : 0), 0)) : bySlug(line.slug).price;
};

const subtotal = (lines: CartLine[]) => known(lines).reduce((s, l, _, all) => s + unit(l, all) * l.qty, 0);

/** Everything a line of the bag shows, for a product and for a print alike */
export function lineInfo(line: CartLine, lines: CartLine[]) {
  const price = unit(line, lines);
  const design = isPrint(line.slug) ? designOf(line.slug) : undefined;
  if (design) {
    const b = blankOf(design.piece);
    return { name: `Printed ${b.name.toLowerCase()}`, color: colorOf(design.color).name, href: `/custom?design=${design.id}`, sizes: b.sizes, soldOut: [] as string[], price, design, photo: "" };
  }
  const p = bySlug(line.slug);
  return { name: p.name, color: p.color.name, href: `/product/${p.slug}`, sizes: p.sizes, soldOut: p.soldOut, price, design: undefined, photo: p.images[0] };
}

export const nameOf = (slug: string) => {
  const d = isPrint(slug) ? designOf(slug) : undefined;
  return d ? `Printed ${blankOf(d.piece).name.toLowerCase()}` : (PRODUCTS.find((p) => p.slug === slug)?.name ?? "Piece");
};

export function totals(lines: CartLine[], code: string | null) {
  const sum = subtotal(lines);
  const p = PROMOS.find((x) => x.code === code && sum >= x.from);
  const discount = p ? Math.round((sum * p.percent) / 100) : 0;
  const goods = sum - discount;
  const shipping = !goods || goods >= FREE_FROM ? 0 : SHIPPING;
  return { count: pieceCount(known(lines)), sum, promo: p, discount, shipping, toFree: Math.max(0, FREE_FROM - goods), total: goods + shipping };
}

export function checkoutBagMatches(lines: CartLine[], code: string | undefined) {
  prints.latest();
  const current = known(cart.latest());
  return current.length === lines.length
    && current.every((line, i) => same(line, lines[i]) && line.qty === lines[i].qty)
    && totals(current, promo.latest()).promo?.code === code;
}

/** Prints live in their own store, so the bag listens to both */
const useLines = () => {
  prints.use();
  return cart.use();
};

export const useCart = () => known(useLines());
export const useCartCount = () => pieceCount(known(useLines()));
export const useTotals = () => totals(useLines(), promo.use());

/** False on the server and during the first paint, so a saved bag never flashes as empty */
export const useHydrated = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

/* ── Wishlist, sizes, recently seen ── */

export function toggleWish(slug: string) {
  const list = wishlist.get();
  wishlist.set(list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);
}

export const useWishlist = wishlist.use;

const isWaist = (size: string) => /^\d+$/.test(size);

export const rememberSize = (size: string, kind: "top" | "waist" = isWaist(size) ? "waist" : "top") => size !== "One size" && sizes.set({ ...sizes.get(), [kind]: size || undefined });

export const useSizes = sizes.use;

/** The size the visitor picked last time, if this piece has it */
export function useMySize(options: string[]) {
  const mine = sizes.use();
  const size = isWaist(options[0]) ? mine.waist : mine.top;
  return size && options.includes(size) ? size : null;
}

export const markSeen = (slug: string) => seen.set([slug, ...seen.get().filter((s) => s !== slug)].slice(0, 9));
export const useSeen = seen.use;
