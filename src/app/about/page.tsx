import type { Metadata } from "next";
import Image from "next/image";
import { NameMark } from "@/components/about/NameMark";
import { Service } from "@/components/home/Service";
import { Button } from "@/components/ui/Button";
import styles from "./page.module.css";
import { page } from "@/lib/meta";

export const metadata: Metadata = page("About", "OFFORM makes clothes outside the standard: cut, sewn and printed on one floor.");

const STEPS = [
  { title: "Draw", text: "A pattern starts as a regular one. Then one thing is moved: a seam, a pocket, the middle of the front. If it still looks regular, it moves again." },
  { title: "Cut", text: "Corners go at 45 degrees. It saves fabric, it does not fray, and it became the way we draw everything else." },
  { title: "Sew", text: "Seams that hold weight stay outside, in a thread you can see. If it breaks, you will find where." },
  { title: "Print", text: "Graphics come from one mark, taken apart. Or from you: the same press prints your file on our blanks." },
];

const RULES = [
  { title: "No seasons", text: "A piece stays in the shop while people wear it. New ones come when they are ready." },
  { title: "No empty logos", text: "The mark is on a piece only if the piece is built around it." },
  { title: "No spare stock", text: "We sew in small runs and print one by one, so there is nothing to burn or to mark down by half." },
];

export default function AboutPage() {
  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroPhoto}>
          <Image src="/img/hero/look-3.jpg" alt="Model walking in a long black parka with a lime hood lining" fill sizes="(max-width: 960px) 100vw, 62vw" loading="eager" fetchPriority="high" />
        </div>
        <div className={styles.heroPanel} aria-hidden="true" />
        <div className={styles.heroText}>
          <h1>Outside the standard is a place</h1>
          <p>OFFORM is a small studio that makes technical clothes with one thing moved out of line. We do not follow the form, we step off it and see what happens.</p>
        </div>
      </section>

      <section className={styles.apart} aria-labelledby="name-title">
        <div className="container">
          <h2 id="name-title">Take the name apart</h2>
          <NameMark />
        </div>
      </section>

      <section className="section" aria-labelledby="make-title">
        <div className={`container ${styles.make}`}>
          <div className={`hard ${styles.photo}`}>
            <div className="frame">
              <div className="frame-in">
                <Image src="/img/about/about-1.jpg" alt="Hands pinning a pocket to black ripstop, paper patterns with cut corners around" fill sizes="(max-width: 960px) 100vw, 46vw" />
              </div>
            </div>
          </div>
          <div className={styles.steps}>
            <h2 id="make-title">How a piece is made</h2>
            <ol>
              {STEPS.map((s) => (
                <li key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className={styles.rules} aria-labelledby="rules-title">
        <div className="container">
          <h2 id="rules-title">What we leave out</h2>
          <ul role="list">
            {RULES.map((r) => (
              <li key={r.title}>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="next-title">
        <div className={`container ${styles.next}`}>
          <div className={styles.nextText}>
            <h2 id="next-title">Yours can be off too</h2>
            <p>The press in the photo works for everyone. Bring a drawing, a word or a bad idea, and it goes on a blank the same week.</p>
            <div className={styles.actions}>
              <Button href="/custom" variant="lime" className={styles.lime}>
                Open the print studio
              </Button>
              <Button href="/shop" variant="outline">
                Shop everything
              </Button>
            </div>
          </div>
          <div className={styles.nextPhoto}>
            <Image src="/img/about/about-2.jpg" alt="Film being peeled off a fresh print on a black sweatshirt" fill sizes="(max-width: 960px) 100vw, 55vw" />
          </div>
        </div>
      </section>

      <Service />
    </>
  );
}
