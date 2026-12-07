"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import styles from "./SideNav.module.css";

/**
 * Contents of a long page. The reading line travels from the top of the window to its bottom as the page goes by,
 * so short sections at the end get their turn one by one. The mark slides from row to row.
 */
export function SideNav({ label, items }: { label: string; items: { id: string; title: string }[] }) {
  const [on, setOn] = useState(items[0].id);
  const nav = useRef<HTMLElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  // a chosen section stays marked until the visitor scrolls by hand
  const held = useRef<string | null>(null);

  useEffect(() => {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (items.some((i) => i.id === hash)) held.current = hash;

    const read = () => {
      if (held.current) return setOn(held.current);
      const header = 68;
      const frame = nav.current!.parentElement!.getBoundingClientRect();
      const way = frame.height - (window.innerHeight - header);
      const part = way > 0 ? Math.min(1, Math.max(0, (header - frame.top) / way)) : 0;
      const line = header + 48 + part * (window.innerHeight - header - 48);
      const passed = items.filter((i) => (document.getElementById(i.id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setOn(passed.at(-1)?.id ?? items[0].id);
    };
    const release = () => {
      held.current = null;
    };
    const onHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (items.some((i) => i.id === id)) {
        held.current = id;
        setOn(id);
      }
    };

    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    window.addEventListener("pointerdown", release);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
      window.removeEventListener("pointerdown", release);
    };
  }, [items]);

  useLayoutEffect(() => {
    const el = nav.current!;
    const place = () => {
      const tab = el.querySelector<HTMLElement>("[aria-current]")!;
      Object.assign(mark.current!.style, { left: `${tab.offsetLeft}px`, top: `${tab.offsetTop}px`, width: `${tab.offsetWidth}px`, height: `${tab.offsetHeight}px` });
      return tab;
    };
    const tab = place();
    el.scrollTo({ left: tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [on]);

  const go = (e: MouseEvent, id: string) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    held.current = id;
    setOn(id);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: still ? "instant" : "smooth" });
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <nav ref={nav} aria-label={label} className={styles.side}>
      <span ref={mark} className={styles.mark} aria-hidden="true" />
      <ul role="list">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={on === i.id ? "true" : undefined} onClick={(e) => go(e, i.id)}>
              {i.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
