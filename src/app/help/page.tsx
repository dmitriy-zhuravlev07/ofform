import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ContactForm } from "@/components/help/ContactForm";
import styles from "@/components/help/Help.module.css";
import { SideNav } from "@/components/help/SideNav";
import { SizeTabs } from "@/components/help/SizeTabs";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { EMAIL, RETURN_STEPS, SHIPPING_TABLE, TOPICS } from "@/data/help";
import { page } from "@/lib/meta";

export const metadata: Metadata = page("Help", "Shipping, returns, sizes, payment and the print studio. Or write to a person.");

const NAV = [...TOPICS.map((t) => ({ id: t.id, title: t.title })), { id: "contact", title: "Contact" }];

const EXTRA: Record<string, ReactNode> = {
  shipping: (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Way</th>
          <th scope="col">Time</th>
          <th scope="col">Price</th>
        </tr>
      </thead>
      <tbody>
        {SHIPPING_TABLE.map((r) => (
          <tr key={r.name}>
            <th scope="row">{r.name}</th>
            <td>{r.time}</td>
            <td>{r.price}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
  returns: (
    <ol className={styles.steps}>
      {RETURN_STEPS.map((s) => (
        <li key={s.title}>
          <strong>{s.title}</strong>
          {s.text}
        </li>
      ))}
    </ol>
  ),
  sizes: <SizeTabs />,
};

const AFTER: Record<string, ReactNode> = {
  returns: (
    <div className={styles.more}>
      <Button href="/account/orders">Open my orders</Button>
    </div>
  ),
  print: (
    <div className={styles.more}>
      <Button href="/custom">Open the print studio</Button>
    </div>
  ),
};

export default function HelpPage() {
  return (
    <div className="flush-end">
      <div className={`container ${styles.head}`}>
        <h1>Help</h1>
        <p>
          The short answers are here. If yours is not, <Link href="#contact" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>write to a person</Link>.
        </p>
      </div>
      <div className={styles.frame}>
        <SideNav label="Help" items={NAV} />
        <div className={styles.main}>
          {TOPICS.map((t) => (
            <section key={t.id} id={t.id} className={styles.part} aria-labelledby={`h-${t.id}`}>
              <h2 id={`h-${t.id}`}>{t.title}</h2>
              <p className={styles.lead}>{t.lead}</p>
              {EXTRA[t.id]}
              <div className={styles.faq}>
                {t.faq.map((f) => (
                  <details key={f.q}>
                    <summary>
                      {f.q}
                      <Icon name="chevron" size={20} />
                    </summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
              {AFTER[t.id]}
            </section>
          ))}
          <section id="contact" className={styles.part} aria-labelledby="h-contact">
            <h2 id="h-contact">Contact</h2>
            <p className={styles.lead}>A person answers within a working day, print files included.</p>
            <div className={styles.contact}>
              <Suspense>
                <ContactForm />
              </Suspense>
              <dl className={styles.aside}>
                <div>
                  <dt>Email</dt>
                  <dd>{EMAIL}</dd>
                </div>
                <div>
                  <dt>Hours</dt>
                  <dd>Monday to Friday, 9 to 18 CET</dd>
                </div>
                <div>
                  <dt>Faster with</dt>
                  <dd>The order number and a photo, if something is wrong with the piece</dd>
                </div>
              </dl>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
