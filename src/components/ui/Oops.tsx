"use client";

import { openSearch } from "@/lib/search";
import { Button } from "./Button";
import { LOGO } from "./logo-paths";
import styles from "./Oops.module.css";

const [O, F, CHIP] = LOGO.mark.ink.split(/(?<=Z)/);

/** 404 and errors: the mark that fell apart, and the ways out */
export function Oops({ title, text, onRetry }: { title: string; text: string; onRetry?: () => void }) {
  return (
    <section className={styles.oops}>
      <div className={styles.text}>
        <h1>{title}</h1>
        <p>{text}</p>
        <div className={styles.actions}>
          {onRetry ? <Button onClick={onRetry}>Try again</Button> : <Button href="/shop">Shop everything</Button>}
          <Button variant="outline" onClick={openSearch}>
            Search
          </Button>
          <Button variant="outline" href="/">
            Home
          </Button>
        </div>
      </div>
      <svg viewBox="-140 -120 1000 800" className={styles.mark} aria-hidden="true">
        <path d={O} transform="translate(-60 -40) rotate(-9 260 230)" />
        <path d={F} transform="translate(96 44) rotate(7 420 420)" />
        <path d={CHIP} transform="translate(-70 70) rotate(-24 98 524)" />
      </svg>
    </section>
  );
}
