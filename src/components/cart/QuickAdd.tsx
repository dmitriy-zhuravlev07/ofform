"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { bySlug, formatPrice, type Product } from "@/data/products";
import { addToCart, QUICK_OPEN, rememberSize, useMySize, type QuickRequest } from "@/lib/cart";
import styles from "./QuickAdd.module.css";

/** One popup for every card: what it is, which size, add */
export function QuickAdd() {
  const ref = useRef<HTMLDialogElement>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const path = usePathname();

  useEffect(() => {
    const onOpen = (e: Event) => {
      setProduct(bySlug((e as CustomEvent<QuickRequest>).detail.slug));
      if (!ref.current?.open) ref.current?.showModal();
    };
    window.addEventListener(QUICK_OPEN, onOpen);
    return () => window.removeEventListener(QUICK_OPEN, onOpen);
  }, []);

  useEffect(() => {
    ref.current?.close();
  }, [path]);

  return (
    <Drawer ref={ref} title="Quick add" sheet onClose={() => setProduct(null)}>
      {product && <Body key={product.slug} product={product} onDone={() => ref.current?.close()} />}
    </Drawer>
  );
}

function Body({ product: p, onDone }: { product: Product; onDone: () => void }) {
  const single = p.sizes.length === 1;
  const mine = useMySize(p.sizes.filter((s) => !p.soldOut.includes(s)));
  const [picked, setPicked] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const size = picked ?? (single ? p.sizes[0] : mine);

  const add = () => {
    if (!size) return setError(true);
    if (!single) rememberSize(size);
    addToCart([{ slug: p.slug, size }], { title: "Added to bag", detail: single ? p.name : `${p.name}, ${size}` });
    onDone();
  };

  return (
    <div className={styles.quick}>
      <div className={styles.photo}>
        <Image src={p.images[0]} alt="" fill sizes="300px" />
      </div>
      <div className={styles.text}>
        <div className={styles.top}>
          <p className={styles.name}>{p.name}</p>
          <p className={styles.price}>
            <span className={p.oldPrice ? styles.now : undefined}>{formatPrice(p.price)}</span>
            {p.oldPrice && <s>{formatPrice(p.oldPrice)}</s>}
          </p>
        </div>
        <p className={styles.meta}>
          {p.color.name}. {p.material}.
        </p>
        <p className={styles.about}>{p.description}</p>
        <Link href={`/product/${p.slug}`} className={styles.more} onClick={onDone}>
          Full details
        </Link>
      </div>
      <div className={styles.buy}>
        {!single && (
          <>
            <p className={styles.label}>
              {/^\d/.test(p.sizes[0]) ? "Waist" : "Size"} <span>{size}</span>
            </p>
            <div className={styles.sizes} role="group" aria-label="Size">
              {p.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={size === s}
                  disabled={p.soldOut.includes(s)}
                  onClick={() => {
                    setPicked(s);
                    setError(false);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            {error && !size && (
              <p className={styles.error} role="alert">
                Pick a size first.
              </p>
            )}
          </>
        )}
        <Button onClick={add} block className={styles.add}>
          Add to bag
        </Button>
      </div>
    </div>
  );
}
