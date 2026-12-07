import Image from "next/image";
import { Button } from "@/components/ui/Button";
import styles from "./Made.module.css";

export function Made() {
  return (
    <section className={styles.section} aria-labelledby="made-title">
      <div className={styles.photo}>
        <Image src="/img/about/about-1.jpg" alt="Hands pinning a cut-corner pocket to black ripstop on a cutting table" fill sizes="(max-width: 960px) 100vw, 62vw" />
      </div>
      <div className={styles.panel} aria-hidden="true" />
      <div className={styles.text}>
        <h2 id="made-title">Cut here, printed here</h2>
        <p>Patterns, sewing and print happen on the same floor. A shell takes eleven hours and a printed tee takes forty minutes, so nothing waits in a warehouse for a season to end.</p>
        <Button href="/about" variant="lime" className={styles.btn}>
          See how it is made
        </Button>
      </div>
    </section>
  );
}
