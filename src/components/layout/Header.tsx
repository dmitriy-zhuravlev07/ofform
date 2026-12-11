"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { categoriesFor, countFor, FITS, type Fit } from "@/data/products";
import { openAuth, useAccount } from "@/lib/account";
import { openSearch } from "@/lib/search";
import { openBag, useCartCount, useWishlist } from "@/lib/cart";
import { CartToast } from "@/components/cart/CartToast";
import { HomeLink } from "./HomeLink";
import { MobileMenu } from "./MobileMenu";
import styles from "./Header.module.css";

const NAV = [
  { label: "Shop", href: "/shop" },
  { label: "New in", href: "/shop?new=1" },
  { label: "Print studio", href: "/custom" },
  { label: "About", href: "/about" },
];

/** The query decides between Shop and New in, so it needs its own Suspense boundary */
function Tab({ href, label }: { href: string; label: string }) {
  const path = usePathname();
  const fresh = useSearchParams().get("new");
  const isNew = path === "/shop" && fresh === "1";
  const current =
    href === "/shop" ? !isNew && (path.startsWith("/shop") || path.startsWith("/product")) : href.includes("new=1") ? isNew : path.startsWith(href);
  return (
    <Link href={href} className={styles.link} aria-current={current ? "page" : undefined}>
      {label}
    </Link>
  );
}

const QUICK = [
  { label: "Everything", href: "/shop" },
  { label: "New in", href: "/shop?new=1" },
  { label: "Sale", href: "/shop?sale=1" },
];

const FIT_PHOTO: Record<Fit, string> = { women: "/img/products/thermal-top-1.jpg", men: "/img/products/utility-vest-1.jpg" };

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [lastPath, setLastPath] = useState(path);
  const account = useAccount();
  const count = useCartCount();
  const saved = useWishlist().length;

  if (path !== lastPath) {
    setLastPath(path);
    setOpen(false);
    setDrop(false);
  }

  useEffect(() => {
    if (!open && !drop) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setDrop(false);
    };
    if (open) document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, drop]);

  return (
    <>
      <div className={styles.bar}>
        <p>
          <span className={styles.long}>Your design on any blank piece, starting from one</span>
          <span className={styles.short}>Your design, from one piece</span>
        </p>
        <Link href="/custom">Open the print studio</Link>
      </div>

      <header className={styles.header}>
        <HomeLink className={styles.logo} onClick={() => setOpen(false)} />

        <nav aria-label="Main" className={styles.nav}>
          <ul role="list">
            {NAV.map((n) => {
              const isShop = n.href === "/shop";
              return (
                <li
                  key={n.href}
                  className={isShop ? styles.shopTab : undefined}
                  data-open={(isShop && drop) || undefined}
                  onPointerEnter={isShop ? (e) => e.pointerType === "mouse" && setDrop(true) : undefined}
                  onPointerLeave={isShop ? (e) => e.pointerType === "mouse" && setDrop(false) : undefined}
                >
                  <span className={styles.tab}>
                    <Suspense
                      fallback={
                        <Link href={n.href} className={styles.link}>
                          {n.label}
                        </Link>
                      }
                    >
                      <Tab href={n.href} label={n.label} />
                    </Suspense>
                    {isShop && (
                      <button type="button" className={styles.dropToggle} aria-expanded={drop} aria-controls="shop-drop" aria-label="Shop by type" onClick={() => setDrop(!drop)}>
                        <Icon name="chevron" size={16} />
                      </button>
                    )}
                  </span>
                  {isShop && (
                      <div id="shop-drop" className={styles.drop} hidden={!drop} onClick={(e) => (e.target as Element).closest("a") && setDrop(false)}>
                        {FITS.map((f) => (
                          <div key={f.key} className={styles.zone}>
                            <Link href={`/shop?for=${f.key}`} className={styles.zonePhoto} tabIndex={-1} aria-hidden="true">
                              <Image src={FIT_PHOTO[f.key]} alt="" fill sizes="420px" />
                              <span>{f.name}</span>
                            </Link>
                            <ul role="list" aria-label={f.name}>
                              <li>
                                <Link href={`/shop?for=${f.key}`}>
                                  All {f.key}swear
                                  <small>{countFor(f.key)}</small>
                                </Link>
                              </li>
                              {categoriesFor(f.key).map((c) => (
                                <li key={c.slug}>
                                  <Link href={`/shop/${c.slug}?for=${f.key}`}>
                                    {c.name}
                                    <small>{countFor(f.key, c.slug)}</small>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        <ul role="list" className={styles.quick}>
                          {QUICK.map((q) => (
                            <li key={q.href}>
                              <Link href={q.href}>
                                {q.label}
                                <Icon name="arrow" size={22} />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.actions}>
          <Link
            href="/search"
            className={styles.search}
            aria-label="Search"
            onClick={(e) => {
              if (e.ctrlKey || e.metaKey || e.shiftKey) return;
              e.preventDefault();
              setOpen(false);
              openSearch();
            }}
          >
            <Icon name="search" size={20} />
            <span>Search</span>
          </Link>
          <Link
            href="/account"
            className={`${styles.cell} ${styles.wide}`}
            aria-label={account ? `Account, ${account.first}` : "Sign in"}
            onClick={(e) => {
              if (account || e.ctrlKey || e.metaKey || e.shiftKey || path.startsWith("/account")) return;
              e.preventDefault();
              openAuth();
            }}
          >
            {account ? <span className={styles.initial}>{account.first[0]?.toUpperCase()}</span> : <Icon name="user" size={22} />}
          </Link>
          <Link href="/account/wishlist" className={`${styles.cell} ${styles.wide}`} aria-label={`Wishlist, ${saved} saved`}>
            <Icon name="heart" size={22} />
            {saved > 0 && <span className={styles.badge}>{saved}</span>}
          </Link>
          <Link
            href="/cart"
            className={styles.bag}
            aria-label={`Bag, ${count} items`}
            onClick={(e) => {
              // the drawer is a shortcut, on the bag page itself there is nothing to open
              if (e.ctrlKey || e.metaKey || e.shiftKey || path === "/cart") return;
              e.preventDefault();
              openBag();
            }}
          >
            <Icon name="bag" size={20} />
            <span className={styles.bagText}>Bag</span>
            <span className={styles.count} data-empty={count === 0 || undefined}>
              {count}
            </span>
          </Link>
          <button
            type="button"
            className={`${styles.cell} ${styles.burger}`}
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={(e) => {
              // the announcement scrolls away, so the menu starts where the header ends right now
              const bottom = e.currentTarget.closest("header")!.getBoundingClientRect().bottom;
              document.documentElement.style.setProperty("--menu-top", `${bottom}px`);
              setOpen(!open);
            }}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>

        <CartToast />
      </header>

      <div id="menu" className={styles.menu} hidden={!open} onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}>
        <Suspense>
          <MobileMenu onClose={() => setOpen(false)} />
        </Suspense>
      </div>
    </>
  );
}
