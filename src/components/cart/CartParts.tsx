"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { Select } from "@/components/ui/Select";
import { DesignView } from "@/components/print/DesignView";
import { formatPrice } from "@/data/products";
import { applyPromo, FREE_FROM, lineInfo, maxQty, removePromo, setQty, setSize, useCart, useTotals, type CartLine } from "@/lib/cart";
import styles from "./CartParts.module.css";

/* ── One line of the bag ── */

type LineProps = { line: CartLine; compact?: boolean; onRemove: () => void; onSave?: () => void; onOpen?: () => void };

export function BagLine({ line, compact, onRemove, onSave, onOpen }: LineProps) {
  const p = lineInfo(line, useCart());
  const single = p.sizes.length === 1;
  const side = p.design && !p.design.layers.front.length ? "back" : "front";

  return (
    <li className={styles.line} data-compact={compact || undefined}>
      <Link href={p.href} className={styles.photo} data-print={!!p.design || undefined} tabIndex={-1} aria-hidden="true" onClick={onOpen}>
        {p.design ? <DesignView design={p.design} side={side} sizes="280px" alt="" /> : <Image src={p.photo} alt="" fill sizes="280px" />}
      </Link>

      <div className={styles.lineTop}>
        <div>
          <Link href={p.href} className={styles.name} onClick={onOpen}>
            {p.name}
          </Link>
          <p className={styles.meta}>
            {p.color}
            {(compact || single) && `, ${single ? "one size" : line.size}`}
          </p>
        </div>
        <p className={styles.sum}>
          {formatPrice(p.price * line.qty)}
          {line.qty > 1 && <span>{formatPrice(p.price)} each</span>}
        </p>
      </div>

      <div className={styles.controls}>
        {!compact && !single && (
          <Select
            className={styles.size}
            label={`Size, ${p.name}`}
            value={line.size}
            options={p.sizes.map((s) => ({ value: s, disabled: p.soldOut.includes(s) }))}
            onChange={(s) => setSize(line, s)}
          />
        )}
        <div className={styles.qty} role="group" aria-label={`Quantity, ${p.name}`}>
          <button type="button" aria-label="One less" disabled={line.qty <= 1} onClick={() => setQty(line, line.qty - 1)}>
            <Icon name="minus" size={18} />
          </button>
          <output aria-live="polite">{line.qty}</output>
          <button type="button" aria-label="One more" disabled={line.qty >= maxQty(line.slug)} onClick={() => setQty(line, line.qty + 1)}>
            <Icon name="plus" size={18} />
          </button>
        </div>
      </div>

      <div className={styles.links}>
        {onSave && (
          <button type="button" onClick={onSave}>
            <Icon name="heart" size={18} />
            <span>Save for later</span>
          </button>
        )}
        <button type="button" aria-label={`Remove ${p.name}`} onClick={onRemove}>
          <Icon name="trash" size={18} />
          <span>Remove</span>
        </button>
      </div>
    </li>
  );
}

/* ── How far free shipping is ── */

export function ShippingBar() {
  const t = useTotals();
  const part = Math.min(1, 1 - t.toFree / FREE_FROM);
  return (
    <div className={styles.ship}>
      <p>{t.toFree > 0 ? `${formatPrice(t.toFree)} more and shipping is free` : "Shipping is free, anywhere in the world"}</p>
      <div className={styles.track} role="progressbar" aria-label="Progress to free shipping" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(part * 100)}>
        <span style={{ width: `${part * 100}%` }} />
      </div>
    </div>
  );
}

/* ── Promo code ── */

/** `plain`: inside another form, where a nested form is not allowed */
export function PromoForm({ plain }: { plain?: boolean }) {
  const { promo } = useTotals();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const Tag = plain ? "div" : "form";

  if (promo) {
    return (
      <div className={styles.applied} role="status">
        <Icon name="check" size={18} />
        <p>
          <strong>{promo.code}</strong> {promo.label}
        </p>
        <button type="button" aria-label={`Remove code ${promo.code}`} onClick={removePromo}>
          <Icon name="close" size={18} />
        </button>
      </div>
    );
  }

  const submit = (e: FormEvent | KeyboardEvent | MouseEvent) => {
    e.preventDefault();
    const wrong = applyPromo(code);
    setError(wrong);
    if (!wrong) setCode("");
  };

  return (
    <details className={styles.promoBox}>
      <summary>
        Promo code
        <Icon name="chevron" size={18} />
      </summary>
      <Tag className={styles.promoIn} {...(plain ? {} : { onSubmit: submit, noValidate: true })}>
        <div className={styles.promo}>
          <input
            aria-label="Promo code"
            value={code}
            placeholder="Enter a code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={!!error}
            aria-describedby="promo-note"
            onKeyDown={(e) => plain && e.key === "Enter" && submit(e)}
            onChange={(e) => {
              setCode(e.target.value);
              setError(null);
            }}
          />
          <button type={plain ? "button" : "submit"} onClick={plain ? submit : undefined}>
            Apply
          </button>
        </div>
        <p id="promo-note" className={error ? styles.error : styles.hint} role={error ? "alert" : undefined}>
          {error ?? "This is a demo, so try OUTSIDE10."}
        </p>
      </Tag>
    </details>
  );
}

/* ── Sums ── */

export function Totals({ delivery }: { delivery?: { label: string; price: number } }) {
  const t = useTotals();
  const shipping = delivery ? delivery.price : t.shipping;
  return (
    <dl className={styles.totals}>
      <div>
        <dt>
          {t.count} {t.count === 1 ? "piece" : "pieces"}
        </dt>
        <dd>{formatPrice(t.sum)}</dd>
      </div>
      {t.discount > 0 && (
        <div className={styles.off}>
          <dt>{t.promo!.code}</dt>
          <dd>−{formatPrice(t.discount)}</dd>
        </div>
      )}
      <div>
        <dt>{delivery ? `${delivery.label} shipping` : "Shipping"}</dt>
        <dd>{shipping ? formatPrice(shipping) : "Free"}</dd>
      </div>
      <div className={styles.total}>
        <dt>Total</dt>
        <dd>{formatPrice(t.sum - t.discount + shipping)}</dd>
      </div>
    </dl>
  );
}
