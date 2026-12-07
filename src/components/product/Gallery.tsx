"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import styles from "./Gallery.module.css";

/** Thumbnails, one large photo that can be swiped, full screen on click */
export function Gallery({ name, images }: { name: string; images: string[] }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const n = images.length;

  useEffect(() => {
    const el = strip.current!;
    const onScroll = () => setActive(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (i: number) => {
    const el = strip.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: ((i + n) % n) * el.clientWidth, behavior: still ? "instant" : "smooth" });
  };

  const open = (i: number) => {
    setZoom(i);
    dialog.current?.showModal();
  };
  const step = (d: number) => setZoom((z) => ((z ?? 0) + d + n) % n);

  return (
    <div className={styles.gallery}>
      <ul role="list" className={styles.thumbs} aria-label="Photos">
        {images.map((src, i) => (
          <li key={src}>
            <button type="button" aria-label={`Photo ${i + 1} of ${n}`} aria-current={i === active || undefined} onClick={() => go(i)}>
              <Image src={src} alt="" fill sizes="200px" />
            </button>
          </li>
        ))}
      </ul>

      <div className={`hard ${styles.main}`}>
        <div className={`frame ${styles.frame}`}>
          <div className="frame-in">
            <div ref={strip} className={styles.strip}>
              {images.map((src, i) => (
                <button key={src} type="button" className={styles.slide} tabIndex={i === active ? 0 : -1} aria-label={`Open photo ${i + 1} full screen`} onClick={() => open(i)}>
                  <Image
                    src={src}
                    alt={`${name}, ${i === 0 ? "front" : "second view"}`}
                    fill
                    sizes="(max-width: 960px) 100vw, 42vw"
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : undefined}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
        {n > 1 && (
          <div className={styles.nav}>
            <button type="button" aria-label="Previous photo" onClick={() => go(active - 1)}>
              <Icon name="prev" size={20} />
            </button>
            <span aria-live="polite">
              {active + 1} / {n}
            </span>
            <button type="button" aria-label="Next photo" onClick={() => go(active + 1)}>
              <Icon name="arrow" size={20} />
            </button>
          </div>
        )}
      </div>

      <dialog
        ref={dialog}
        className={styles.zoom}
        aria-label={`${name}, photos`}
        onClose={() => {
          if (zoom !== null) go(zoom);
          setZoom(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {zoom !== null && (
          <>
            <button type="button" className={styles.zoomPhoto} aria-label="Close" onClick={() => dialog.current?.close()}>
              <Image src={images[zoom]} alt={`${name}, photo ${zoom + 1}`} fill sizes="100vw" />
            </button>
            <button type="button" className={styles.zoomClose} aria-label="Close" onClick={() => dialog.current?.close()}>
              <Icon name="close" />
            </button>
            <div className={`${styles.nav} ${styles.zoomNav}`}>
              <button type="button" aria-label="Previous photo" onClick={() => step(-1)}>
                <Icon name="prev" />
              </button>
              <span aria-live="polite">
                {zoom + 1} / {n}
              </span>
              <button type="button" aria-label="Next photo" onClick={() => step(1)}>
                <Icon name="arrow" />
              </button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
