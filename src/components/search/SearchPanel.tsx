"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { BEST, bySlug, formatPrice, type Product } from "@/data/products";
import { clearRecent, POPULAR, remember, SEARCH_OPEN, searchHelp, searchProducts, searchTypes, useRecent } from "@/lib/search";
import styles from "./SearchPanel.module.css";

/** Opens from the header or with "/". Answers while you type, Enter shows everything */
export function SearchPanel() {
  const ref = useRef<HTMLDialogElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const open = () => {
      setOn(true);
      if (!ref.current?.open) ref.current?.showModal();
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || t.closest("input, textarea, [contenteditable], dialog[open]")) return;
      e.preventDefault();
      open();
    };
    window.addEventListener(SEARCH_OPEN, open);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(SEARCH_OPEN, open);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog ref={ref} className={styles.panel} aria-label="Search" onClose={() => setOn(false)} onClick={(e) => e.target === ref.current && close()}>
      <Suspense>
        <CloseOnMove onMove={close} />
      </Suspense>
      {on && <Body onClose={close} />}
    </dialog>
  );
}

function CloseOnMove({ onMove }: { onMove: () => void }) {
  const path = usePathname();
  const q = useSearchParams().toString();
  useEffect(() => {
    onMove();
    // only when the address changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, q]);
  return null;
}

function Body({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const recent = useRecent();
  const v = q.trim();
  const found = v ? searchProducts(v) : [];
  const help = v ? searchHelp(v).slice(0, 3) : [];
  const types = v ? searchTypes(v) : [];
  const items: Product[] = v ? found.slice(0, 6) : BEST.slice(0, 6).map(bySlug);

  const go = (text: string) => {
    remember(text);
    onClose();
    router.push(`/search?q=${encodeURIComponent(text.trim())}`);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (v) go(v);
  };

  return (
    <div className={styles.inner} onClick={(e) => (e.target as Element).closest("a") && v && remember(v)}>
      <form role="search" onSubmit={submit} className={styles.top}>
        <Icon name="search" size={26} />
        <input autoFocus type="search" aria-label="Search" placeholder="Jacket, cargo, size guide" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" spellCheck={false} enterKeyHint="search" />
        {q && (
          <button type="button" className={styles.clear} onClick={() => setQ("")}>
            Clear
          </button>
        )}
        <button type="button" className={styles.close} aria-label="Close search" onClick={onClose}>
          <Icon name="close" />
        </button>
      </form>

      <div className={styles.body}>
        <div className={styles.words}>
          {!v && recent.length > 0 && (
            <section>
              <h2>
                Recent
                <button type="button" onClick={clearRecent}>
                  Clear
                </button>
              </h2>
              <ul role="list">
                {recent.map((x) => (
                  <li key={x}>
                    <button type="button" onClick={() => go(x)}>
                      {x}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!v && (
            <section>
              <h2>People look for</h2>
              <ul role="list" className={styles.chips}>
                {POPULAR.map((x) => (
                  <li key={x}>
                    <button type="button" onClick={() => setQ(x)}>
                      {x}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {types.length > 0 && (
            <section>
              <h2>Types</h2>
              <ul role="list">
                {types.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/shop/${c.slug}`}>{c.name}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {help.length > 0 && (
            <section>
              <h2>Help</h2>
              <ul role="list">
                {help.map((h) => (
                  <li key={h.title}>
                    <Link href={h.href} onClick={onClose}>
                      {h.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {v && !found.length && !help.length && !types.length && (
            <section>
              <h2>Nothing found</h2>
              <p>No “{v}” here. Try a shorter word, or one of these.</p>
              <ul role="list" className={styles.chips}>
                {POPULAR.slice(0, 4).map((x) => (
                  <li key={x}>
                    <button type="button" onClick={() => setQ(x)}>
                      {x}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className={styles.found}>
          <h2 aria-live="polite">
            {!v ? "Worn the most" : found.length ? `${found.length} ${found.length === 1 ? "piece" : "pieces"}` : "Worn the most"}
            {found.length > 6 && (
              <button type="button" onClick={() => go(v)}>
                Show all
              </button>
            )}
          </h2>
          <ul role="list">
            {(v && !found.length ? BEST.slice(0, 6).map(bySlug) : items).map((p) => (
              <li key={p.slug}>
                <Link href={`/product/${p.slug}`}>
                  <span className={styles.photo}>
                    <Image src={p.images[0]} alt="" fill sizes="(max-width: 720px) 80px, 220px" />
                  </span>
                  <span className={styles.name}>
                    {p.name}
                    <small>{p.color.name}</small>
                  </span>
                  <b className={p.oldPrice ? styles.sale : undefined}>{formatPrice(p.price)}</b>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
