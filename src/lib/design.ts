"use client";

import { blankOf, type BlankColor, type Side } from "@/data/blanks";
import type { CartLine } from "./cart";
import { createStore } from "./store";
import { tierOf } from "./tiers";

/* ── A design: what is on which side of which blank ── */

export type Layer = {
  id: string;
  kind: "image" | "text";
  /** image */
  src?: string;
  name?: string;
  /** height / width */
  ratio?: number;
  /** width of the original in pixels, none for vectors */
  px?: number;
  /** text */
  text?: string;
  font?: "head" | "body";
  color?: string;
  /** centre in percent of the print area, size in percent of its width, degrees */
  x: number;
  y: number;
  size: number;
  rot: number;
};

export type Method = "dtf" | "embroidery";

export type Design = { id: string; piece: string; color: BlankColor; method: Method; layers: Record<Side, Layer[]> };

export const METHODS: { key: Method; name: string; note: string }[] = [
  { key: "dtf", name: "DTF print", note: "Any colours, photos, fine lines" },
  { key: "embroidery", name: "Embroidery", note: "Thread, up to six flat colours" },
];

export const newId = () => Math.random().toString(36).slice(2, 9);

export const emptyDesign = (piece = "tee", color: BlankColor = "black"): Design => ({ id: newId(), piece, color, method: "dtf", layers: { front: [], back: [] } });

/** Sides that are printed on this blank */
export const printedSides = (d: Design) => (["front", "back"] as const).filter((s) => blankOf(d.piece).areas[s] && d.layers[s].length > 0);

/* ── Price ── */

export const SECOND_SIDE = 14;
export const EMBROIDERY = 10;

/** One piece before the discount: the blank with one printed side, plus extras */
export function basePrice(d: Design) {
  const sides = Math.max(1, printedSides(d).length);
  return blankOf(d.piece).price + (sides - 1) * SECOND_SIDE + (d.method === "embroidery" ? sides * EMBROIDERY : 0);
}

export const unitPrice = (d: Design, qty: number) => Math.round(basePrice(d) * (1 - tierOf(qty).off / 100));

/* ── Storage: prints in the bag, saved or ordered, and the unfinished one ── */

type StoredPrint = Design & { temporary?: true };

export const prints = createStore<Record<string, StoredPrint>>("ofform-prints", {});
export const saved = createStore<string[]>("ofform-designs", []);
export const draft = createStore<Design | null>("ofform-draft", null);

const PREFIX = "print-";
export const isPrint = (slug: string) => slug.startsWith(PREFIX);
export const printSlug = (id: string) => PREFIX + id;
export const designOf = (slug: string): Design | undefined => prints.get()[slug.slice(PREFIX.length)];

/** Keep older prints because another tab may have an order that refers to them. */
function used(all: Record<string, StoredPrint>) {
  try {
    const bag: CartLine[] = JSON.parse(localStorage.getItem("ofform-cart") ?? "[]");
    const printIds = bag.map((line) => line?.slug).filter((slug) => typeof slug === "string" && isPrint(slug)).map((slug) => slug.slice(PREFIX.length));
    const refs = new Set([...saved.latest(), ...printIds]);
    return Object.fromEntries(Object.entries(all).filter(([id, design]) => !design.temporary || refs.has(id)));
  } catch {
    return all;
  }
}

/** A bought or saved design is frozen: editing it later makes a new one */
export function keepDesign(d: Design): Design {
  const all = prints.latest();
  const old = all[d.id];
  const same = old && JSON.stringify({ ...old, temporary: undefined }) === JSON.stringify({ ...d, temporary: undefined });
  const copy: StoredPrint = same ? old : { ...d, id: old ? newId() : d.id, temporary: true };
  // after the "saved" message, which this one corrects
  if (!prints.set({ ...used(all), [copy.id]: copy })) window.setTimeout(() => window.dispatchEvent(new CustomEvent("ofform:added", { detail: { title: "The browser is full", detail: "Free up browser storage to keep this design after closing the page" } })));
  return copy;
}

/** Orders are tab-local, so retain their print previews in the shared print store. */
export function keepOrderPrints(lines: { slug: string }[]) {
  const all = prints.latest();
  const kept = { ...all };
  let changed = false;
  for (const { slug } of lines) {
    if (!isPrint(slug)) continue;
    const id = slug.slice(PREFIX.length);
    const design = kept[id];
    if (!design?.temporary) continue;
    kept[id] = { ...design, temporary: undefined };
    changed = true;
  }
  if (changed) prints.set(kept);
}

export function saveDesign(d: Design) {
  const kept = keepDesign(d);
  const ids = saved.latest();
  if (!ids.includes(kept.id)) saved.set([kept.id, ...ids]);
  return kept;
}

export const forgetDesign = (id: string) => saved.set(saved.latest().filter((x) => x !== id));

/* ── Files ── */

const MAX_FILE = 10 * 1024 * 1024;
const MAX_SIDE = 900;
export const ACCEPT = "image/png,image/jpeg,image/webp,image/svg+xml";

/** Reads a picture in the browser and shrinks it, so it fits in the storage. Throws a readable message */
export async function fileToImage(file: File): Promise<{ src: string; name: string; ratio: number; px?: number }> {
  if (!ACCEPT.split(",").includes(file.type)) throw new Error("Use a PNG, JPG, WebP or SVG file.");
  if (file.size > MAX_FILE) throw new Error("That file is over 10 MB.");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error("This file does not open as a picture.");
    });
    const vector = file.type === "image/svg+xml";
    const w = img.naturalWidth || MAX_SIDE;
    const h = img.naturalHeight || MAX_SIDE;
    const k = vector ? MAX_SIDE / Math.max(w, h) : Math.min(1, MAX_SIDE / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * k));
    canvas.height = Math.max(1, Math.round(h * k));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { src: canvas.toDataURL("image/webp", 0.88), name: file.name, ratio: h / w, px: vector ? undefined : w };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Fits a picture into the area: 86% of its width or of its height, whichever comes first */
export function imageLayer(img: { src: string; name: string; ratio: number; px?: number }, area: { w: number; h: number }): Layer {
  const areaRatio = area.h / area.w;
  return { id: newId(), kind: "image", src: img.src, name: img.name, ratio: img.ratio, px: img.px, x: 50, y: 50, size: Math.round(Math.min(86, (86 * areaRatio) / img.ratio)), rot: 0 };
}

export function textLayer(text: string, color: string): Layer {
  const longest = Math.max(1, ...text.split("\n").map((l) => l.length));
  return { id: newId(), kind: "text", text, font: "head", color, x: 50, y: 50, size: Math.round(Math.min(34, 110 / longest)), rot: 0 };
}
