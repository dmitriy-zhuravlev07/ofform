"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AddressText, Lines, Progress, Sums, Thumb } from "@/components/account/OrderParts";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { formatPrice } from "@/data/products";
import { arrival, checkoutDraft, emailTaken, openAuth, register, useAccount, useOrder, type Order } from "@/lib/account";
import { lineInfo, useCart, useHydrated, useTotals } from "@/lib/cart";
import { passwordError } from "@/lib/validate";
import styles from "./Result.module.css";

const pieces = (n: number) => `${n} ${n === 1 ? "piece" : "pieces"}`;

/* ── Paid ── */

export function Success() {
  const ready = useHydrated();
  const id = useSearchParams().get("id");
  const o = useOrder(id);
  const account = useAccount();

  if (!ready) return <div className={styles.wait} />;
  if (!o) {
    return (
      <div className={`container ${styles.lost}`}>
        <h1>No such order</h1>
        <p>Orders of this demo are kept only until the tab is closed.</p>
        <Button href="/shop">Shop everything</Button>
      </div>
    );
  }

  const mine = account?.email === o.email;

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.main}>
        <span className={styles.sign} aria-hidden="true">
          <Icon name="check" size={34} />
        </span>
        <h1>Thank you, {o.address.first}</h1>
        <p className={styles.lead}>The order is in. We sew the label on and pack it within two working days.</p>

        <dl className={styles.facts}>
          <div>
            <dt>Order</dt>
            <dd>{o.id}</dd>
          </div>
          <div>
            <dt>Arrives</dt>
            <dd>{arrival(o)}</dd>
          </div>
          <div>
            <dt>Receipt</dt>
            <dd>{o.email}</dd>
          </div>
        </dl>

        <Progress status={o.status} />

        <div className={styles.actions}>
          {mine && <Button href={`/account/orders/${o.id}`}>Follow the order</Button>}
          <Button href="/shop" variant={mine ? "outline" : "solid"}>
            Keep shopping
          </Button>
        </div>

        {!account && <Keep order={o} />}
        <p className={styles.demo}>This is a portfolio demo: nothing was charged, nothing will be sent.</p>
      </div>

      <aside className={styles.receipt} aria-label="Receipt">
        <h2>{pieces(o.lines.reduce((n, l) => n + l.qty, 0))}</h2>
        <Lines lines={o.lines} />
        <div className={styles.part}>
          <Sums order={o} />
        </div>
        <div className={styles.duo}>
          <div>
            <h3>To</h3>
            <AddressText address={o.address} />
          </div>
          <div>
            <h3>Paid with</h3>
            <p>{o.payment}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}

/** Everything but the password is known already */
function Keep({ order }: { order: Order }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (emailTaken(order.email)) {
    return (
      <div className={styles.keep}>
        <p>
          <strong>You have an account with this email</strong>
          Sign in and the order is there.
        </p>
        <Button onClick={() => openAuth("in")}>Sign in</Button>
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const wrong = passwordError(password);
    setError(wrong);
    if (!wrong) register({ first: order.address.first, last: order.address.last, email: order.email, news: false, address: order.address });
  };

  return (
    <form onSubmit={submit} noValidate className={styles.keep}>
      <p>
        <strong>Follow it in an account</strong>
        Name, email and address are filled in already, only a password is missing.
      </p>
      <div className={styles.keepRow}>
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          error={error}
          placeholder="Eight characters or more"
          hint="It is not stored."
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError(passwordError(e.target.value));
          }}
        />
        <Button type="submit">Create account</Button>
      </div>
    </form>
  );
}

/* ── Declined ── */

const NAMES: Record<string, string> = { card: "Card ending 4242", paypal: "PayPal", apple: "Apple Pay" };

export function Failed() {
  const ready = useHydrated();
  const used = useSearchParams().get("with") ?? "card";
  const lines = useCart();
  const t = useTotals();
  const { express } = checkoutDraft.use();
  if (!ready) return <div className={styles.wait} />;

  const shipping = express ? 28 : t.shipping;
  const others = Object.keys(NAMES).filter((k) => k !== used);

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.main}>
        <span className={styles.sign} data-bad="" aria-hidden="true">
          <Icon name="close" size={34} />
        </span>
        <h1>Payment declined</h1>
        <p className={styles.lead}>The bank did not let it through. Nothing was charged, and your bag and address are as you left them.</p>

        <dl className={styles.facts} data-bad="">
          <div>
            <dt>Amount</dt>
            <dd>{formatPrice(t.sum - t.discount + shipping)}</dd>
          </div>
          <div>
            <dt>Paid with</dt>
            <dd>{NAMES[used] ?? NAMES.card}</dd>
          </div>
          <div>
            <dt>Reason</dt>
            <dd>Not enough funds or an online limit</dd>
          </div>
        </dl>

        <h2 className={styles.sub}>What you can do</h2>
        <ul role="list" className={styles.ways}>
          <li>
            <Link href="/checkout">
              <strong>Try again</strong>
              Check the balance and the limit for online payments first
              <Icon name="arrow" size={22} />
            </Link>
          </li>
          {others.map((k) => (
            <li key={k}>
              <Link href={`/checkout?pay=${k}`}>
                <strong>Pay with {k === "card" ? "a card" : NAMES[k]}</strong>
                The rest of the form is filled in already
                <Icon name="arrow" size={22} />
              </Link>
            </li>
          ))}
          <li>
            <Link href="/help#contact">
              <strong>Talk to a person</strong>
              We answer within a working day and keep the bag for you
              <Icon name="arrow" size={22} />
            </Link>
          </li>
        </ul>
        <p className={styles.demo}>This is the demo of a declined payment. At the checkout leave its box unticked and the order goes through.</p>
      </div>

      <aside className={styles.receipt} aria-label="Your bag">
        <h2>Still in your bag</h2>
        {lines.length > 0 ? (
          <ul role="list" className={styles.bag}>
            {lines.map((l) => {
              const p = lineInfo(l, lines);
              return (
                <li key={l.slug + l.size}>
                  <Thumb slug={l.slug} />
                  <p>
                    <strong>{p.name}</strong>
                    {p.color}, {l.size === "One size" ? "one size" : l.size}
                    {l.qty > 1 && `, ${pieces(l.qty)}`}
                  </p>
                  <b>{formatPrice(p.price * l.qty)}</b>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={styles.part}>The bag is empty.</p>
        )}
        <div className={styles.part}>
          <Button href="/checkout" block className={styles.go}>
            Try again
          </Button>
          <Link href="/cart" className={styles.back}>
            Change the bag
          </Link>
        </div>
      </aside>
    </div>
  );
}
