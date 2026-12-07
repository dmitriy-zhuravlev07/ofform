"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/data/products";
import { Icon } from "./Icon";
import { ProductCard } from "./ProductCard";
import styles from "./ProductRail.module.css";

export function ProductRail({ id, title, items }: { id: string; title: string; items: Product[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current!;
    const check = () => setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    check();
    el.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", check);
      ro.disconnect();
    };
  }, []);

  // mouse drag; touch scrolls by itself
  useEffect(() => {
    const el = rail.current!;
    let from: { x: number; left: number } | null = null;
    let moved = false;

    const onDown = (e: PointerEvent) => {
      moved = false;
      if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as Element).closest("button")) return;
      from = { x: e.clientX, left: el.scrollLeft };
    };
    const onMove = (e: PointerEvent) => {
      if (!from) return;
      const dx = e.clientX - from.x;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true;
      el.dataset.drag = "";
      el.scrollLeft = from.left - dx;
    };
    const onUp = () => {
      if (!from) return;
      from = null;
      if (!moved) return;
      // settle on the nearest card
      const card = el.children[0] as HTMLElement;
      const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap);
      const max = el.scrollWidth - el.clientWidth;
      const to = el.scrollLeft > max - step / 2 ? max : Math.round(el.scrollLeft / step) * step;
      el.scrollTo({ left: to, behavior: "smooth" });
      window.setTimeout(() => delete el.dataset.drag, 350);
    };
    // a drag must not open the card under the pointer
    const onClick = (e: MouseEvent) => {
      if (!moved) return;
      moved = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const onDrag = (e: DragEvent) => e.preventDefault();

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    el.addEventListener("dragstart", onDrag);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
      el.removeEventListener("dragstart", onDrag);
    };
  }, []);

  const move = (dir: number) => {
    const el = rail.current!;
    const card = el.children[0] as HTMLElement;
    const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step * Math.max(1, Math.floor(el.clientWidth / step) - 1), behavior: still ? "auto" : "smooth" });
  };

  return (
    <section className="section" aria-labelledby={id}>
      <div className="container section-head">
        <h2 id={id}>{title}</h2>
        <div className={styles.arrows}>
          <button type="button" aria-label={`${title}: back`} disabled={ends.start} onClick={() => move(-1)}>
            <Icon name="prev" size={20} />
          </button>
          <button type="button" aria-label={`${title}: forward`} disabled={ends.end} onClick={() => move(1)}>
            <Icon name="arrow" size={20} />
          </button>
        </div>
      </div>
      <ul role="list" ref={rail} className={styles.rail}>
        {items.map((p) => (
          <li key={p.slug}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
