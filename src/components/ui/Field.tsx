"use client";

import { useId, useState, type ComponentProps, type ReactNode, type Ref } from "react";
import styles from "./Field.module.css";

type Props = Omit<ComponentProps<"input">, "className"> & { label: string; error?: string; hint?: ReactNode; optional?: boolean; wide?: boolean; ref?: Ref<HTMLInputElement> };

export function Field({ label, error, hint, optional, wide, type = "text", ref, ...rest }: Props) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  return (
    <div className={styles.field} data-wide={wide || undefined}>
      <label htmlFor={id}>
        {label}
        {optional && <span>optional</span>}
      </label>
      <div className={styles.box} data-error={!!error || undefined}>
        <input ref={ref} id={id} type={secret && shown ? "text" : type} aria-invalid={!!error} aria-describedby={error || hint ? `${id}-note` : undefined} {...rest} />
        {secret && (
          <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)}>
            {shown ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {(error || hint) && (
        <p id={`${id}-note`} className={error ? styles.error : styles.hint}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

type TextProps = Omit<ComponentProps<"textarea">, "className"> & { label: string; error?: string; hint?: ReactNode };

export function TextField({ label, error, hint, ...rest }: TextProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.box} data-error={!!error || undefined}>
        <textarea id={id} aria-invalid={!!error} aria-describedby={error || hint ? `${id}-note` : undefined} {...rest} />
      </div>
      {(error || hint) && (
        <p id={`${id}-note`} className={error ? styles.error : styles.hint}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function Check({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={styles.check}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden="true" />
      {label}
    </label>
  );
}
