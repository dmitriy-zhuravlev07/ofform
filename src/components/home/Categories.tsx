import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { CATEGORIES } from "@/data/products";
import styles from "./Categories.module.css";

export function Categories() {
  return (
    <section className="section" aria-labelledby="types-title">
      <div className="container section-head">
        <h2 id="types-title">Shop by type</h2>
      </div>
      <ul role="list" className={`container ${styles.grid}`}>
        {CATEGORIES.map((c) => (
          <li key={c.slug} data-slug={c.slug} className={`hard ${styles.cell}`}>
            <Link href={`/shop/${c.slug}`} className={`frame ${styles.tile}`}>
              <span className="frame-in">
                <Image src={`/img/categories/${c.slug}.jpg`} alt="" fill sizes="(max-width: 760px) 50vw, 40vw" className={styles.img} />
              </span>
              <span className={styles.label}>
                {c.name}
                <Icon name="arrow" size={20} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
