"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductRail } from "@/components/ui/ProductRail";
import { BEST, bySlug } from "@/data/products";
import { POPULAR, remember, searchHelp, searchProducts } from "@/lib/search";
import styles from "./SearchPage.module.css";

export function SearchPage() {
  const asked = useSearchParams().get("q") ?? "";
  // a new address (from the panel) starts the field over
  return <Results key={asked} asked={asked} />;
}

function Results({ asked }: { asked: string }) {
  const [q, setQ] = useState(asked);
  const [shown, setShown] = useState(asked);
  const items = searchProducts(shown);
  const help = searchHelp(shown).slice(0, 4);

  const search = (text: string) => {
    const v = text.trim();
    setQ(v);
    setShown(v);
    remember(v);
    // the native call keeps this component, the router would not
    window.history.replaceState(null, "", v ? `/search?q=${encodeURIComponent(v)}` : "/search");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    search(q);
  };

  return (
    <>
      <div className={`container ${styles.head}`}>
        <h1>{shown ? (items.length || help.length ? shown : "Nothing found") : "Search"}</h1>
        <form role="search" onSubmit={submit} className={styles.form}>
          <Icon name="search" size={20} />
          <input type="search" aria-label="Search" placeholder="Jacket, cargo, size guide" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" enterKeyHint="search" />
          <button type="submit">Search</button>
        </form>
      </div>

      {shown && items.length > 0 && (
        <div className="container">
          <h2 className="visually-hidden">Pieces</h2>
          <p className={styles.count} aria-live="polite">
            {items.length} {items.length === 1 ? "piece" : "pieces"}
          </p>
          <ul role="list" className={styles.grid}>
            {items.map((p, i) => (
              <li key={p.slug}>
                <ProductCard product={p} eager={i < 4} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {shown && help.length > 0 && (
        <section className={`container ${styles.help}`} aria-labelledby="s-help">
          <h2 id="s-help">From the help pages</h2>
          <ul role="list">
            {help.map((h) => (
              <li key={h.title}>
                <Link href={h.href}>
                  <strong>{h.title}</strong>
                  {h.text}
                  <Icon name="arrow" size={22} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(!shown || (!items.length && !help.length)) && (
        <>
          <div className={`container ${styles.empty}`}>
            {shown && <p>No “{shown}” here. Check the spelling, try a shorter word, or pick one of these.</p>}
            <ul role="list">
              {POPULAR.map((x) => (
                <li key={x}>
                  <button type="button" onClick={() => search(x)}>
                    {x}
                  </button>
                </li>
              ))}
            </ul>
            {shown && (
              <div className={styles.actions}>
                <Button href="/shop">Shop everything</Button>
                <Button href="/custom" variant="outline">
                  Print your own
                </Button>
              </div>
            )}
          </div>
          <ProductRail id="s-best" title="Worn the most" items={BEST.map(bySlug)} />
        </>
      )}
    </>
  );
}
