"use client";

import Image from "next/image";
import Link from "next/link";
import { DesignView } from "@/components/print/DesignView";
import { bySlug, formatPrice } from "@/data/products";
import { countryOf } from "@/data/countries";
import { STEPS, statusLabel, stillSold, type Address, type Order, type OrderLine, type Status } from "@/lib/account";
import { isPrint, prints } from "@/lib/design";
import styles from "./OrderParts.module.css";

/** Photo of a product, or the print itself. A print that was wiped leaves an empty square */
export function Thumb({ slug }: { slug: string }) {
  const all = prints.use();
  if (isPrint(slug)) {
    const d = all[slug.slice(6)];
    return <span className={styles.thumb}>{d && <DesignView design={d} side={d.layers.front.length ? "front" : "back"} sizes="160px" alt="" />}</span>;
  }
  return <span className={styles.thumb}>{stillSold(slug) && <Image src={bySlug(slug).images[0]} alt="" fill sizes="160px" />}</span>;
}

export function Lines({ lines }: { lines: OrderLine[] }) {
  return (
    <ul role="list" className={styles.lines}>
      {lines.map((l) => (
        <li key={l.slug + l.size}>
          <Thumb slug={l.slug} />
          <div>
            {isPrint(l.slug) ? (
              <strong>{l.name}</strong>
            ) : (
              <Link href={`/product/${l.slug}`}>
                <strong>{l.name}</strong>
              </Link>
            )}
            <span>
              {l.color}, {l.size === "One size" ? "one size" : l.size}
              {l.qty > 1 && `, ${l.qty} pieces`}
            </span>
          </div>
          <p>{formatPrice(l.price * l.qty)}</p>
        </li>
      ))}
    </ul>
  );
}

export function Sums({ order: o }: { order: Order }) {
  return (
    <dl className={styles.sums}>
      <div>
        <dt>Pieces</dt>
        <dd>{formatPrice(o.sum)}</dd>
      </div>
      {o.discount > 0 && (
        <div>
          <dt>{o.code}</dt>
          <dd>−{formatPrice(o.discount)}</dd>
        </div>
      )}
      <div>
        <dt>{o.delivery} shipping</dt>
        <dd>{o.shipping ? formatPrice(o.shipping) : "Free"}</dd>
      </div>
      <div className={styles.total}>
        <dt>Total</dt>
        <dd>{formatPrice(o.total)}</dd>
      </div>
    </dl>
  );
}

export function AddressText({ address: a }: { address: Address }) {
  return (
    <address className={styles.address}>
      <strong>
        {a.first} {a.last}
      </strong>
      {[a.line1, a.line2, `${a.city}${a.region ? `, ${a.region}` : ""} ${a.zip}`.trim(), countryOf(a.country).name, a.phone].filter(Boolean).map((x) => (
        <span key={x}>{x}</span>
      ))}
    </address>
  );
}

export function StatusTag({ status }: { status: Status }) {
  return (
    <span className={styles.tag} data-status={status}>
      {statusLabel(status)}
    </span>
  );
}

export function Progress({ status }: { status: Status }) {
  if (status === "cancelled") return <p className={styles.cancelled}>This order was cancelled. Nothing was charged.</p>;
  const at = STEPS.findIndex((s) => s.key === status);
  return (
    <ol className={styles.progress} aria-label="Where the order is">
      {STEPS.map((s, i) => (
        <li key={s.key} data-done={i <= at || undefined} aria-current={i === at ? "step" : undefined}>
          {s.label}
        </li>
      ))}
    </ol>
  );
}
