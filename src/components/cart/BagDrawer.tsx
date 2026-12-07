"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { formatPrice } from "@/data/products";
import { addBack, CART_OPEN, nameOf, removeLine, useCart, useTotals, type CartLine } from "@/lib/cart";
import { BagLine, ShippingBar } from "./CartParts";
import styles from "./BagDrawer.module.css";

export function BagDrawer() {
  const ref = useRef<HTMLDialogElement>(null);
  const lines = useCart();
  const t = useTotals();
  const path = usePathname();
  const [removed, setRemoved] = useState<CartLine | null>(null);

  useEffect(() => {
    const open = () => {
      setRemoved(null);
      if (!ref.current?.open) ref.current?.showModal();
    };
    window.addEventListener(CART_OPEN, open);
    return () => window.removeEventListener(CART_OPEN, open);
  }, []);

  useEffect(() => {
    ref.current?.close();
  }, [path]);

  const close = () => ref.current?.close();

  return (
    <Drawer
      ref={ref}
      title="Bag"
      count={t.count}
      foot={
        lines.length > 0 ? (
          <div className={styles.foot}>
            <ShippingBar />
            <p className={styles.total}>
              <span>{t.discount > 0 ? `Subtotal with ${t.promo!.code}` : "Subtotal"}</span>
              <strong>{formatPrice(t.sum - t.discount)}</strong>
            </p>
            <div className={styles.actions}>
              <Button href="/cart" variant="outline">
                View bag
              </Button>
              <Button href="/checkout">
                Check out
              </Button>
            </div>
          </div>
        ) : (
          <div className={styles.start}>
            <Button href="/shop?new=1">See what is new</Button>
            <Button href="/custom" variant="outline">
              Print your own
            </Button>
          </div>
        )
      }
    >
      {removed && (
        <p className={styles.removed} role="status">
          <span>{nameOf(removed.slug)} removed</span>
          <button
            type="button"
            onClick={() => {
              addBack(removed);
              setRemoved(null);
            }}
          >
            Undo
          </button>
        </p>
      )}
      {lines.length > 0 ? (
        <ul role="list">
          {lines.map((l) => (
            <BagLine
              key={l.slug + l.size}
              line={l}
              compact
              onOpen={close}
              onRemove={() => {
                removeLine(l, true);
                setRemoved(l);
              }}
            />
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>Nothing in here yet</p>
          <span>Pieces you add will wait here, even if you close the page.</span>
        </div>
      )}
    </Drawer>
  );
}
