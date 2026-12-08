import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Studio } from "@/components/print/Studio";
import { blankImage, BLANKS } from "@/data/blanks";
import { formatPrice } from "@/data/products";
import { TIERS } from "@/lib/tiers";
import styles from "./page.module.css";
import { page } from "@/lib/meta";

export const metadata: Metadata = page("Print studio", "Put your picture or text on a blank tee, hoodie, sweatshirt, tote or cap. One piece is enough.");

const METHODS = [
  {
    name: "DTF print",
    text: "Ink on film, pressed into the fabric with heat. Takes photos, gradients and lines down to half a millimetre.",
    rows: [
      ["Colours", "Any number"],
      ["Feel", "Thin and soft, stretches with the fabric"],
      ["Lasts", "60 washes at 30 °C"],
    ],
  },
  {
    name: "Embroidery",
    text: "Thread on a machine. Raised, matte, and there for as long as the piece is.",
    rows: [
      ["Colours", "Up to six, flat"],
      ["Feel", "Dense, stands above the fabric"],
      ["Lasts", "Longer than the fabric"],
    ],
  },
];

const FAQ = [
  ["Which file is best?", "A PNG with a transparent background, 2000 pixels or wider. SVG is better still. JPG works, but its background will be printed too."],
  ["Can I print on a piece I already own?", "No, only on our blanks. We know how they take ink and how they wash, so we can answer for the result."],
  ["What will you not print?", "Work that is not yours, and anything that calls for harm. We look at every file before it goes to press."],
  ["When will it be ready?", "Up to ten pieces leave in five working days. Larger runs take eight to twelve, we write to you with the date."],
  ["Can I send it back?", "A printed piece is made for one person, so only if we made a mistake. Then we print it again or return the money."],
];

export default function CustomPage() {
  return (
    <>
      <div className={`container ${styles.head}`}>
        <h1>Print studio</h1>
        <p>Pick a blank, put a picture or a text on it, move it where it looks wrong in the right way. One piece is enough.</p>
      </div>

      <div className="container">
        <Suspense fallback={<div className={styles.wait} />}>
          <Studio />
        </Suspense>
      </div>

      <section className="section" aria-labelledby="how-title">
        <div className="container">
          <div className="section-head">
            <h2 id="how-title">Two ways to print</h2>
          </div>
          <div className={styles.methods}>
            <div className={`hard ${styles.photo}`}>
              <div className="frame">
                <div className="frame-in">
                  <Image src="/img/about/about-2.jpg" alt="Film being peeled off a fresh print on a black sweatshirt" fill sizes="(max-width: 960px) 100vw, 40vw" />
                </div>
              </div>
            </div>
            {METHODS.map((m) => (
              <article key={m.name} className={styles.method}>
                <h3>{m.name}</h3>
                <p>{m.text}</p>
                <dl>
                  {m.rows.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.lime} aria-labelledby="volume-title">
        <div className={`container ${styles.volume}`}>
          <div>
            <h2 id="volume-title">Ten is cheaper</h2>
            <p>Teams, shops, bands and brands pay less from the tenth piece. Sizes mix freely, one design counts as one run. The price changes in the studio as you type.</p>
          </div>
          <table>
            <thead>
              <tr>
                <th scope="col">One piece, when you take</th>
                {TIERS.map((t, i) => (
                  <th key={t.from} scope="col">
                    {t.from}
                    {TIERS[i + 1] ? <span> to {TIERS[i + 1].from - 1}</span> : "+"}
                    <small>{t.off ? `−${t.off}%` : "Full"}</small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BLANKS.map((b) => (
                <tr key={b.key}>
                  <th scope="row">
                    <Image src={blankImage(b.key, "black")} alt="" width={44} height={44} />
                    {b.name}
                  </th>
                  {TIERS.map((t) => (
                    <td key={t.from}>{formatPrice(Math.round(b.price * (1 - t.off / 100)))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className={`container ${styles.faq}`}>
          <h2 id="faq-title">Before you press it</h2>
          <div className={styles.list}>
            {FAQ.map(([q, a]) => (
              <details key={q} name="print-faq">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
