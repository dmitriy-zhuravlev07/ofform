"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "./Icon";
import styles from "./Select.module.css";

type Option = { value: string; label?: string; disabled?: boolean };

type Props = {
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  /** Read by screen readers, e.g. "Size, Harness Cargo" */
  label: string;
  /** Open the list above the button */
  up?: boolean;
  className?: string;
};

/** Listbox in the site style, works from the keyboard */
export function Select({ value, options, onChange, label, up, className }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const text = (o?: Option) => o?.label ?? o?.value ?? "";
  const current = options.find((o) => o.value === value) ?? options[0];

  const openList = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const choose = (i: number) => {
    if (options[i].disabled) return;
    onChange(options[i].value);
    setOpen(false);
    button.current?.focus();
  };

  const move = (step: 1 | -1) =>
    setActive((from) => {
      let i = from + step;
      while (options[i]?.disabled) i += step;
      return options[i] ? i : from;
    });

  useEffect(() => {
    if (!open) return;
    list.current?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // long lists: the active row stays in sight
  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const typed = useRef({ text: "", at: 0 });
  const onListKey = (e: KeyboardEvent) => {
    if (e.key.length === 1 && e.key !== " ") {
      const t = typed.current;
      t.text = e.timeStamp - t.at < 700 ? t.text + e.key.toLowerCase() : e.key.toLowerCase();
      t.at = e.timeStamp;
      const i = options.findIndex((o) => !o.disabled && text(o).toLowerCase().startsWith(t.text));
      if (i >= 0) setActive(i);
      return;
    }
    if (e.key === "ArrowDown") move(1);
    else if (e.key === "ArrowUp") move(-1);
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else if (e.key === "Escape") {
      setOpen(false);
      button.current?.focus();
    } else if (e.key === "Tab") setOpen(false);
    else return;
    if (e.key !== "Tab") e.preventDefault();
  };

  return (
    <div ref={root} className={[styles.root, className].filter(Boolean).join(" ")}>
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={`${label}: ${text(current)}`}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openList();
          }
        }}
      >
        <span>{text(current)}</span>
        <Icon name="chevron" size={16} className={styles.chevron} />
      </button>

      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        tabIndex={-1}
        aria-label={label}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        className={styles.list}
        data-up={up || undefined}
        hidden={!open}
        onKeyDown={onListKey}
      >
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={o.value === value}
            aria-disabled={o.disabled || undefined}
            data-active={i === active || undefined}
            className={styles.option}
            onPointerEnter={() => !o.disabled && setActive(i)}
            onClick={() => choose(i)}
          >
            {text(o)}
          </li>
        ))}
      </ul>
    </div>
  );
}
