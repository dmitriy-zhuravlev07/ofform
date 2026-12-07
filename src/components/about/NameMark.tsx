"use client";

import { useEffect, useRef, useState } from "react";
import { LOGO } from "@/components/ui/logo-paths";
import styles from "./NameMark.module.css";

const [O, F, CHIP] = LOGO.mark.ink.split(/(?<=Z)/);

const PARTS = [
  { key: "off", word: "Off", path: O, move: [-64, -64], text: "Away from the line. The upper part is an O that lost its corner and kept the arm it was cut with." },
  { key: "form", word: "Form", path: F, move: [64, 64], text: "What a thing is expected to look like. The lower part is an F that slid down the cut and stayed there." },
  { key: "cut", word: "45°", path: CHIP, move: [-92, 92], text: "The angle between the two. The piece it took off is still in the mark, and every corner on our clothes is turned the same way." },
];

/** The mark comes together when it is on screen, every word pulls out its own part */
export function NameMark() {
  const [ready, setReady] = useState(false);
  const [on, setOn] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setReady(true), { threshold: 0.4 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className={styles.name} data-ready={ready || undefined}>
      <ul role="list" className={styles.words}>
        {PARTS.map((p, i) => (
          <li key={p.key} data-on={i === on || undefined}>
            <button type="button" aria-expanded={i === on} onClick={() => setOn(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)} onFocus={() => setOn(i)}>
              {p.word}
            </button>
            <div className={styles.fold}>
              <p>{p.text}</p>
            </div>
          </li>
        ))}
      </ul>

      <svg viewBox="-150 -110 1020 790" className={styles.stage} role="img" aria-label="The OFFORM mark, taken apart">
        <defs>
          <pattern id="name-lines" width="58" height="58" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <path d="M0 0H58" stroke="#2a2b29" strokeWidth="2" />
          </pattern>
        </defs>
        <rect x="-1200" y="-800" width="3100" height="2200" fill="url(#name-lines)" />
        <path d="M-900 1588L1600 -912" className={styles.axis} data-on={on === 2 || undefined} />
        {PARTS.map((p, i) => (
          <g key={p.key}>
            <path d={p.path} className={styles.trace} />
            <path
              d={p.path}
              className={styles.part}
              data-on={i === on || undefined}
              style={{ transform: !ready ? `translate(${p.move[0] * 3}px, ${p.move[1] * 3}px)` : i === on ? `translate(${p.move[0]}px, ${p.move[1]}px)` : "none" }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
