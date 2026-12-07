"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatPrice, type Product } from "@/data/products";
import { openQuick, toggleWish, useWishlist } from "@/lib/cart";
import { Icon } from "./Icon";
import styles from "./ProductCard.module.css";

export function ProductCard({ product: p, sizes = "(max-width: 1000px) 50vw, 25vw", eager }: { product: Product; sizes?: string; eager?: boolean }) {
  const saved = useWishlist().includes(p.slug);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const single = p.sizes.length === 1;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <article className={styles.card}>
      <div className={`hard ${styles.mediaWrap}`}>
        <Link href={`/product/${p.slug}`} className={`frame ${styles.media}`} tabIndex={-1} aria-hidden="true" draggable={false}>
          <span className="frame-in">
            <Image src={p.images[0]} alt="" fill sizes={sizes} className={styles.img} draggable={false} loading={eager ? "eager" : "lazy"} />
            <Image src={p.images[1]} alt="" fill sizes={sizes} className={`${styles.img} ${styles.second}`} draggable={false} />
          </span>
        </Link>

        <button type="button" className={styles.save} aria-pressed={saved} aria-label={saved ? `Remove ${p.name} from wishlist` : `Save ${p.name}`} onClick={() => toggleWish(p.slug)}>
          <Icon name="heart" size={20} fill={saved ? "currentColor" : "none"} />
        </button>

        <div ref={root}>
          <div className={styles.corner}>
            <button type="button" className={styles.bag} aria-label={`Quick add ${p.name}`} onClick={() => openQuick({ slug: p.slug })}>
              <Icon name="bag" size={20} />
            </button>
            {!single && (
              <button type="button" className={styles.toggle} aria-expanded={open} aria-label={`Sizes of ${p.name}`} onClick={() => setOpen(!open)}>
                <span>Sizes</span>
                <Icon name="chevron" size={16} className={styles.chevron} />
              </button>
            )}
            {p.oldPrice && <span className={styles.sale}>-{Math.round((1 - p.price / p.oldPrice) * 100)}%</span>}
          </div>
          {open && (
            <ul role="list" className={styles.sizes} aria-label="Sizes">
              {p.sizes.map((s) => (
                <li key={s} data-off={p.soldOut.includes(s) || undefined}>
                  {s}
                  {p.soldOut.includes(s) && <span className="visually-hidden">, sold out</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className={styles.body}>
        <div>
          <h3 className={styles.name}>
            <Link href={`/product/${p.slug}`} draggable={false}>
              {p.name}
            </Link>
          </h3>
          <p className={styles.meta}>{p.color.name}</p>
        </div>
        <p className={styles.price}>
          <span className={p.oldPrice ? styles.now : undefined}>{formatPrice(p.price)}</span>
          {p.oldPrice && <s>{formatPrice(p.oldPrice)}</s>}
        </p>
      </div>
    </article>
  );
}
