import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/help/Help.module.css";
import { SideNav } from "@/components/help/SideNav";
import { LEGAL } from "@/data/legal";
import { page } from "@/lib/meta";

export const dynamicParams = false;

export const generateStaticParams = () => Object.keys(LEGAL).map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/info/[slug]">): Promise<Metadata> {
  const doc = LEGAL[(await params).slug];
  return page(doc.title, doc.lead);
}

export default async function InfoPage({ params }: PageProps<"/info/[slug]">) {
  const { slug } = await params;
  const doc = LEGAL[slug];
  const other = Object.keys(LEGAL).find((k) => k !== slug)!;
  return (
    <div className="flush-end">
      <div className={`container ${styles.head}`}>
        <h1>{doc.title}</h1>
        <p>{doc.lead}</p>
      </div>
      <div className={styles.frame}>
        <SideNav label={doc.title} items={doc.blocks.map((b) => ({ id: b.id, title: b.title }))} />
        <div className={styles.main}>
          {doc.blocks.map((b) => (
            <section key={b.id} id={b.id} className={styles.part} aria-labelledby={`l-${b.id}`}>
              <h2 id={`l-${b.id}`} className={styles.small}>
                {b.title}
              </h2>
              <div className={styles.text}>
                {b.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
                {b.list && (
                  <ul>
                    {b.list.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
          <div className={styles.part}>
            <p>
              See also{" "}
              <Link href={`/info/${other}`} style={{ fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 4 }}>
                {LEGAL[other].title}
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
