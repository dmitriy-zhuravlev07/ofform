import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import styles from "./Service.module.css";

const ITEMS = [
  { title: "Worldwide shipping", text: "Tracked, 3 to 8 working days. Duties are in the price you see.", href: "/help#shipping" },
  { title: "30 days to return", text: "Unworn, with the label on. The way back is on us.", href: "/help#returns" },
  { title: "Find your size", text: "Every piece measured flat, in centimetres and inches.", href: "/help#sizes" },
  { title: "Talk to a person", text: "We answer within a working day, print files included.", href: "/help#contact" },
];

export function Service() {
  return (
    <section className={`flush-end ${styles.section}`} aria-label="Service">
      <ul role="list" className={styles.grid}>
        {ITEMS.map((i) => (
          <li key={i.title}>
            <Link href={i.href}>
              <h3>
                {i.title}
                <Icon name="arrow" size={22} />
              </h3>
              <p>{i.text}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
