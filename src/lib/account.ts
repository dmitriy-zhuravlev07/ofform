"use client";

import { bySlug, PRODUCTS } from "@/data/products";
import { keepOrderPrints } from "./design";
import { createStore } from "./store";

/*
 * The account is a stub: any email and any password of eight characters work.
 * It lives in sessionStorage and goes away with the tab, the password is checked for length and never kept.
 */

export type Address = { id: string; first: string; last: string; line1: string; line2: string; city: string; region: string; zip: string; country: string; phone: string };

export type Account = { email: string; first: string; last: string; phone: string; news: boolean; addresses: Address[]; main: string | null };

export type Status = "placed" | "packed" | "shipped" | "delivered" | "cancelled";

export type OrderLine = { slug: string; size: string; qty: number; name: string; color: string; price: number };

export type Order = {
  id: string;
  /** ms */
  date: number;
  status: Status;
  email: string;
  lines: OrderLine[];
  sum: number;
  discount: number;
  code?: string;
  shipping: number;
  total: number;
  delivery: string;
  payment: string;
  address: Address;
};

const accounts = createStore<Record<string, Account>>("ofform-accounts", {}, "session");
const session = createStore<string | null>("ofform-session", null, "session");
const orders = createStore<Order[]>("ofform-orders", [], "session");

/** What was typed at the checkout: survives a declined payment, a sign-in and a reload */
export const checkoutDraft = createStore<{ email: string; address: Omit<Address, "id"> | null; express: boolean; pay: string }>("ofform-checkout", { email: "", address: null, express: false, pay: "card" }, "session");

const key = (email: string) => email.trim().toLowerCase();
const uid = () => Math.random().toString(36).slice(2, 9);

/* ── Session ── */

export function useAccount(): Account | null {
  const email = session.use();
  const all = accounts.use();
  return email ? (all[email] ?? null) : null;
}

const DAY = 86_400_000;

/** Two past orders and an address, so the first visit to the account is not a row of empty pages */
function seed(a: Account): Account {
  const address: Address = { id: uid(), first: a.first, last: a.last || "Demo", line1: "18 Cutler Street", line2: "Floor 2", city: "Portland", region: "OR", zip: "97209", country: "US", phone: "+1 555 010 2030" };
  const line = (slug: string, size: string, qty = 1): OrderLine => {
    const p = bySlug(slug);
    return { slug, size, qty, name: p.name, color: p.color.name, price: p.price };
  };
  const make = (days: number, status: Status, lines: OrderLine[], delivery: string): Order => {
    const sum = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const shipping = sum >= 200 ? 0 : 14;
    return { id: newOrderId(), date: Date.now() - days * DAY, status, email: key(a.email), lines, sum, discount: 0, shipping, total: sum + shipping, delivery, payment: "Card ending 4242", address };
  };
  orders.set([
    make(3, "shipped", [line("harness-cargo", "32"), line("split-cap", "One size")], "Standard"),
    make(41, "delivered", [line("seam-hoodie", "M"), line("block-tee", "M", 2)], "Standard"),
    ...orders.get(),
  ]);
  return { ...a, addresses: [address], main: address.id };
}

const enter = (a: Account) => {
  accounts.set({ ...accounts.get(), [key(a.email)]: a });
  session.set(key(a.email));
};

/** Unknown emails get an account on the spot, that is what makes it a demo */
export function signIn(email: string) {
  const known = accounts.get()[key(email)];
  if (known) return session.set(key(email));
  const name = key(email).split("@")[0].split(/[._\-+\d]/)[0] || "Guest";
  enter(seed({ email: key(email), first: name[0].toUpperCase() + name.slice(1), last: "", phone: "", news: false, addresses: [], main: null }));
}

export function register(d: { first: string; last: string; email: string; news: boolean; address?: Address }) {
  const known = accounts.get()[key(d.email)];
  const base = { email: key(d.email), first: d.first.trim(), last: d.last.trim(), news: d.news };
  const fresh = () => {
    const a = seed({ ...base, phone: d.address?.phone ?? "", addresses: [], main: null });
    if (!d.address) return a;
    const address = { ...d.address, id: uid() };
    return { ...a, addresses: [address], main: address.id };
  };
  enter(known ? { ...known, ...base } : fresh());
  openWelcome();
}

export const emailTaken = (email: string) => !!accounts.get()[key(email)];

export const signOut = () => session.set(null);

export function updateAccount(patch: Partial<Account>) {
  const email = session.get();
  const a = email ? accounts.get()[email] : null;
  if (a) accounts.set({ ...accounts.get(), [a.email]: { ...a, ...patch, email: a.email } });
}

/** Forgets everything the site has kept in this browser */
export function resetDemo() {
  for (const box of [localStorage, sessionStorage])
    Object.keys(box)
      .filter((k) => k.startsWith("ofform-"))
      .forEach((k) => box.removeItem(k));
  window.location.reload();
}

/* ── Addresses ── */

export function saveAddress(d: Omit<Address, "id"> & { id?: string }, main = false) {
  const email = session.get();
  const a = email ? accounts.get()[email] : null;
  if (!a) return;
  const address: Address = { ...d, id: d.id || uid() };
  const list = a.addresses.some((x) => x.id === address.id) ? a.addresses.map((x) => (x.id === address.id ? address : x)) : [...a.addresses, address];
  updateAccount({ addresses: list, main: main || !a.main ? address.id : a.main });
}

export function removeAddress(a: Account, id: string) {
  const addresses = a.addresses.filter((x) => x.id !== id);
  updateAccount({ addresses, main: a.main === id ? (addresses[0]?.id ?? null) : a.main });
}

/* ── Orders ── */

export const newOrderId = () => `OF-${String(Math.floor(10000 + Math.random() * 89999))}`;

export function placeOrder(o: Omit<Order, "id" | "date" | "status">) {
  const order: Order = { ...o, email: key(o.email), id: newOrderId(), date: Date.now(), status: "placed" };
  keepOrderPrints(order.lines);
  orders.set([order, ...orders.get()]);
  return order;
}

/** Orders made as a guest show up too, as soon as the email is the same */
export const useOrders = (email: string | undefined) => {
  const all = orders.use();
  return email ? all.filter((o) => o.email === email).sort((a, b) => b.date - a.date) : [];
};

export const useOrder = (id: string | null) => orders.use().find((o) => o.id === id);

export const cancelOrder = (id: string) => orders.set(orders.get().map((o) => (o.id === id ? { ...o, status: "cancelled" } : o)));

export const STEPS: { key: Status; label: string }[] = [
  { key: "placed", label: "Placed" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "On the way" },
  { key: "delivered", label: "Delivered" },
];

export const statusLabel = (s: Status) => (s === "cancelled" ? "Cancelled" : STEPS.find((x) => x.key === s)!.label);

const DAYS: Record<string, [number, number]> = { Standard: [3, 8], Express: [2, 3] };

/** "Dec 4 to Dec 11": working days from the day of the order */
export function arrival(o: Pick<Order, "date" | "delivery">) {
  const add = (n: number) => {
    const d = new Date(o.date);
    while (n > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() % 6) n--;
    }
    return d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
  };
  const [a, b] = DAYS[o.delivery] ?? DAYS.Standard;
  return `${add(a)} to ${add(b)}`;
}

export const formatDate = (ms: number) => new Date(ms).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });

export const stillSold = (slug: string) => PRODUCTS.some((p) => p.slug === slug);

/* ── Popups ── */

export const AUTH_OPEN = "ofform:auth";
export const WELCOME_OPEN = "ofform:welcome";
export type AuthMode = "in" | "new";
export const openAuth = (mode: AuthMode = "in") => window.dispatchEvent(new CustomEvent<AuthMode>(AUTH_OPEN, { detail: mode }));
const openWelcome = () => window.dispatchEvent(new Event(WELCOME_OPEN));

// earlier versions kept the account for good
if (typeof window !== "undefined") ["ofform-accounts", "ofform-session", "ofform-orders"].forEach((k) => localStorage.removeItem(k));
