"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { categoriesFor, countFor, FITS } from "@/data/products";
import { openAuth, useAccount } from "@/lib/account";
import { useWishlist } from "@/lib/cart";
import styles from "./MobileMenu.module.css";

const PAGES = [
  { label: "New in", href: "/shop?new=1" },
  { label: "Sale", href: "/shop?sale=1" },
  { label: "Print studio", href: "/custom" },
  { label: "About", href: "/about" },
  { label: "Help", href: "/help" },
];

/** Every page is one row. Women and Men unfold their types in place, the account stands at the bottom */
export function MobileMenu({ onClose }: { onClose: () => void }) {
  const path = usePathname();
  const q = useSearchParams().toString();
  const here = q ? `${path}?${q}` : path;
  const account = useAccount();
  const saved = useWishlist().length;

  return (
    <div className={styles.menu}>
      <nav aria-label="Mobile" className={styles.list}>
        {FITS.map((f) => (
          <details key={f.key} name="menu-fit">
            <summary>
              {f.name}
              <Icon name="chevron" size={20} />
            </summary>
            <ul role="list">
              <li data-all="">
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
          </details>
        ))}
        <ul role="list">
          {PAGES.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className={styles.row} aria-current={here === p.href ? "page" : undefined}>
                {p.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/account/wishlist" className={styles.row} aria-current={here === "/account/wishlist" ? "page" : undefined}>
              Wishlist
              {saved > 0 && <small>{saved}</small>}
            </Link>
          </li>
        </ul>
      </nav>

      <div className={styles.foot}>
        {account ? (
          <Link href="/account" className={styles.me}>
            <span className={styles.initial}>{account.first[0]?.toUpperCase()}</span>
            <span>
              <strong>{account.first}</strong>
              Orders, designs, details
            </span>
            <Icon name="arrow" />
          </Link>
        ) : (
          <div className={styles.buttons}>
            <Button
              onClick={() => {
                onClose();
                openAuth("in");
              }}
            >
              Sign in
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                onClose();
                openAuth("new");
              }}
            >
              Create account
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
