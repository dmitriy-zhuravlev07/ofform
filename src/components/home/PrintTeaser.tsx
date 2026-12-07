"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { areaStyle, DesignView } from "@/components/print/DesignView";
import { Dropzone, type Picture } from "@/components/print/Dropzone";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { LOGO } from "@/components/ui/logo-paths";
import { BLANK_COLORS, blankImage, BLANKS, type Side } from "@/data/blanks";
import { formatPrice } from "@/data/products";
import { draft, emptyDesign, imageLayer } from "@/lib/design";
import styles from "./PrintTeaser.module.css";

export function PrintTeaser() {
  const [piece, setPiece] = useState(0);
  const [color, setColor] = useState(0);
  const [side, setSide] = useState<Side>("front");
  const [picture, setPicture] = useState<Picture | null>(null);

  const blank = BLANKS[piece];
  const fabric = BLANK_COLORS[color];
  const view: Side = blank.areas.back ? side : "front";
  const design = {
    piece: blank.key,
    color: fabric.key,
    layers: { front: [], back: [], ...(picture && { [view]: [imageLayer(picture, blank.areas[view]!)] }) },
  };

  // the studio opens with what is already here
  const carry = () => picture && draft.set({ ...emptyDesign(blank.key, fabric.key), layers: design.layers });

  return (
    <section className={styles.section} aria-labelledby="print-title">
      <div className="container">
        <div className={styles.head}>
          <h2 id="print-title">Print your own</h2>
          <p>Pick a blank, put your file on it. One piece is enough, and from ten the price drops.</p>
        </div>

        <div className={styles.box}>
          <div className={styles.pieces} role="group" aria-label="Piece">
            {BLANKS.map((b, i) => (
              <button key={b.key} type="button" aria-pressed={i === piece} onClick={() => setPiece(i)}>
                <span className={styles.thumb}>
                  <Image src={blankImage(b.key, fabric.key)} alt="" fill sizes="160px" />
                </span>
                <span className={styles.pieceName}>
                  {b.name}
                  <small>{formatPrice(b.price)}</small>
                </span>
              </button>
            ))}
          </div>

          <div className={styles.preview}>
            <div className={styles.stage}>
              <DesignView design={design} side={view} sizes="(max-width: 960px) 92vw, 760px">
                {!picture && (
                  <svg className={styles.sample} style={areaStyle(blank.key, view)} viewBox={LOGO.mark.viewBox} aria-hidden="true">
                    <path fill={fabric.ink} d={LOGO.mark.ink} />
                  </svg>
                )}
              </DesignView>
            </div>
            {blank.areas.back && (
              <div className={styles.sides} role="group" aria-label="Side">
                {(["front", "back"] as const).map((s) => (
                  <button key={s} type="button" aria-pressed={view === s} onClick={() => setSide(s)}>
                    {s === "front" ? "Front" : "Back"}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={styles.side}>
            <div className={styles.block}>
              <p className={styles.label}>
                Fabric <span>{fabric.name}</span>
              </p>
              <div className={styles.swatches} role="group" aria-label="Fabric colour">
                {BLANK_COLORS.map((c, i) => (
                  <button key={c.key} type="button" aria-pressed={i === color} aria-label={c.name} title={c.name} style={{ "--sw": c.hex } as CSSProperties} onClick={() => setColor(i)} />
                ))}
              </div>
            </div>

            <div className={`${styles.block} ${styles.grow}`}>
              <p className={styles.label}>Your print</p>
              {picture ? (
                <div className={styles.file}>
                  <span className={styles.fileThumb}>
                    {/* a picture kept in the browser, nothing is uploaded */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={picture.src} alt="" />
                  </span>
                  <span className={styles.fileName}>{picture.name}</span>
                  <button type="button" aria-label="Remove file" onClick={() => setPicture(null)}>
                    <Icon name="close" size={20} />
                  </button>
                </div>
              ) : (
                <Dropzone onPicture={setPicture} />
              )}
            </div>

            <div className={styles.block}>
              <p className={styles.total}>
                <strong>{formatPrice(blank.price)}</strong>
                <span>print included</span>
              </p>
              <div onClick={carry}>
                <Button href={`/custom?piece=${blank.key}&color=${fabric.key}`} block className={styles.go}>
                  Finish in the studio
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
