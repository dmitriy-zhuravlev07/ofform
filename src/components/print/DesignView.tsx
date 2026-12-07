import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { blankImage, blankOf, colorOf, type Side } from "@/data/blanks";
import type { Design, Layer } from "@/lib/design";
import styles from "./DesignView.module.css";

type Props = { design: Pick<Design, "piece" | "color" | "layers">; side: Side; sizes: string; alt?: string; children?: ReactNode; eager?: boolean };

export const areaStyle = (piece: string, side: Side) => {
  const b = blankOf(piece);
  const a = b.areas[side] ?? b.areas.front;
  return { left: `${a.x}%`, top: `${a.y}%`, width: `${a.w}%`, height: `${a.h}%` } as CSSProperties;
};

/** The blank with everything that is printed on it. Scales to the box it is put in */
export function DesignView({ design: d, side, sizes, alt, children, eager }: Props) {
  const b = blankOf(d.piece);
  const real: Side = b.areas[side] ? side : "front";
  return (
    <div className={styles.stage}>
      <Image src={blankImage(d.piece, d.color, real)} alt={alt ?? `${colorOf(d.color).name} ${b.name.toLowerCase()}, ${real}`} fill sizes={sizes} className={styles.blank} draggable={false} loading={eager ? "eager" : "lazy"} />
      <div className={styles.area} style={areaStyle(d.piece, real)}>
        {d.layers[real].map((l) => (
          <LayerView key={l.id} layer={l} />
        ))}
      </div>
      {children}
    </div>
  );
}

export const layerStyle = (l: Layer) =>
  ({
    left: `${l.x}%`,
    top: `${l.y}%`,
    transform: `translate(-50%, -50%) rotate(${l.rot}deg)`,
    ...(l.kind === "image" ? { width: `${l.size}%` } : { fontSize: `${l.size}cqw`, color: l.color }),
  }) as CSSProperties;

export function LayerView({ layer: l }: { layer: Layer }) {
  return (
    <div className={styles.layer} style={layerStyle(l)} data-font={l.font}>
      {/* a picture kept in the browser, nothing is uploaded */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {l.kind === "image" ? <img src={l.src} alt="" draggable={false} /> : l.text || " "}
    </div>
  );
}
