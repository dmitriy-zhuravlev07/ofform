"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { AddressFields, checkAddress, EMPTY_ADDRESS, firstWrong, type AddressErrors, type AddressValues } from "@/components/account/AddressForm";
import { BagLine, PromoForm, Totals } from "@/components/cart/CartParts";
import { Button } from "@/components/ui/Button";
import { Check, Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { countryOf } from "@/data/countries";
import { formatPrice } from "@/data/products";
import { checkoutDraft, openAuth, placeOrder, saveAddress, signOut, useAccount, type Account, type Address } from "@/lib/account";
import { checkoutBagMatches, clearCart, lineInfo, removeLine, useCart, useHydrated, useTotals } from "@/lib/cart";
import { emailError } from "@/lib/validate";
import styles from "./Checkout.module.css";

type Pay = "card" | "paypal" | "apple";

const PAYMENTS: { key: Pay; name: string }[] = [
  { key: "card", name: "Card" },
  { key: "paypal", name: "PayPal" },
  { key: "apple", name: "Apple Pay" },
];

const EXPRESS = 28;

export function Checkout() {
  const ready = useHydrated();
  const lines = useCart();
  const account = useAccount();
  const [leaving, setLeaving] = useState(false);

  if (!ready) return <div className={styles.wait} />;

  // the bag is emptied a moment before the thank-you page opens
  if (!lines.length && !leaving) {
    return (
      <div className={`container ${styles.empty}`}>
        <h1>Nothing to check out</h1>
        <p>The bag is empty. Put something in it first.</p>
        <Button href="/shop">
          Shop everything
        </Button>
      </div>
    );
  }
  return <Desk key={account?.email ?? "guest"} account={account} onLeave={() => setLeaving(true)} />;
}

function Desk({ account, onLeave }: { account: Account | null; onLeave: () => void }) {
  const router = useRouter();
  const asked = useSearchParams().get("pay");
  const lines = useCart();
  const t = useTotals();
  const form = useRef<HTMLFormElement>(null);
  const paymentTimer = useRef<number | undefined>(undefined);

  const main = account?.addresses.find((x) => x.id === account.main);
  const [from, setFrom] = useState<string>(main?.id ?? "new");
  const picked = account?.addresses.find((x) => x.id === from);

  const d = checkoutDraft.get();
  const [email, setEmail] = useState(d.email);
  const [mailError, setMailError] = useState("");
  const [v, setV] = useState<AddressValues>(d.address ?? { ...EMPTY_ADDRESS, first: account?.first ?? "", last: account?.last ?? "", phone: account?.phone ?? "" });
  const [errors, setErrors] = useState<AddressErrors>({});
  const [keep, setKeep] = useState(true);
  const [express, setExpress] = useState(d.express);
  const [pay, setPay] = useState<Pay>(PAYMENTS.find((x) => x.key === (asked ?? d.pay))?.key ?? "card");
  const [decline, setDecline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const cancelPayment = useCallback(() => {
    if (paymentTimer.current === undefined) return;
    window.clearTimeout(paymentTimer.current);
    paymentTimer.current = undefined;
    setBusy(false);
  }, []);

  useLayoutEffect(() => {
    window.addEventListener("pagehide", cancelPayment);
    window.addEventListener("popstate", cancelPayment);
    return () => {
      window.removeEventListener("pagehide", cancelPayment);
      window.removeEventListener("popstate", cancelPayment);
      window.clearTimeout(paymentTimer.current);
      paymentTimer.current = undefined;
    };
  }, [cancelPayment]);

  useEffect(() => void checkoutDraft.set({ email, address: v, express, pay }), [email, v, express, pay]);

  const delivery = express ? { label: "Express", price: EXPRESS } : { label: "Standard", price: t.shipping };
  const total = t.sum - t.discount + delivery.price;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy || paymentTimer.current !== undefined) return;
    setPaymentError("");
    const wrongMail = account ? "" : emailError(email);
    const wrong = picked ? {} : checkAddress(v);
    setMailError(wrongMail);
    setErrors(wrong);
    const first = wrongMail ? "email" : firstWrong(wrong);
    if (first) {
      const el = form.current?.querySelector<HTMLInputElement>(`[name="${first}"]`);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "center" });
      return;
    }
    setBusy(true);
    // what a payment provider would take
    paymentTimer.current = window.setTimeout(() => {
      paymentTimer.current = undefined;
      if (!checkoutBagMatches(lines, t.promo?.code)) {
        setPaymentError("Your bag changed. Check the order summary and try again.");
        setBusy(false);
        return;
      }
      if (decline) return router.push(`/order/failed?with=${pay}`);
      const address: Address = picked ?? { ...v, id: "new" };
      if (account && !picked && keep) saveAddress(v);
      const order = placeOrder({
        email: account?.email ?? email,
        lines: lines.map((l) => {
          const p = lineInfo(l, lines);
          return { ...l, name: p.name, color: p.color, price: p.price };
        }),
        sum: t.sum,
        discount: t.discount,
        code: t.promo?.code,
        shipping: delivery.price,
        total,
        delivery: delivery.label,
        payment: pay === "card" ? "Card ending 4242" : pay === "paypal" ? "PayPal" : "Apple Pay",
        address,
      });
      onLeave();
      checkoutDraft.set({ email: "", address: null, express: false, pay: "card" });
      router.push(`/order/success?id=${order.id}`);
      clearCart();
    }, 1400);
  };

  return (
    <form ref={form} onSubmit={submit} noValidate className={`container ${styles.page}`}>
      <div className={styles.head}>
        <Link href="/cart" onNavigate={cancelPayment}>
          <Icon name="prev" size={18} />
          Back to the bag
        </Link>
        <h1>Checkout</h1>
      </div>

      <div className={styles.steps}>
        <section className={styles.step} aria-labelledby="c-contact">
          <div className={styles.label}>
            <h2 id="c-contact">Contact</h2>
            {account ? (
              <button type="button" onClick={signOut}>
                Sign out
              </button>
            ) : (
              <button type="button" onClick={() => openAuth()}>
                Sign in
              </button>
            )}
          </div>
          <div className={styles.body}>
            {account ? (
              <p>
                <strong>
                  {account.first} {account.last}
                </strong>
                , {account.email}
              </p>
            ) : (
              <div className={styles.half}>
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@mail.com"
                  value={email}
                  error={mailError}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (mailError) setMailError(emailError(e.target.value));
                  }}
                  onBlur={() => email && setMailError(emailError(email))}
                />
                <p className={styles.small}>For the receipt and the tracking link. No account needed.</p>
              </div>
            )}
          </div>
        </section>

        <section className={styles.step} aria-labelledby="c-address">
          <div className={styles.label}>
            <h2 id="c-address">Address</h2>
          </div>
          <div className={styles.body}>
            {account && account.addresses.length > 0 && (
              <div className={styles.choices} role="radiogroup" aria-label="Address">
                {account.addresses.map((a) => (
                  <label key={a.id} className={styles.choice}>
                    <input type="radio" name="address" checked={from === a.id} onChange={() => setFrom(a.id)} />
                    <span className={styles.mark} aria-hidden="true" />
                    <span>
                      <strong>
                        {a.line1}, {a.city}
                      </strong>
                      {a.first} {a.last}, {countryOf(a.country).name}
                    </span>
                  </label>
                ))}
                <label className={styles.choice}>
                  <input type="radio" name="address" checked={from === "new"} onChange={() => setFrom("new")} />
                  <span className={styles.mark} aria-hidden="true" />
                  <span>
                    <strong>Another address</strong>
                    Type it in
                  </span>
                </label>
              </div>
            )}
            {!picked && (
              <>
                <AddressFields v={v} errors={errors} onChange={setV} onErrors={setErrors} />
                {account && <Check label="Keep it in my addresses" checked={keep} onChange={setKeep} />}
              </>
            )}
          </div>
        </section>

        <section className={styles.step} aria-labelledby="c-delivery">
          <div className={styles.label}>
            <h2 id="c-delivery">Delivery</h2>
          </div>
          <div className={`${styles.body} ${styles.choices}`} role="radiogroup" aria-label="Delivery">
            <label className={styles.choice}>
              <input type="radio" name="delivery" checked={!express} onChange={() => setExpress(false)} />
              <span className={styles.mark} aria-hidden="true" />
              <span>
                <strong>Standard</strong>3 to 8 working days
              </span>
              <b>{t.shipping ? formatPrice(t.shipping) : "Free"}</b>
            </label>
            <label className={styles.choice}>
              <input type="radio" name="delivery" checked={express} onChange={() => setExpress(true)} />
              <span className={styles.mark} aria-hidden="true" />
              <span>
                <strong>Express</strong>2 to 3 working days
              </span>
              <b>{formatPrice(EXPRESS)}</b>
            </label>
          </div>
        </section>

        <section className={styles.step} aria-labelledby="c-pay">
          <div className={styles.label}>
            <h2 id="c-pay">Payment</h2>
          </div>
          <div className={styles.body}>
            <div className={styles.pays} role="radiogroup" aria-label="Payment">
              {PAYMENTS.map((p) => (
                <label key={p.key} className={styles.choice}>
                  <input type="radio" name="pay" checked={pay === p.key} onChange={() => setPay(p.key)} />
                  <span className={styles.mark} aria-hidden="true" />
                  <strong>{p.name}</strong>
                </label>
              ))}
            </div>
            {pay === "card" && (
              <div className={styles.card} aria-label="Test card">
                <span>4242 4242 4242 4242</span>
                <span>12 / 30</span>
                <span>123</span>
              </div>
            )}
            <p className={styles.small}>
              {pay === "card" ? "A test card is already in. This is a demo: real details are never asked for and nothing is charged." : "This is a demo: no window opens and nothing is charged."}
            </p>
            <Check label="Show me how a declined payment looks" checked={decline} onChange={setDecline} />
          </div>
        </section>
      </div>

      <aside className={styles.summary} aria-label="Order summary">
        <h2>Your order</h2>
        <ul role="list" className={styles.lines}>
          {lines.map((l) => (
            <BagLine key={l.slug + l.size} line={l} compact onRemove={() => removeLine(l)} />
          ))}
        </ul>
        {/* a form of its own, and a form cannot stand inside another */}
        <div className={styles.block}>
          <PromoForm plain />
        </div>
        <div className={styles.block}>
          <Totals delivery={delivery} />
          {paymentError && <p className={styles.paymentError} role="alert">{paymentError}</p>}
          <Button type="submit" block className={styles.go} disabled={busy}>
            {busy ? "Paying…" : `Pay ${formatPrice(total)}`}
          </Button>
          <p className={styles.note}>
            By paying you agree to the <Link href="/info/terms">terms</Link>. Duties are in the price.
          </p>
        </div>
      </aside>
    </form>
  );
}
