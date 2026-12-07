"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { openAuth, signOut, useAccount } from "@/lib/account";
import { useHydrated } from "@/lib/cart";
import { AuthForm } from "./AuthForm";
import styles from "./Shell.module.css";

const NAV = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/wishlist", label: "Wishlist", open: true },
  { href: "/account/designs", label: "Designs", open: true },
  { href: "/account/settings", label: "Details" },
];

/** Wishlist and designs work without signing in, the rest asks first and then stays on the same page */
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const ready = useHydrated();
  const account = useAccount();
  const here = NAV.find((n) => n.href === path) ?? NAV.find((n) => n.href !== "/account" && path.startsWith(n.href)) ?? NAV[0];

  // on a phone the tabs scroll sideways
  const side = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = side.current;
    const tab = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && tab) el.scrollLeft = tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2;
  }, [path, ready, account]);

  if (!ready) return <div className={styles.wait} />;

  if (!account && !here.open) {
    return (
      <div className={`container ${styles.gate}`}>
        <div>
          <h1>{here.label === "Overview" ? "Your account" : here.label}</h1>
          <p>Orders, designs and your sizes in one place. This is a demo, the account is gone when you close the tab.</p>
        </div>
        <div className={styles.box}>
          <AuthForm />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <aside ref={side} className={styles.side}>
        <nav aria-label="Account">
          <ul role="list">
            {NAV.filter((n) => account || n.open).map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={n === here ? "page" : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              {account ? (
                <button type="button" onClick={signOut}>
                  Sign out
                </button>
              ) : (
                <button type="button" onClick={() => openAuth()}>
                  Sign in
                  <Icon name="user" size={20} />
                </button>
              )}
            </li>
          </ul>
        </nav>
      </aside>
      <div className={styles.main}>{children}</div>
    </div>
  );
}
