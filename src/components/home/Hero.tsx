"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Select } from "@/components/ui/Select";
import { bySlug, formatPrice, LOOKS, type Product } from "@/data/products";
import { addToCart } from "@/lib/cart";
import styles from "./Hero.module.css";

/** Middle size in stock, so one tap is enough */
const defaultSize = (p: Product) => {
  const open = p.sizes.filter((s) => !p.soldOut.includes(s));
  return open[Math.floor(open.length / 2)];
};

export function Hero() {
  const [active, setActive] = useState(0);
  const [hot, setHot] = useState<string | null>(null);
  const [card, setCard] = useState<string | null>(null);
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const pins = useRef<HTMLDivElement>(null);
  const touchX = useRef(0);

  const go = (i: number) => {
    setActive((i + LOOKS.length) % LOOKS.length);
    setCard(null);
    setHot(null);
  };

  const look = LOOKS[active];
  const items = look.items.map((i) => ({ ...i, product: bySlug(i.slug) }));
  const sizeOf = (p: Product) => sizes[p.slug] ?? defaultSize(p);
  const total = items.reduce((s, i) => s + i.product.price, 0);

  const addOne = (p: Product) => addToCart([{ slug: p.slug, size: sizeOf(p) }], { title: "Added to bag", detail: `${p.name}, ${sizeOf(p)}` });
  const addLook = () =>
    addToCart(
      items.map(({ product: p }) => ({ slug: p.slug, size: sizeOf(p) })),
      { title: "Full look added", detail: `${items.length} pieces, ${formatPrice(total)}` },
    );

  useEffect(() => {
    if (!card) return;
    const onDown = (e: PointerEvent) => !pins.current?.contains(e.target as Node) && setCard(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCard(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [card]);

  return (
    <section
      className={styles.hero}
      aria-labelledby="hero-title"
      data-paused={!playing || held || card !== null || undefined}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div
        className={styles.photo}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 48) go(active + (dx < 0 ? 1 : -1));
        }}
      >
        {LOOKS.map((l, i) => (
          <Image
            key={l.key}
            src={l.image}
            alt={i === active ? l.alt : ""}
            fill
            sizes="(max-width: 960px) 130vw, 64vw"
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : undefined}
            className={styles.img}
            data-active={i === active}
          />
        ))}
      </div>

      {/* Outside the clipped photo, so the cards are never cut off */}
      <div className={styles.pins} ref={pins}>
        <div className={styles.stage} style={{ "--r": look.ratio } as CSSProperties}>
          {items.map(
            ({ slug, pin, product: p }) =>
              pin && (
                <div
                  key={slug}
                  className={styles.pinWrap}
                  style={{ left: `${pin[0]}%`, top: `${pin[1]}%` }}
                  data-left={pin[0] > 45 || undefined}
                  data-open={card === slug || undefined}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    setCard(slug);
                    setHot(slug);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType !== "mouse") return;
                    setCard(null);
                    setHot(null);
                  }}
                >
                  <button
                    type="button"
                    className={styles.pin}
                    data-hot={hot === slug || undefined}
                    aria-expanded={card === slug}
                    aria-label={`${p.name}, ${formatPrice(p.price)}`}
                    onClick={(e) => setCard(card === slug && (e.nativeEvent as PointerEvent).pointerType !== "mouse" ? null : slug)}
                  >
                    <Icon name="plus" size={18} />
                  </button>
                  {card === slug && (
                    <div className={styles.pop}>
                      <Link href={`/product/${slug}`} className={styles.popMedia} tabIndex={-1} aria-hidden="true">
                        <Image src={p.images[0]} alt="" fill sizes="200px" />
                      </Link>
                      <div className={styles.popBody}>
                        <Link href={`/product/${slug}`} className={styles.popName}>
                          {p.name}
                        </Link>
                        <span className={styles.popMeta}>{p.color.name}</span>
                        <span className={styles.popPrice}>{formatPrice(p.price)}</span>
                        <button type="button" className={styles.popAdd} onClick={() => addOne(p)}>
                          Add to bag
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ),
          )}
        </div>
      </div>

      <div className={styles.slider}>
        <button type="button" className={styles.toggle} aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setPlaying(!playing)}>
          <Icon name={playing ? "pause" : "play"} size={16} />
        </button>
        {LOOKS.map((l, i) => (
          <button key={l.key} type="button" className={styles.dot} aria-label={`Look ${i + 1}: ${l.name}`} aria-current={i === active || undefined} onClick={() => go(i)}>
            <span className={styles.track}>{i === active && <span className={styles.fill} onAnimationEnd={() => go(active + 1)} />}</span>
          </button>
        ))}
      </div>

      <div className={styles.panelBg} aria-hidden="true" />

      <div className={styles.head}>
        <h1 id="hero-title" className={styles.title}>
          Outside the standard
        </h1>
        <div className={styles.intro}>
          <p>Hard shells, loud seams and straps that do something. Wear it as is, or print your own.</p>
          <Link href="/shop?new=1" className={styles.cta}>
            Shop new in
          </Link>
        </div>
      </div>

      <div className={styles.shop} onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)}>
        <div className={styles.tabs} role="group" aria-label="Choose a look">
          {LOOKS.map((l, i) => (
            <button
              key={l.key}
              type="button"
              aria-pressed={i === active}
              onClick={() => go(i)}
            >
              {l.name}
            </button>
          ))}
        </div>

        <ul role="list" className={styles.rows}>
          {items.map(({ product: p }) => (
            <li key={p.slug} className={styles.row} data-hot={hot === p.slug || undefined} onMouseEnter={() => setHot(p.slug)} onMouseLeave={() => setHot(null)}>
              <Link href={`/product/${p.slug}`} className={styles.thumb} tabIndex={-1} aria-hidden="true">
                <Image src={p.images[0]} alt="" fill sizes="112px" />
              </Link>
              <div className={styles.info}>
                <Link href={`/product/${p.slug}`} className={styles.name}>
                  {p.name}
                </Link>
                <span className={styles.meta}>{p.color.name}</span>
              </div>
              <span className={styles.price}>{formatPrice(p.price)}</span>
              {p.sizes.length > 1 ? (
                <Select
                  up
                  className={styles.size}
                  label={`Size, ${p.name}`}
                  value={sizeOf(p)}
                  options={p.sizes.map((s) => ({ value: s, disabled: p.soldOut.includes(s) }))}
                  onChange={(s) => setSizes({ ...sizes, [p.slug]: s })}
                />
              ) : (
                <span className={`${styles.size} ${styles.single}`}>One size</span>
              )}
              <button type="button" className={styles.add} aria-label={`Add ${p.name} to bag`} onClick={() => addOne(p)}>
                <Icon name="plus" size={20} />
              </button>
            </li>
          ))}
        </ul>

        <div className={styles.total}>
          <p>
            <span>{items.length} pieces</span>
            <strong>{formatPrice(total)}</strong>
          </p>
          <Button onClick={addLook} className={styles.lookBtn}>
            Add the look
          </Button>
        </div>
      </div>
    </section>
  );
}
