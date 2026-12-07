"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "@/components/ui/ProductCard";
import { Select } from "@/components/ui/Select";
import { CATEGORIES, FITS, PRODUCTS, type Product } from "@/data/products";
import { apply, chips as getChips, EMPTY, facets as getFacets, heading, parseFilters, SORTS, toUrl, type Filters, type SortKey } from "@/lib/filters";
import { createStore } from "@/lib/store";
import { FilterPanel } from "./FilterPanel";
import { SideScroll } from "./SideScroll";
import styles from "./Shop.module.css";

const view = createStore("ofform-shop-view", { side: true, small: false });

const pieces = (n: number) => `${n} ${n === 1 ? "piece" : "pieces"}`;

/** Reads the filters from the address. Wrap in Suspense */
export function Shop() {
  const path = usePathname();
  const params = useSearchParams();
  const address = `${path}?${params}`;
  const parsed = useMemo(() => parseFilters(path, params), [path, params]);
  // the address catches up a moment later, so quick clicks in a row are kept here
  const [ahead, setAhead] = useState<{ address: string; filters: Filters } | null>(null);

  const onChange = (next: Filters) => {
    setAhead({ address, filters: next });
    // the router follows the history, so filters apply without a request
    window.history.replaceState(null, "", toUrl(next));
  };

  return <ShopView filters={ahead?.address === address ? ahead.filters : parsed} onChange={onChange} />;
}

export function ShopView({ filters: f, onChange }: { filters: Filters; onChange?: (next: Filters) => void }) {
  const facets = useMemo(() => getFacets(PRODUCTS, f), [f]);
  const items = useMemo(() => apply(PRODUCTS, f), [f]);
  const chips = getChips(f, PRODUCTS);
  const { side, small } = view.use();
  const drawer = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const title = heading(f);
  const intro = f.types.length === 1 ? CATEGORIES.find((c) => c.slug === f.types[0])!.intro : "Wear it as is, or start from a blank in the print studio.";

  /** Deep in the list the result may become shorter, so go back to its start */
  const toTop = () => {
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  };

  const change = (next: Filters) => {
    onChange?.(next);
    toTop();
  };

  const reset = () => change({ ...EMPTY, sort: f.sort });

  useEffect(() => {
    document.title = `${title} | OFFORM`;
  }, [title]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 961px)");
    const close = () => mq.matches && drawer.current?.close();
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, []);

  const fits = (
    <div className={styles.fits} role="group" aria-label="Shop for">
      <button type="button" aria-pressed={!f.fit} onClick={() => change({ ...f, fit: null })}>
        All
      </button>
      {FITS.map((x) => (
        <button key={x.key} type="button" aria-pressed={f.fit === x.key} onClick={() => change({ ...f, fit: x.key })}>
          {x.name}
        </button>
      ))}
    </div>
  );

  const badge = chips.length > 0 && <span className={styles.badge}>{chips.length}</span>;

  return (
    <div className={styles.shop} data-side={side || undefined}>
      <header className={`container ${styles.head}`}>
        <div>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
        {fits}
      </header>

      <div ref={top} className={styles.anchor} />
      <div className={styles.bar}>
        <button type="button" className={`${styles.barBtn} ${styles.toggle}`} aria-expanded={side} aria-controls="shop-side" onClick={() => view.set({ ...view.get(), side: !side })}>
          <Icon name="filter" size={20} />
          {side ? "Hide filters" : "Show filters"}
          {badge}
        </button>
        <button type="button" className={`${styles.barBtn} ${styles.open}`} aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>
          <Icon name="filter" size={20} />
          Filters
          {badge}
        </button>

        <div className={styles.chips} data-empty={!chips.length || undefined}>
          {chips.length > 0 && (
            <ul role="list" aria-label="Active filters">
              {chips.map((c) => (
                <li key={c.key}>
                  <button type="button" className={styles.chip} aria-label={`Remove ${c.label}`} onClick={() => change(c.without)}>
                    {c.label}
                    <Icon name="close" size={14} />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" className={styles.clear} onClick={reset}>
                  Clear all
                </button>
              </li>
            </ul>
          )}
        </div>

        <p className={styles.total} aria-live="polite">
          {pieces(items.length)}
        </p>
        <Select className={styles.sort} label="Sort by" value={f.sort} options={SORTS.map((s) => ({ value: s.key, label: s.label }))} onChange={(sort) => change({ ...f, sort: sort as SortKey })} />
        <div className={styles.density} role="group" aria-label="Card size">
          <button type="button" aria-label="Large cards" aria-pressed={!small} onClick={() => view.set({ ...view.get(), small: false })}>
            <Icon name="large" size={20} />
          </button>
          <button type="button" aria-label="Small cards" aria-pressed={small} onClick={() => view.set({ ...view.get(), small: true })}>
            <Icon name="small" size={20} />
          </button>
        </div>
      </div>

      <div className={styles.layout}>
        <aside id="shop-side" className={styles.side} aria-label="Filters" hidden={!side}>
          <SideScroll>
            <FilterPanel value={f} facets={facets} onChange={change} id="side" />
          </SideScroll>
        </aside>

        <div className={styles.main}>
          <h2 className="visually-hidden">Products</h2>
          {items.length > 0 ? (
            <ul role="list" className={styles.grid} data-small={small || undefined}>
              {items.map((p, i) => (
                <Item key={p.slug} product={p} eager={i < 3} promo={i === 5 && !chips.length} />
              ))}
            </ul>
          ) : (
            <Empty filters={f} onPick={change} onReset={reset} />
          )}
        </div>
      </div>

      <dialog ref={drawer} className={styles.drawer} aria-label="Filters" onClick={(e) => e.target === drawer.current && drawer.current?.close()}>
        <div className={styles.drawerIn}>
          <div className={styles.drawerHead}>
            <p>Filters</p>
            <button type="button" aria-label="Close filters" onClick={() => drawer.current?.close()}>
              <Icon name="close" />
            </button>
          </div>
          <div className={styles.drawerBody}>
            {fits}
            <FilterPanel value={f} facets={facets} onChange={(next) => onChange?.(next)} id="drawer" />
          </div>
          <div className={styles.drawerFoot}>
            <Button variant="outline" onClick={reset} disabled={!chips.length}>
              Clear
            </Button>
            <Button
              onClick={() => {
                drawer.current?.close();
                toTop();
              }}
            >
              Show {pieces(items.length)}
            </Button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function Item({ product, promo, eager }: { product: Product; promo: boolean; eager: boolean }) {
  return (
    <>
      {promo && (
        <li className={styles.promo}>
          <Link href="/custom">
            <span className={styles.promoTitle}>Not finding it? Print it</span>
            <span className={styles.promoGo}>
              Open the print studio <Icon name="arrow" size={20} />
            </span>
          </Link>
        </li>
      )}
      <li>
        <ProductCard product={product} eager={eager} sizes="(max-width: 960px) 50vw, 30vw" />
      </li>
    </>
  );
}

/** Says which filter is in the way instead of a dead end */
function Empty({ filters, onPick, onReset }: { filters: Filters; onPick: (f: Filters) => void; onReset: () => void }) {
  const ways = getChips(filters, PRODUCTS)
    .map((c) => ({ ...c, n: apply(PRODUCTS, c.without).length }))
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 4);

  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>Nothing fits all of that</p>
      {ways.length > 0 && (
        <>
          <p>Drop one filter and you get:</p>
          <ul role="list">
            {ways.map((w) => (
              <li key={w.key}>
                <button type="button" onClick={() => onPick(w.without)}>
                  Without {w.label}
                  <span>{pieces(w.n)}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <Button onClick={onReset}>Clear all filters</Button>
    </div>
  );
}
