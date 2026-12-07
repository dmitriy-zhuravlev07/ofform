"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { DesignView } from "@/components/print/DesignView";
import { Button } from "@/components/ui/Button";
import { Check, Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "@/components/ui/ProductCard";
import { Select } from "@/components/ui/Select";
import { blankOf, colorOf } from "@/data/blanks";
import { countryOf } from "@/data/countries";
import { bySlug, formatPrice } from "@/data/products";
import { arrival, cancelOrder, formatDate, removeAddress, resetDemo, saveAddress, stillSold, updateAccount, useAccount, useOrder, useOrders, type Address, type Order } from "@/lib/account";
import { addToCart, notify, rememberSize, useSizes, useWishlist } from "@/lib/cart";
import { forgetDesign, isPrint, prints, saved, unitPrice } from "@/lib/design";
import { required } from "@/lib/validate";
import { AddressFields, checkAddress, EMPTY_ADDRESS, firstWrong, type AddressErrors, type AddressValues } from "./AddressForm";
import { AddressText, Lines, Progress, StatusTag, Sums, Thumb } from "./OrderParts";
import styles from "./Pages.module.css";

const useDesigns = () => {
  const all = prints.use();
  return saved
    .use()
    .map((id) => all[id])
    .filter(Boolean);
};

const wished = (slugs: string[]) => slugs.filter(stillSold).map(bySlug);

/* ── Overview: one order on top, the rest is a line each ── */

export function Overview() {
  const a = useAccount()!;
  const last = useOrders(a.email)[0];
  const wish = wished(useWishlist()).length;
  const designs = useDesigns().length;
  const main = a.addresses.find((x) => x.id === a.main);
  const s = useSizes();
  const sizes = [s.top, s.waist && `waist ${s.waist}`].filter(Boolean).join(", ");

  const rows = [
    { label: "Wishlist", value: wish ? `${wish} ${wish === 1 ? "piece" : "pieces"}` : "Empty", href: "/account/wishlist" },
    { label: "Designs", value: designs ? `${designs} saved` : "None yet", href: "/account/designs" },
    { label: "Address", value: main ? `${main.line1}, ${main.city}` : "Not set", href: "/account/settings#addresses" },
    { label: "Sizes", value: sizes || "Not set", href: "/account/settings#sizes" },
  ];

  return (
    <>
      <div className={styles.head}>
        <h1>Hello, {a.first}</h1>
      </div>

      {last ? (
        <Link href={`/account/orders/${last.id}`} className={styles.last}>
          <div className={styles.thumbs}>
            {last.lines.slice(0, 3).map((l) => (
              <Thumb key={l.slug + l.size} slug={l.slug} />
            ))}
          </div>
          <div>
            <StatusTag status={last.status} />
            <strong>{last.status === "delivered" || last.status === "cancelled" ? last.id : `Arrives ${arrival(last)}`}</strong>
            <span>
              {last.id}, {formatPrice(last.total)}
            </span>
          </div>
          <Icon name="arrow" />
        </Link>
      ) : (
        <Empty title="No orders yet" text="The first one shows up here the moment it is placed." href="/shop" action="Shop everything" />
      )}

      <ul role="list" className={styles.rows}>
        {rows.map((r) => (
          <li key={r.label}>
            <Link href={r.href}>
              <span>{r.label}</span>
              <strong>{r.value}</strong>
              <Icon name="arrow" size={20} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ── Orders ── */

export function Orders() {
  const a = useAccount()!;
  const orders = useOrders(a.email);
  return (
    <>
      <div className={styles.head}>
        <h1>Orders</h1>
      </div>
      {orders.length ? (
        <ul role="list" className={styles.orders}>
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/account/orders/${o.id}`} className={styles.order}>
                <div>
                  <strong>{o.id}</strong>
                  <span>{formatDate(o.date)}</span>
                </div>
                <div className={styles.thumbs}>
                  {o.lines.slice(0, 5).map((l) => (
                    <Thumb key={l.slug + l.size} slug={l.slug} />
                  ))}
                </div>
                <StatusTag status={o.status} />
                <div>{formatPrice(o.total)}</div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="No orders yet" text="The first one shows up here the moment it is placed." href="/shop" action="Shop everything" />
      )}
    </>
  );
}

export function OrderPage({ id }: { id: string }) {
  const a = useAccount()!;
  const o = useOrder(id);

  if (!o || o.email !== a.email) return <Empty title="No such order" text={`There is no order ${id} in this account.`} href="/account/orders" action="All orders" />;

  const again = (order: Order) => {
    const lines = order.lines.filter((l) => (isPrint(l.slug) ? prints.get()[l.slug.slice(6)] : stillSold(l.slug) && !bySlug(l.slug).soldOut.includes(l.size)));
    if (!lines.length) return notify({ title: "Nothing to add", detail: "These pieces are sold out" });
    addToCart(
      lines.map((l) => ({ slug: l.slug, size: l.size, qty: l.qty })),
      { title: "Added to bag", detail: lines.length < order.lines.length ? "Everything that is still in stock" : `Everything from ${order.id}` },
    );
  };

  return (
    <>
      <div className={styles.head}>
        <div>
          <Link href="/account/orders" className={styles.up}>
            <Icon name="prev" size={18} />
            Orders
          </Link>
          <h1>{o.id}</h1>
          <p>
            {formatDate(o.date)}
            {o.status !== "delivered" && o.status !== "cancelled" && `, arrives ${arrival(o)}`}
          </p>
        </div>
        <div className={styles.actions}>
          <Button onClick={() => again(o)}>Buy again</Button>
          {o.status === "placed" && (
            <Button variant="outline" onClick={() => cancelOrder(o.id)}>
              Cancel
            </Button>
          )}
        </div>
      </div>
      <Progress status={o.status} />
      <div className={styles.sheet}>
        <Lines lines={o.lines} />
        <div className={styles.sheetSide}>
          <Sums order={o} />
          <div>
            <h2>To</h2>
            <AddressText address={o.address} />
          </div>
          <div>
            <h2>Paid with</h2>
            <p>{o.payment}</p>
          </div>
          {(o.status === "shipped" || o.status === "delivered") && (
            <Link href={`/help?order=${o.id}#contact`} className={styles.link}>
              Return something
            </Link>
          )}
        </div>
      </div>
    </>
  );
}

/* ── Wishlist, designs ── */

export function Wishlist() {
  const items = wished(useWishlist());
  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>Wishlist</h1>
          {items.length > 0 && (
            <p>
              {items.length} {items.length === 1 ? "piece" : "pieces"}
            </p>
          )}
        </div>
      </div>
      {items.length ? (
        <ul role="list" className={styles.grid}>
          {items.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} sizes="(max-width: 960px) 46vw, 24vw" />
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="Nothing saved" text="Press a heart on any piece and it waits here, signed in or not." href="/shop" action="Shop everything" />
      )}
    </>
  );
}

export function Designs() {
  const items = useDesigns();
  return (
    <>
      <div className={styles.head}>
        <h1>Designs</h1>
        {items.length > 0 && (
          <Button href="/custom">
            Start a new one
          </Button>
        )}
      </div>
      {items.length ? (
        <ul role="list" className={styles.grid}>
          {items.map((d) => (
            <li key={d.id} className={styles.design}>
              <Link href={`/custom?design=${d.id}`} aria-label={`Open the printed ${blankOf(d.piece).name.toLowerCase()}`}>
                <DesignView design={d} side={d.layers.front.length ? "front" : "back"} sizes="(max-width: 960px) 46vw, 24vw" alt="" />
              </Link>
              <div className={styles.designFoot}>
                <p>
                  Printed {blankOf(d.piece).name.toLowerCase()}
                  <small>
                    {colorOf(d.color).name}, {formatPrice(unitPrice(d, 1))}
                  </small>
                </p>
                <button type="button" aria-label="Delete this design" onClick={() => forgetDesign(d.id)}>
                  <Icon name="trash" size={20} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="No designs yet" text="Save one in the print studio, or move a printed piece here from the bag." href="/custom" action="Open the print studio" />
      )}
    </>
  );
}

/* ── Details: profile, addresses, sizes and the demo on one sheet ── */

function AddressEditor({ start, name, onDone }: { start: Address | null; name: { first: string; last: string; phone: string }; onDone: () => void }) {
  const [v, setV] = useState<AddressValues>(start ?? { ...EMPTY_ADDRESS, first: name.first, last: name.last, phone: name.phone });
  const [errors, setErrors] = useState<AddressErrors>({});

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const wrong = checkAddress(v);
    setErrors(wrong);
    const first = firstWrong(wrong);
    if (first) return e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
    saveAddress({ ...v, id: start?.id });
    notify({ title: "Address saved", detail: `${v.line1}, ${v.city}` });
    onDone();
  };

  return (
    <form onSubmit={submit} noValidate className={styles.form}>
      <AddressFields v={v} errors={errors} onChange={setV} onErrors={setErrors} />
      <div className={styles.formFoot}>
        <Button type="submit">Save address</Button>
        <button type="button" className={styles.link} onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

const TOP = ["XS", "S", "M", "L", "XL"];
const WAIST = ["28", "30", "32", "34", "36"];
const none = { value: "", label: "Not set" };

export function Settings() {
  const a = useAccount()!;
  const s = useSizes();
  const [v, setV] = useState({ first: a.first, last: a.last, phone: a.phone });
  const [error, setError] = useState("");
  const [edit, setEdit] = useState<Address | "new" | null>(null);
  const [sure, setSure] = useState(false);
  const changed = v.first !== a.first || v.last !== a.last || v.phone !== a.phone;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const wrong = required(v.first, "your first name");
    setError(wrong);
    if (wrong) return;
    updateAccount({ first: v.first.trim(), last: v.last.trim(), phone: v.phone.trim() });
    notify({ title: "Saved", detail: "Your details are up to date" });
  };

  return (
    <>
      <div className={styles.head}>
        <h1>Details</h1>
      </div>
      <div className={styles.details}>
        <section aria-labelledby="d-you">
          <h2 id="d-you">You</h2>
          <form onSubmit={submit} noValidate className={styles.form}>
            <div className={styles.pair}>
              <Field
                label="First name"
                autoComplete="given-name"
                placeholder="Alex"
                value={v.first}
                error={error}
                onChange={(e) => {
                  setV({ ...v, first: e.target.value });
                  setError("");
                }}
              />
              <Field label="Last name" optional autoComplete="family-name" placeholder="Rivera" value={v.last} onChange={(e) => setV({ ...v, last: e.target.value })} />
              <Field label="Email" value={a.email} readOnly />
              <Field label="Phone" optional type="tel" autoComplete="tel" placeholder="+1 555 010 2030" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} />
            </div>
            <div className={styles.formFoot}>
              <Button type="submit" disabled={!changed}>
                Save
              </Button>
              <Check label="Write to me about new drops" checked={a.news} onChange={(news) => updateAccount({ news })} />
            </div>
          </form>
        </section>

        <section id="addresses" aria-labelledby="d-addresses">
          <h2 id="d-addresses">Addresses</h2>
          {edit ? (
            <AddressEditor start={edit === "new" ? null : edit} name={a} onDone={() => setEdit(null)} />
          ) : (
            <div className={styles.form}>
              {a.addresses.length > 0 && (
                <ul role="list" className={styles.addresses}>
                  {a.addresses.map((x) => (
                    <li key={x.id}>
                      <label>
                        <input type="radio" name="main-address" checked={x.id === a.main} onChange={() => updateAccount({ main: x.id })} />
                        <span className={styles.mark} aria-hidden="true" />
                        <span>
                          <strong>
                            {x.line1}, {x.city}
                          </strong>
                          {x.first} {x.last}, {countryOf(x.country).name}
                        </span>
                      </label>
                      <button type="button" onClick={() => setEdit(x)}>
                        Edit
                      </button>
                      <button type="button" aria-label={`Delete ${x.line1}`} onClick={() => removeAddress(a, x.id)}>
                        <Icon name="trash" size={18} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className={styles.formFoot}>
                <Button variant="outline" onClick={() => setEdit("new")}>
                  Add an address
                </Button>
                {a.addresses.length > 1 && <span className={styles.hint}>The marked one is used at the checkout.</span>}
              </div>
            </div>
          )}
        </section>

        <section id="sizes" aria-labelledby="d-sizes">
          <h2 id="d-sizes">Sizes</h2>
          <div className={styles.pair}>
            <div>
              <p className={styles.fieldLabel}>Clothing</p>
              <Select label="Clothing size" value={s.top ?? ""} options={[none, ...TOP.map((value) => ({ value }))]} onChange={(x) => rememberSize(x, "top")} />
            </div>
            <div>
              <p className={styles.fieldLabel}>Waist, inches</p>
              <Select label="Waist size" value={s.waist ?? ""} options={[none, ...WAIST.map((value) => ({ value }))]} onChange={(x) => rememberSize(x, "waist")} />
            </div>
          </div>
        </section>

        <section aria-labelledby="d-demo">
          <h2 id="d-demo">This demo</h2>
          <div className={styles.form}>
            <p>The account and its orders are gone when you close the tab. The bag, the wishlist and designs stay in this browser.</p>
            <div className={styles.formFoot}>
              {sure ? (
                <>
                  <Button onClick={resetDemo}>Yes, wipe everything</Button>
                  <button type="button" className={styles.link} onClick={() => setSure(false)}>
                    Keep it
                  </button>
                </>
              ) : (
                <Button variant="outline" onClick={() => setSure(true)}>
                  Wipe everything
                </Button>
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function Empty({ title, text, href, action }: { title: string; text: string; href?: string; action?: string }) {
  return (
    <div className={styles.empty}>
      <h2>{title}</h2>
      <p>{text}</p>
      {href && (
        <Button href={href}>
          {action}
        </Button>
      )}
    </div>
  );
}
