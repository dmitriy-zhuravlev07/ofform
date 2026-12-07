"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { Fabric } from "@/data/products";
import { toggle, type Facets, type Filters, type FlagKey, type Option } from "@/lib/filters";
import styles from "./FilterPanel.module.css";

type Props = { value: Filters; facets: Facets; onChange: (next: Filters) => void; id: string };

export function FilterPanel({ value: f, facets, onChange, id }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...f, ...patch });

  return (
    <div>
      <Group title="Type" picked={f.types.length}>
        <Checks options={facets.types} picked={f.types} onToggle={(k) => set({ types: toggle(f.types, k) })} />
      </Group>

      {facets.sizes.length > 0 && (
        <Group title="Size" picked={f.sizes.length}>
          {facets.sizes.map((g) => (
            <div key={g.label} className={styles.sizeGroup}>
              {facets.sizes.length > 1 && <p className={styles.sub}>{g.label}</p>}
              <div className={styles.sizes}>
                {g.options.map((o) => {
                  const on = f.sizes.includes(o.key);
                  return (
                    <button
                      key={o.key}
                      type="button"
                      aria-pressed={on}
                      disabled={!o.count && !on}
                      aria-label={`Size ${o.label}, ${o.count} in stock`}
                      onClick={() => set({ sizes: toggle(f.sizes, o.key) })}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </Group>
      )}

      <Group title="Colour" picked={f.colors.length}>
        <Checks options={facets.colors} picked={f.colors} onToggle={(k) => set({ colors: toggle(f.colors, k) })} />
      </Group>

      <Group title="Price" picked={Number(f.min !== undefined || f.max !== undefined)}>
        <Price key={`${f.min}-${f.max}`} id={id} {...facets.price} min={f.min} max={f.max} onCommit={(min, max) => set({ min, max })} />
      </Group>

      <Group title="Fabric" picked={f.fabrics.length}>
        <Checks options={facets.fabrics} picked={f.fabrics} onToggle={(k) => set({ fabrics: toggle(f.fabrics, k as Fabric) })} />
      </Group>

      <Group title="More" picked={f.flags.length}>
        <Checks options={facets.flags} picked={f.flags} onToggle={(k) => set({ flags: toggle(f.flags, k as FlagKey) })} />
      </Group>
    </div>
  );
}

function Group({ title, picked, children }: { title: string; picked: number; children: ReactNode }) {
  return (
    <details className={styles.group} open>
      <summary>
        {title}
        {picked > 0 && <span className={styles.picked}>{picked}</span>}
        <Icon name="chevron" size={18} className={styles.chevron} />
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}

/** Options that would give nothing stay in place but cannot be ticked */
function Checks({ options, picked, onToggle }: { options: Option[]; picked: string[]; onToggle: (key: string) => void }) {
  return (
    <ul role="list" className={styles.checks}>
      {options.map((o) => {
        const on = picked.includes(o.key);
        const off = !o.count && !on;
        return (
          <li key={o.key}>
            <label data-off={off || undefined}>
              <input type="checkbox" checked={on} disabled={off} onChange={() => onToggle(o.key)} />
              <span className={styles.box} aria-hidden="true">
                <Icon name="check" size={14} />
              </span>
              {o.hex && <span className={styles.dot} style={{ background: o.hex }} aria-hidden="true" />}
              <span className={styles.name}>{o.label}</span>
              <span className={styles.count}>{o.count}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

type PriceProps = Facets["price"] & { id: string; min?: number; max?: number; onCommit: (min?: number, max?: number) => void };

/** Two thumbs on one track. The result changes when the thumb is released */
function Price({ id, floor, ceil, step, min, max, onCommit }: PriceProps) {
  const clamp = (n: number) => Math.min(ceil, Math.max(floor, n));
  const [lo, setLo] = useState(clamp(min ?? floor));
  const [hi, setHi] = useState(clamp(max ?? ceil));
  const [text, setText] = useState({ lo: String(lo), hi: String(hi) });

  const show = (a: number, b: number) => {
    setLo(a);
    setHi(b);
    setText({ lo: String(a), hi: String(b) });
  };

  const commit = (a = lo, b = hi) => {
    const nextMin = a <= floor ? undefined : a;
    const nextMax = b >= ceil ? undefined : b;
    if (nextMin !== min || nextMax !== max) onCommit(nextMin, nextMax);
  };

  const fromText = (which: "lo" | "hi") => {
    const n = text[which] === "" ? NaN : Number(text[which]);
    if (Number.isNaN(n)) return show(lo, hi);
    const a = which === "lo" ? Math.min(clamp(n), hi) : lo;
    const b = which === "hi" ? Math.max(clamp(n), lo) : hi;
    show(a, b);
    commit(a, b);
  };

  const part = (v: number) => (v - floor) / (ceil - floor);
  const thumb = { onPointerUp: () => commit(), onKeyUp: () => commit() };

  return (
    <div>
      <div className={styles.range} style={{ "--from": part(lo), "--to": part(hi) } as CSSProperties}>
        <input type="range" min={floor} max={ceil} step={2} value={lo} aria-label="Lowest price" onChange={(e) => show(Math.min(Number(e.target.value), hi - step), hi)} {...thumb} />
        <input type="range" min={floor} max={ceil} step={2} value={hi} aria-label="Highest price" onChange={(e) => show(lo, Math.max(Number(e.target.value), lo + step))} {...thumb} />
      </div>
      <div className={styles.inputs}>
        {(["lo", "hi"] as const).map((k) => (
          <label key={k} htmlFor={`${id}-${k}`}>
            <span>{k === "lo" ? "From $" : "To $"}</span>
            <input
              id={`${id}-${k}`}
              inputMode="numeric"
              autoComplete="off"
              value={text[k]}
              onChange={(e) => setText({ ...text, [k]: e.target.value.replace(/\D/g, "").slice(0, 4) })}
              onBlur={() => fromText(k)}
              onKeyDown={(e) => e.key === "Enter" && fromText(k)}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
