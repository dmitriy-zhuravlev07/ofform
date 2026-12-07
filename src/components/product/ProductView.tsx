"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { ProductRail } from "@/components/ui/ProductRail";
import { SizeChart } from "@/components/ui/SizeChart";
import { CHARTS, detailOf } from "@/data/details";
import { bySlug, formatPrice, PRODUCTS, type Product } from "@/data/products";
import { addToCart, FREE_FROM, markSeen, rememberSize, toggleWish, useHydrated, useMySize, useSeen, useWishlist } from "@/lib/cart";
import { Gallery } from "./Gallery";
import { Info } from "./Info";
import { Share } from "./Share";
import styles from "./ProductView.module.css";

const BLANK_OF: Record<string, string> = { "block-tee": "tee", "funnel-zip-hoodie": "hoodie", "offset-sweat": "sweat", "split-cap": "cap" };

export function ProductView({ product: p }: { product: Product }) {
  const d = detailOf(p.slug);
  const open = p.sizes.filter((s) => !p.soldOut.includes(s));
  const single = p.sizes.length === 1;
  const mine = useMySize(open);
  const [picked, setPicked] = useState<string | null>(null);
  const size = picked ?? (single ? p.sizes[0] : mine);
  const [error, setError] = useState(false);
  const [stuck, setStuck] = useState(false);
  const buy = useRef<HTMLDivElement>(null);
  const guide = useRef<HTMLDialogElement>(null);
  const saved = useWishlist().includes(p.slug);
  const chart = CHARTS[p.category];

  useEffect(() => void markSeen(p.slug), [p.slug]);

  // the buy bar on a phone is there whenever the main button is not
  useEffect(() => {
    const el = buy.current!;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const add = () => {
    if (!size) {
      setError(true);
      buy.current?.scrollIntoView({ block: "center" });
      return;
    }
    if (!single) rememberSize(size);
    addToCart([{ slug: p.slug, size }], { title: "Added to bag", detail: single ? p.name : `${p.name}, ${size}` });
  };

  const category = p.category;
  const pairs = d.pairs.map(bySlug);
  const more = PRODUCTS.filter((x) => x.category === category && x.slug !== p.slug && !d.pairs.includes(x.slug));

  return (
    <>
      <div className={styles.layout}>
        <div className={styles.stage}>
          <Gallery name={p.name} images={p.images} />
        </div>

        <div className={styles.side}>
          <div>
            <div className={styles.top}>
              <div>
                <h1>{p.name}</h1>
                <p className={styles.color}>
                  <span className={styles.dot} style={{ background: p.color.hex }} aria-hidden="true" />
                  {p.color.name}
                </p>
              </div>
              <p className={styles.price}>
                <span className={p.oldPrice ? styles.now : undefined}>{formatPrice(p.price)}</span>
                {p.oldPrice && <s>{formatPrice(p.oldPrice)}</s>}
              </p>
            </div>

            {single ? (
              <div className={styles.row}>
                <span className={styles.label}>Size</span>
                One size
              </div>
            ) : (
              <div className={styles.sizes}>
                <div className={styles.sizeHead}>
                  <span className={styles.label}>{/^\d/.test(p.sizes[0]) ? "Waist" : "Size"}</span>
                  <span>{size}</span>
                  <button type="button" onClick={() => guide.current?.showModal()}>
                    <Icon name="ruler" size={18} />
                    Size guide
                  </button>
                </div>
                <div className={styles.options} role="group" aria-label="Size" aria-describedby={error && !size ? "size-error" : undefined}>
                  {p.sizes.map((s) => {
                    const off = p.soldOut.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={size === s}
                        disabled={off}
                        aria-label={off ? `${s}, sold out` : s}
                        onClick={() => {
                          setPicked(s);
                          setError(false);
                        }}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
                {error && !size && (
                  <p id="size-error" className={styles.error} role="alert">
                    Pick a size first.
                  </p>
                )}
                {(d.fitNote || d.model) && (
                  <p className={styles.note}>
                    {d.fitNote} {d.model && `The model is ${d.model.height} and wears ${d.model.wears}.`}
                  </p>
                )}
              </div>
            )}

            <div ref={buy} className={styles.buy}>
              <Button onClick={add} className={styles.add}>
                Add to bag
              </Button>
              <button type="button" className={styles.save} aria-pressed={saved} aria-label={saved ? "Remove from wishlist" : "Save to wishlist"} onClick={() => toggleWish(p.slug)}>
                <Icon name="heart" size={22} fill={saved ? "currentColor" : "none"} />
              </button>
              <Share title={p.name} />
            </div>

            <ul role="list" className={styles.facts}>
              <li>
                <Icon name="truck" size={22} />
                {p.price >= FREE_FROM ? "Ships free, worldwide" : `Ships worldwide, free from ${formatPrice(FREE_FROM)}`}
              </li>
              <li>
                <Icon name="back" size={22} />
                30 days to send it back
              </li>
            </ul>

            {p.customizable && (
              <Link href={`/custom?piece=${BLANK_OF[p.slug] ?? "tee"}`} className={styles.print}>
                <span>
                  <strong>Want your own print instead?</strong>
                  Start from a blank {BLANK_OF[p.slug] === "sweat" ? "sweatshirt" : (BLANK_OF[p.slug] ?? "tee")}, one is enough
                </span>
                <Icon name="arrow" />
              </Link>
            )}
          </div>

          <Info product={p} />
        </div>
      </div>

      <ProductRail id="pairs-title" title="Wear it with" items={[...pairs, ...more]} />
      <Seen slug={p.slug} />

      <div className={styles.bar} data-buybar="" data-show={stuck || undefined} inert={!stuck}>
        <p>
          <strong>{p.name}</strong>
          <span>
            {formatPrice(p.price)}
            {size && !single && `, size ${size}`}
          </span>
        </p>
        <button type="button" onClick={add}>
          {size ? "Add to bag" : "Pick a size"}
        </button>
      </div>

      {chart && (
        <Drawer ref={guide} title="Size guide" center>
          <div className={styles.guide}>
            <SizeChart chart={chart} size={size} soldOut={p.soldOut} />
          </div>
        </Drawer>
      )}
    </>
  );
}

function Seen({ slug }: { slug: string }) {
  const ready = useHydrated();
  const items = useSeen()
    .filter((s) => s !== slug)
    .map(bySlug)
    .filter(Boolean);
  return ready && items.length > 2 ? <ProductRail id="seen-title" title="Seen lately" items={items} /> : null;
}
