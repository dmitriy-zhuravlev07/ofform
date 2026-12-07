import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { HomeLink } from "./HomeLink";
import { Newsletter } from "./Newsletter";
import styles from "./Footer.module.css";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "Women", href: "/shop?for=women" },
      { label: "Men", href: "/shop?for=men" },
      { label: "New in", href: "/shop?new=1" },
      { label: "Print studio", href: "/custom" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Shipping", href: "/help#shipping" },
      { label: "Returns", href: "/help#returns" },
      { label: "Size guide", href: "/help#sizes" },
      { label: "Contact", href: "/help#contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My account", href: "/account" },
      { label: "Orders", href: "/account/orders" },
      { label: "Wishlist", href: "/account/wishlist" },
      { label: "My designs", href: "/account/designs" },
    ],
  },
];

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <HomeLink className={styles.logo} />
          <Newsletter />
        </div>
        <div className={styles.columns}>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className={styles.title}>{c.title}</h2>
              <ul role="list">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className={styles.legal}>
        <div className={`container ${styles.legalIn}`}>
          <p>© 2026 OFFORM. Portfolio project, nothing here is for sale.</p>
          <p className={styles.legalLinks}>
            <Link href="/about">About</Link>
            <Link href="/info/terms">Terms</Link>
            <Link href="/info/privacy">Privacy</Link>
          </p>
          <a href="#top" className={styles.toTop}>
            Back to top
            <Icon name="up" size={18} />
          </a>
        </div>
      </div>
    </footer>
  );
}
