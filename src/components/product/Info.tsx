import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { detailOf } from "@/data/details";
import { formatPrice, type Product } from "@/data/products";
import { FREE_FROM, SHIPPING } from "@/lib/cart";
import styles from "./Info.module.css";

/** Rows that open one at a time: short facts here, the long reading is on the help page */
export function Info({ product: p }: { product: Product }) {
  const d = detailOf(p.slug);
  const parts = [
    {
      title: "Details",
      body: (
        <div className={styles.text}>
          <p>{p.description}</p>
          <ul>
            {d.points.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      ),
    },
    { title: "Fabric and care", body: <Rows rows={[["Fabric", p.material], ...d.care]} /> },
    {
      title: "Shipping",
      body: (
        <Rows
          rows={[
            ["Leaves us", "Within two working days"],
            ["On the way", "3 to 8 working days, tracked"],
            ["Price", `${formatPrice(SHIPPING)} worldwide, free from ${formatPrice(FREE_FROM)}`],
            ["Duties", "Included, nothing to pay at the door"],
          ]}
          link={["All about shipping", "/help#shipping"]}
        />
      ),
    },
    {
      title: "Returns",
      body: (
        <Rows
          rows={[
            ["Time", "30 days from delivery"],
            ["Condition", "Unworn, with the label on"],
            ["Price", "Free, the label is in the box"],
            ["Except", "Pieces with your own print"],
          ]}
          link={["How to return", "/help#returns"]}
        />
      ),
    },
  ];

  return (
    <div className={styles.info}>
      {parts.map((x, i) => (
        <details key={x.title} name="piece" open={i === 0}>
          <summary>
            {x.title}
            <Icon name="chevron" size={20} />
          </summary>
          <div className={styles.body}>{x.body}</div>
        </details>
      ))}
    </div>
  );
}

function Rows({ rows, link }: { rows: readonly (readonly string[])[]; link?: [string, string] }) {
  return (
    <>
      <dl className={styles.rows}>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {link && (
        <Link href={link[1]} className={styles.link}>
          {link[0]}
        </Link>
      )}
    </>
  );
}
