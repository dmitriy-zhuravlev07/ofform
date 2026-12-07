"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { CART_ADDED, type Notice } from "@/lib/cart";
import styles from "./CartToast.module.css";

const LIFE = 5000;

export function CartToast() {
  const [item, setItem] = useState<Notice | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const stop = () => window.clearTimeout(timer.current);
  const start = () => {
    stop();
    timer.current = window.setTimeout(() => setItem(null), LIFE);
  };

  useEffect(() => {
    const onAdded = (e: Event) => {
      setItem((e as CustomEvent<Notice>).detail);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setItem(null), LIFE);
    };
    window.addEventListener(CART_ADDED, onAdded);
    return () => {
      window.removeEventListener(CART_ADDED, onAdded);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {item && (
        <div className={styles.toast} onMouseEnter={stop} onMouseLeave={start} onFocus={stop} onBlur={start}>
          <span className={styles.tick}>
            <Icon name="check" size={20} />
          </span>
          <p>
            <strong>{item.title}</strong>
            <span>{item.detail}</span>
          </p>
          {item.action && (
            <button
              type="button"
              className={styles.action}
              onClick={() => {
                item.action?.run();
                setItem(null);
              }}
            >
              {item.action.label}
            </button>
          )}
          <button type="button" className={styles.close} aria-label="Dismiss" onClick={() => setItem(null)}>
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
