"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/ui/ProductCard";
import { bySlug, FEATURED, FITS, type Fit } from "@/data/products";
import styles from "./NewIn.module.css";

export function NewIn() {
  const [fit, setFit] = useState<Fit | null>(null);
  const items = FEATURED.map(bySlug)
    .filter((p) => p.isNew && (!fit || p.fit === fit))
    .slice(0, 8);

  return (
    <section className={`section ${styles.section}`} aria-labelledby="new-title">
      <div className="container">
        <div className="section-head">
          <h2 id="new-title">Just landed</h2>
          <div className={styles.tools}>
            <div className={styles.fits} role="group" aria-label="Show">
              <button type="button" aria-pressed={!fit} onClick={() => setFit(null)}>
                All
              </button>
              {FITS.map((f) => (
                <button key={f.key} type="button" aria-pressed={fit === f.key} onClick={() => setFit(f.key)}>
                  {f.name}
                </button>
              ))}
            </div>
            <Button href={fit ? `/shop?for=${fit}&new=1` : "/shop?new=1"} variant="link">
              Shop all
            </Button>
          </div>
        </div>
        <ul role="list" className={styles.grid}>
          {items.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
