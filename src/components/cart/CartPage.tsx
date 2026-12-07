"use client";

import { Button } from "@/components/ui/Button";
import { ProductRail } from "@/components/ui/ProductRail";
import { DETAILS } from "@/data/details";
import { BEST, bySlug } from "@/data/products";
import { removeLine, saveForLater, useCart, useHydrated } from "@/lib/cart";
import { BagLine, PromoForm, ShippingBar, Totals } from "./CartParts";
import styles from "./CartPage.module.css";

export function CartPage() {
  const ready = useHydrated();
  const lines = useCart();
  const own = lines.map((l) => l.slug);
  const pairs = [...new Set([...own.flatMap((s) => DETAILS[s]?.pairs ?? []), ...BEST])].filter((s) => !own.includes(s)).slice(0, 8);

  if (!ready) {
    return (
      <div className={`container ${styles.head}`}>
        <h1>Bag</h1>
        <div className={styles.wait} />
      </div>
    );
  }

  if (!lines.length) {
    return (
      <>
        <div className={`container ${styles.empty}`}>
          <h1>Nothing in here yet</h1>
          <p>Pick a piece off the shelf, or start with a blank and print your own.</p>
          <div className={styles.actions}>
            <Button href="/shop">
              Shop everything
            </Button>
            <Button href="/custom" variant="outline">
              Print your own
            </Button>
          </div>
        </div>
        <ProductRail id="start-title" title="Start here" items={BEST.map(bySlug)} />
      </>
    );
  }

  return (
    <>
      <div className={`container ${styles.head}`}>
        <h1>Bag</h1>
      </div>
      <div className={`container ${styles.layout}`}>
        <ul role="list" className={styles.lines} aria-label="Pieces in the bag">
          {lines.map((l) => (
            <BagLine key={l.slug + l.size} line={l} onRemove={() => removeLine(l)} onSave={() => saveForLater(l)} />
          ))}
        </ul>

        <aside className={styles.summary} aria-label="Order summary">
          <div className={styles.block}>
            <ShippingBar />
          </div>
          <div className={styles.block}>
            <PromoForm />
          </div>
          <div className={styles.block}>
            <Totals />
            <Button href="/checkout" block className={styles.go}>
              Check out
            </Button>
            <p className={styles.note}>Duties are in the price. 30 days to send it back.</p>
          </div>
        </aside>
      </div>
      <ProductRail id="with-title" title="Goes with it" items={pairs.map(bySlug)} />
    </>
  );
}
