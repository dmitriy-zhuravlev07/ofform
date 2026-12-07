"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./SideScroll.module.css";

/**
 * Sticky column that always ends at the bottom of the window, wherever the page is scrolled.
 * A drawn scrollbar and a fade at the cut edge show that the list goes on.
 */
export function SideScroll({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const list = scroll.current!;
    const bar = thumb.current!;
    let frame = 0;

    const fit = () => {
      frame = 0;
      const top = Math.max(el.getBoundingClientRect().top, parseFloat(getComputedStyle(el).top) || 0);
      el.style.height = `${Math.max(240, window.innerHeight - top)}px`;
      const part = list.clientHeight / list.scrollHeight;
      bar.hidden = part >= 1;
      bar.style.height = `${part * 100}%`;
      bar.style.top = `${(list.scrollTop / list.scrollHeight) * 100}%`;
      setMore(list.scrollHeight - list.scrollTop - list.clientHeight > 12);
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(fit);
    };

    // the drawn thumb can be dragged like a real one
    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      bar.setPointerCapture(e.pointerId);
      const y = e.clientY;
      const from = list.scrollTop;
      const onMove = (m: PointerEvent) => list.scrollTo(0, from + ((m.clientY - y) * list.scrollHeight) / list.clientHeight);
      bar.addEventListener("pointermove", onMove);
      bar.addEventListener("pointerup", () => bar.removeEventListener("pointermove", onMove), { once: true });
    };

    fit();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    list.addEventListener("scroll", ask, { passive: true });
    bar.addEventListener("pointerdown", onDown);
    const ro = new ResizeObserver(ask);
    if (list.firstElementChild) ro.observe(list.firstElementChild);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      list.removeEventListener("scroll", ask);
      bar.removeEventListener("pointerdown", onDown);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={root} className={styles.root} data-more={more || undefined}>
      <div ref={scroll} className={styles.scroll}>
        {children}
      </div>
      <span className={styles.track} aria-hidden="true">
        <span ref={thumb} className={styles.thumb} />
      </span>
    </div>
  );
}
