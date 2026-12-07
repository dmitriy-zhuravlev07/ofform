"use client";

import { useState } from "react";
import { SizeChart } from "@/components/ui/SizeChart";
import { CHARTS } from "@/data/details";
import { CATEGORIES } from "@/data/products";
import styles from "./Help.module.css";

export function SizeTabs() {
  const types = CATEGORIES.filter((c) => CHARTS[c.slug]);
  const [on, setOn] = useState(types[0].slug);
  return (
    <div className={styles.sizes}>
      <div className={styles.tabs} role="group" aria-label="Type">
        {types.map((c) => (
          <button key={c.slug} type="button" aria-pressed={c.slug === on} onClick={() => setOn(c.slug)}>
            {c.name}
          </button>
        ))}
      </div>
      <div className={styles.chart}>
        <SizeChart chart={CHARTS[on]} />
      </div>
    </div>
  );
}
