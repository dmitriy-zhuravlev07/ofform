"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { emailError } from "@/lib/validate";
import styles from "./Footer.module.css";

const BACK_IN = 8;

export function Newsletter() {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [left, setLeft] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!left) return;
    const t = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const wrong = emailError(value);
    setError(wrong);
    if (wrong) return input.current?.focus();
    setValue("");
    setLeft(BACK_IN);
  };

  return (
    <div className={styles.news}>
      <p className={styles.newsTitle}>First look at new drops</p>
      {left > 0 ? (
        <div className={styles.done}>
          <p role="status">
            <Icon name="check" size={20} />
            <span>You are on the list. It is a demo, so nothing was stored.</span>
          </p>
          <span className={styles.left} aria-hidden="true">
            {left}
          </span>
          <span className={styles.timer} style={{ animationDuration: `${BACK_IN}s` }} aria-hidden="true" />
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <div className={styles.form} data-error={!!error || undefined}>
            <label htmlFor="news-email" className="visually-hidden">
              Email
            </label>
            <input
              ref={input}
              id="news-email"
              type="email"
              placeholder="Email address"
              autoComplete="email"
              value={value}
              aria-invalid={!!error}
              aria-describedby={error ? "news-error" : undefined}
              onChange={(e) => {
                setValue(e.target.value);
                // after a mistake the hint follows the typing
                if (error) setError(emailError(e.target.value));
              }}
            />
            <button type="submit">Sign up</button>
          </div>
          {error && (
            <p id="news-error" className={styles.newsError} role="alert">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
