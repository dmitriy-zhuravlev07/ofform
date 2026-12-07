"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "./Icon";
import styles from "./Combobox.module.css";

type Option = { value: string; label: string };

type Props = { label: string; value: string; options: Option[]; onChange: (value: string) => void; autoComplete?: string };

/** Type to search, pick from what is left. Leaving without a pick puts the old value back */
export function Combobox({ label, value, options, onChange, autoComplete }: Props) {
  const id = useId();
  const current = options.find((o) => o.value === value)?.label ?? "";
  const [query, setQuery] = useState<string | null>(null); // null: closed
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const open = query !== null;

  const q = (query ?? "").trim().toLowerCase();
  const found = !q
    ? options
    : [...options.filter((o) => o.label.toLowerCase().startsWith(q)), ...options.filter((o) => !o.label.toLowerCase().startsWith(q) && o.label.toLowerCase().includes(q))];

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const start = () => {
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
  };

  const pick = (o?: Option) => {
    if (o) onChange(o.value);
    setQuery(null);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return start();
      setActive((i) => Math.max(0, Math.min(found.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      pick(found[active]);
    } else if (e.key === "Escape" && open) {
      e.stopPropagation();
      setQuery(null);
    }
  };

  return (
    <div className={styles.root}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.box} data-open={open || undefined}>
        <input
          ref={input}
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && found.length ? `${id}-${active}` : undefined}
          autoComplete={autoComplete ?? "off"}
          spellCheck={false}
          value={query || (open ? "" : current)}
          placeholder={current}
          onFocus={start}
          onClick={() => !open && start()}
          onBlur={() => setQuery(null)}
          onChange={(e) => {
            // autofill of the browser sets the whole name at once
            const exact = options.find((o) => o.label.toLowerCase() === e.target.value.trim().toLowerCase());
            if (exact && !open) return pick(exact);
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKey}
        />
        <Icon name={open ? "search" : "chevron"} size={18} />
      </div>
      {open && (
        <ul id={`${id}-list`} role="listbox" aria-label={label} className={styles.list} onPointerDown={(e) => e.preventDefault()}>
          {found.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={o.value === value}
              data-active={i === active || undefined}
              onPointerMove={() => i !== active && setActive(i)}
              onClick={() => {
                pick(o);
                input.current?.blur();
              }}
            >
              {o.label}
            </li>
          ))}
          {!found.length && <li className={styles.none}>We do not ship to “{query}” yet</li>}
        </ul>
      )}
    </div>
  );
}
