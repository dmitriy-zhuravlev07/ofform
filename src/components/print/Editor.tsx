"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import type { Side } from "@/data/blanks";
import type { Design, Layer } from "@/lib/design";
import { areaStyle, DesignView, layerStyle } from "./DesignView";
import styles from "./Editor.module.css";

type Props = {
  design: Design;
  side: Side;
  picked: string | null;
  onPick: (id: string | null) => void;
  onChange: (id: string, patch: Partial<Layer>) => void;
  onRemove: (id: string) => void;
};

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const snap = (n: number, to: number, reach: number) => (Math.abs(n - to) < reach ? to : n);

/**
 * The print area: layers are moved with the pointer, scaled and turned by two handles.
 * What is printed is drawn (and clipped) by DesignView, here is an unclipped copy to hold on to.
 */
export function Editor({ design, side, picked, onPick, onChange, onRemove }: Props) {
  const area = useRef<HTMLDivElement>(null);
  const [guide, setGuide] = useState({ x: false, y: false });

  const track = (e: PointerEvent, move: (m: globalThis.PointerEvent, rect: DOMRect) => void) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = area.current!.getBoundingClientRect();
    const onMove = (m: globalThis.PointerEvent) => move(m, rect);
    const stop = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      setGuide({ x: false, y: false });
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  };

  const startMove = (e: PointerEvent<HTMLElement>, l: Layer) => {
    if (e.button !== 0) return;
    onPick(l.id);
    e.currentTarget.focus({ preventScroll: true });
    const from = { x: e.clientX, y: e.clientY };
    track(e, (m, r) => {
      const x = snap(clamp(l.x + ((m.clientX - from.x) / r.width) * 100, 0, 100), 50, 1.6);
      const y = snap(clamp(l.y + ((m.clientY - from.y) / r.height) * 100, 0, 100), 50, 1.6);
      setGuide({ x: x === 50, y: y === 50 });
      onChange(l.id, { x, y });
    });
  };

  const centre = (l: Layer, r: DOMRect) => ({ x: r.left + (l.x / 100) * r.width, y: r.top + (l.y / 100) * r.height });

  const startScale = (e: PointerEvent, l: Layer) => {
    const c = centre(l, area.current!.getBoundingClientRect());
    const d0 = Math.hypot(e.clientX - c.x, e.clientY - c.y) || 1;
    track(e, (m) => onChange(l.id, { size: Math.round(clamp((l.size * Math.hypot(m.clientX - c.x, m.clientY - c.y)) / d0, 4, 180) * 10) / 10 }));
  };

  const startTurn = (e: PointerEvent, l: Layer) => {
    const c = centre(l, area.current!.getBoundingClientRect());
    const angle = (x: number, y: number) => (Math.atan2(y - c.y, x - c.x) * 180) / Math.PI;
    const a0 = angle(e.clientX, e.clientY);
    track(e, (m) => {
      let rot = l.rot + angle(m.clientX, m.clientY) - a0;
      rot = ((((rot + 180) % 360) + 360) % 360) - 180;
      const near = Math.round(rot / 45) * 45;
      onChange(l.id, { rot: Math.round(snap(rot, near, 4)) });
    });
  };

  const onKey = (e: KeyboardEvent, l: Layer) => {
    const step = e.shiftKey ? 5 : 1;
    const moves: Record<string, Partial<Layer>> = {
      ArrowLeft: { x: clamp(l.x - step, 0, 100) },
      ArrowRight: { x: clamp(l.x + step, 0, 100) },
      ArrowUp: { y: clamp(l.y - step, 0, 100) },
      ArrowDown: { y: clamp(l.y + step, 0, 100) },
      "+": { size: clamp(l.size + 2, 4, 180) },
      "=": { size: clamp(l.size + 2, 4, 180) },
      "-": { size: clamp(l.size - 2, 4, 180) },
    };
    if (moves[e.key]) onChange(l.id, moves[e.key]);
    else if (e.key === "Delete" || e.key === "Backspace") onRemove(l.id);
    else if (e.key === "Escape") onPick(null);
    else return;
    e.preventDefault();
  };

  return (
    <div className={styles.stage} onPointerDown={() => onPick(null)}>
      <DesignView eager design={design} side={side} sizes="(max-width: 960px) 96vw, 860px">
        <div ref={area} className={styles.area} style={areaStyle(design.piece, side)} data-active={picked !== null || undefined}>
          {guide.x && <span className={styles.guideX} />}
          {guide.y && <span className={styles.guideY} />}
          {design.layers[side].map((l) => (
            <div
              key={l.id}
              role="button"
              tabIndex={0}
              aria-pressed={picked === l.id}
              aria-label={`${l.kind === "image" ? l.name : l.text}. Arrow keys move it, plus and minus resize it`}
              className={styles.layer}
              data-font={l.font}
              style={layerStyle(l)}
              onPointerDown={(e) => startMove(e, l)}
              onFocus={() => onPick(l.id)}
              onKeyDown={(e) => onKey(e, l)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className={styles.ghost}>{l.kind === "image" ? <img src={l.src} alt="" draggable={false} /> : l.text || " "}</span>
              {picked === l.id && (
                <span className={styles.frame} aria-hidden="true">
                  <span className={styles.turn} onPointerDown={(e) => startTurn(e, l)}>
                    <Icon name="rotate" size={16} />
                  </span>
                  <span className={styles.scale} onPointerDown={(e) => startScale(e, l)} />
                </span>
              )}
            </div>
          ))}
        </div>
      </DesignView>
    </div>
  );
}
