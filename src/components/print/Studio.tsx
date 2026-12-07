"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { BLANK_COLORS, blankImage, blankOf, BLANKS, colorOf, type BlankColor, type Side } from "@/data/blanks";
import { formatPrice } from "@/data/products";
import { addToCart, notify, rememberSize, useHydrated, useMySize } from "@/lib/cart";
import {
  basePrice,
  draft,
  emptyDesign,
  EMBROIDERY,
  forgetDesign,
  imageLayer,
  keepDesign,
  METHODS,
  newId,
  printedSides,
  prints,
  printSlug,
  saved,
  saveDesign,
  SECOND_SIDE,
  textLayer,
  unitPrice,
  type Design,
  type Layer,
} from "@/lib/design";
import { TIERS, tierOf } from "@/lib/tiers";
import { DesignView } from "./DesignView";
import { Dropzone, type Picture } from "./Dropzone";
import { Editor } from "./Editor";
import styles from "./Studio.module.css";

const INKS = ["#0a0a0a", "#ffffff", "#b8f400", "#d0290a", "#585a55"];
const INK_NAMES = ["Black", "White", "Lime", "Red", "Grey"];
const MAX_LAYERS = 4;

/** Waits for the browser: the unfinished design lives there */
export function Studio() {
  const ready = useHydrated();
  const q = useSearchParams();
  const key = q.toString();
  if (!ready) return <div className={styles.wait} />;

  const kept = prints.get()[q.get("design") ?? ""];
  const piece = BLANKS.find((b) => b.key === q.get("piece"))?.key;
  const color = BLANK_COLORS.find((c) => c.key === q.get("color"))?.key;
  const last = draft.get();
  const start: Design = kept ?? { ...(last ?? emptyDesign()), ...(piece && { piece }), ...(color && { color }) };
  return <Desk key={key} start={start} />;
}

function Desk({ start }: { start: Design }) {
  const [d, setD] = useState(start);
  const [side, setSide] = useState<Side>(start.layers.front.length || !start.layers.back.length ? "front" : "back");
  const [picked, setPicked] = useState<string | null>(null);
  const [qty, setQty] = useState<Record<string, number> | null>(null);
  const [error, setError] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const replace = useRef<HTMLDialogElement>(null);

  const blank = blankOf(d.piece);
  const view: Side = blank.areas[side] ? side : "front";
  const other: Side = view === "front" ? "back" : "front";
  const layers = d.layers[view];
  const layer = layers.find((l) => l.id === picked);
  const ink = colorOf(d.color).ink;
  const single = blank.sizes.length === 1;
  const mine = useMySize(blank.sizes);
  const counts = qty ?? { [single ? blank.sizes[0] : (mine ?? "M")]: 1 };
  const total = blank.sizes.reduce((n, s) => n + (counts[s] ?? 0), 0);
  const unit = unitPrice(d, total);
  const tier = tierOf(total);
  const next = TIERS.find((t) => t.from > total);
  const sides = printedSides(d);

  useEffect(() => void draft.set(d), [d]);

  const setLayers = (list: Layer[], at: Side = view) => setD((x) => ({ ...x, layers: { ...x.layers, [at]: list } }));
  const change = (id: string, patch: Partial<Layer>) =>
    setD((x) => ({ ...x, layers: { ...x.layers, [view]: x.layers[view].map((l) => (l.id === id ? { ...l, ...patch } : l)) } }));
  const remove = (id: string) => {
    setLayers(layers.filter((l) => l.id !== id));
    setPicked(null);
  };
  const add = (l: Layer) => {
    setLayers([...layers, l]);
    setPicked(l.id);
    setError("");
  };
  const addPicture = (p: Picture) => add(imageLayer(p, blank.areas[view]!));
  const copyOver = () => {
    replace.current?.close();
    setLayers(
      layers.map((l) => ({ ...l, id: newId() })),
      other,
    );
    setSide(other);
    setPicked(null);
  };

  const pickPiece = (key: string) => {
    setD({ ...d, piece: key });
    setQty(null);
    setPicked(null);
  };

  const pickColor = (key: BlankColor) => {
    // text in the default ink follows the fabric, a chosen ink stays
    const from = colorOf(d.color).ink;
    const to = colorOf(key).ink;
    const swap = (list: Layer[]) => list.map((l) => (l.kind === "text" && l.color === from ? { ...l, color: to } : l));
    setD({ ...d, color: key, layers: { front: swap(d.layers.front), back: swap(d.layers.back) } });
  };

  const buy = () => {
    if (!sides.length) {
      setError("Put a picture or a text on it first.");
      top.current?.scrollIntoView({ block: "center" });
      return;
    }
    if (!total) return setError("Choose how many.");
    setError("");
    const kept = keepDesign(d);
    setD(kept);
    const lines = blank.sizes.filter((s) => counts[s] > 0).map((s) => ({ slug: printSlug(kept.id), size: s, qty: counts[s] }));
    if (!single && lines.length === 1) rememberSize(lines[0].size);
    addToCart(lines, { title: "Added to bag", detail: `Printed ${blank.name.toLowerCase()}, ${total} ${total === 1 ? "piece" : "pieces"}` });
  };

  const save = () => {
    if (!sides.length) return setError("Put a picture or a text on it first.");
    setD(saveDesign(d));
    notify({ title: "Design saved", detail: "You will find it below and in your account" });
  };

  const reset = () => {
    setD(emptyDesign(d.piece, d.color));
    setPicked(null);
    setError("");
  };

  const cm = (l: Layer) => Math.round((blank.areas[view]!.cm * l.size) / 100);
  const soft = layer?.kind === "image" && layer.px !== undefined && layer.px / (cm(layer) / 2.54) < 100;

  return (
    <>
      <div ref={top} className={styles.box}>
        <div className={styles.pieces} role="group" aria-label="Piece">
          {BLANKS.map((b) => (
            <button key={b.key} type="button" aria-pressed={b.key === d.piece} onClick={() => pickPiece(b.key)}>
              <span className={styles.thumb}>
                <Image src={blankImage(b.key, d.color)} alt="" fill sizes="160px" />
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
            <Editor design={d} side={view} picked={picked} onPick={setPicked} onChange={change} onRemove={remove} />
          </div>
          {blank.areas.back && (
            <div className={styles.sides} role="group" aria-label="Side">
              {(["front", "back"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={view === s}
                  onClick={() => {
                    setSide(s);
                    setPicked(null);
                  }}
                >
                  {s === "front" ? "Front" : "Back"}
                  {d.layers[s].length > 0 && <span aria-label="has a print" />}
                </button>
              ))}
            </div>
          )}
          <p className={styles.zone}>
            Print area {blank.areas[view]!.cm} × {Math.round((blank.areas[view]!.cm * blank.areas[view]!.h) / blank.areas[view]!.w)} cm
          </p>
        </div>

        <div className={styles.panel}>
          <section className={styles.block}>
            <h2>
              Fabric <span>{colorOf(d.color).name}</span>
            </h2>
            <div className={styles.swatches} role="group" aria-label="Fabric colour">
              {BLANK_COLORS.map((c) => (
                <button key={c.key} type="button" aria-pressed={c.key === d.color} aria-label={c.name} title={c.name} style={{ "--sw": c.hex } as CSSProperties} onClick={() => pickColor(c.key)} />
              ))}
            </div>
            <p className={styles.small}>{blank.material}</p>
          </section>

          <section className={styles.block}>
            <h2>
              On the {view}
              {blank.areas.back && layers.length > 0 && (
                <button type="button" className={styles.link} onClick={() => d.layers[other].length ? replace.current?.showModal() : copyOver()}>
                  Copy to the {other}
                </button>
              )}
            </h2>

            {layers.length > 0 && (
              <ul role="list" className={styles.layers}>
                {layers.map((l) => (
                  <li key={l.id} data-picked={l.id === picked || undefined}>
                    <button type="button" className={styles.layer} aria-pressed={l.id === picked} onClick={() => setPicked(l.id === picked ? null : l.id)}>
                      <span className={styles.layerIcon}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {l.kind === "image" ? <img src={l.src} alt="" /> : <Icon name="text" size={20} />}
                      </span>
                      <span className={styles.layerName}>{l.kind === "image" ? l.name : l.text || "Empty text"}</span>
                    </button>
                    <button type="button" className={styles.del} aria-label="Remove" onClick={() => remove(l.id)}>
                      <Icon name="trash" size={18} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {layer && (
              <div className={styles.controls}>
                {layer.kind === "text" && (
                  <>
                    <textarea aria-label="Text" rows={2} maxLength={60} value={layer.text} onChange={(e) => change(layer.id, { text: e.target.value })} />
                    <div className={styles.inks}>
                      <div className={styles.fonts} role="group" aria-label="Typeface">
                        <button type="button" aria-pressed={layer.font === "head"} data-font="head" onClick={() => change(layer.id, { font: "head" })}>
                          Wide
                        </button>
                        <button type="button" aria-pressed={layer.font === "body"} onClick={() => change(layer.id, { font: "body" })}>
                          Plain
                        </button>
                      </div>
                      <div className={styles.dots} role="group" aria-label="Ink">
                        {INKS.map((c, i) => (
                          <button key={c} type="button" aria-pressed={layer.color === c} aria-label={INK_NAMES[i]} style={{ background: c }} onClick={() => change(layer.id, { color: c })} />
                        ))}
                      </div>
                    </div>
                  </>
                )}
                <label className={styles.slider}>
                  <span>Size</span>
                  <input type="range" min={4} max={layer.kind === "image" ? 140 : 80} step={0.5} value={layer.size} onChange={(e) => change(layer.id, { size: Number(e.target.value) })} />
                  <output>{layer.kind === "image" ? `${cm(layer)} cm` : `${Math.round(layer.size)}`}</output>
                </label>
                <label className={styles.slider}>
                  <span>Turn</span>
                  <input type="range" min={-180} max={180} step={1} value={layer.rot} onChange={(e) => change(layer.id, { rot: Number(e.target.value) })} />
                  <output>{layer.rot}°</output>
                </label>
                <button type="button" className={styles.center} onClick={() => change(layer.id, { x: 50, y: 50, rot: 0 })}>
                  <Icon name="center" size={18} />
                  Centre it
                </button>
                {soft && <p className={styles.warn}>At this size the picture may look soft. Make it smaller or use a larger file.</p>}
              </div>
            )}

            {layers.length < MAX_LAYERS ? (
              <div className={styles.add} data-mini={layers.length > 0 || undefined}>
                <Dropzone compact mini={layers.length > 0} onPicture={addPicture} />
                <button type="button" className={styles.addText} onClick={() => add(textLayer("YOUR\nTEXT", ink))}>
                  <Icon name="text" size={20} />
                  Add text
                </button>
              </div>
            ) : (
              <p className={styles.small}>Four elements on a side is the limit.</p>
            )}
          </section>
        </div>

        <div className={styles.bottom}>
          <section className={styles.sizes}>
            <h2>{single ? "How many" : "Sizes"}</h2>
            <div className={styles.grid}>
              {blank.sizes.map((s) => {
                const n = counts[s] ?? 0;
                const set = (v: number) => setQty({ ...counts, [s]: Math.max(0, Math.min(200, v)) });
                return (
                  <div key={s} className={styles.size} data-on={n > 0 || undefined}>
                    {!single && <span>{s}</span>}
                    <button type="button" aria-label={`One less, ${s}`} disabled={n === 0} onClick={() => set(n - 1)}>
                      <Icon name="minus" size={16} />
                    </button>
                    <input aria-label={`Quantity, ${s}`} inputMode="numeric" value={n} onChange={(e) => set(Number(e.target.value.replace(/\D/g, "")) || 0)} onFocus={(e) => e.target.select()} />
                    <button type="button" aria-label={`One more, ${s}`} onClick={() => set(n + 1)}>
                      <Icon name="plus" size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
            <p className={styles.small}>
              {next ? `${next.from - total} more and every piece is ${next.off}% off.` : "You have the best price."}
            </p>
          </section>

          <section className={styles.sum}>
            <div className={styles.methods} role="group" aria-label="How it is printed">
              {METHODS.map((m) => (
                <button key={m.key} type="button" aria-pressed={d.method === m.key} title={m.note} onClick={() => setD({ ...d, method: m.key })}>
                  {m.name}
                </button>
              ))}
            </div>
            <dl>
              <div>
                <dt>{blank.name}, one side printed</dt>
                <dd>{formatPrice(blank.price)}</dd>
              </div>
              {sides.length > 1 && (
                <div>
                  <dt>Second side</dt>
                  <dd>+{formatPrice(SECOND_SIDE)}</dd>
                </div>
              )}
              {d.method === "embroidery" && (
                <div>
                  <dt>Embroidery</dt>
                  <dd>+{formatPrice(Math.max(1, sides.length) * EMBROIDERY)}</dd>
                </div>
              )}
              {tier.off > 0 && (
                <div>
                  <dt>
                    {tier.off}% off from {tier.from}
                  </dt>
                  <dd>−{formatPrice(basePrice(d) - unit)}</dd>
                </div>
              )}
              <div className={styles.each}>
                <dt>One piece</dt>
                <dd>{formatPrice(unit)}</dd>
              </div>
            </dl>
          </section>

          <section className={styles.buy}>
            <p className={styles.total}>
              <strong>{formatPrice(unit * total)}</strong>
              <span>
                {total} {total === 1 ? "piece" : "pieces"}, ready in {total > 10 ? "8 to 12" : "five"} working days
              </span>
            </p>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <Button onClick={buy} block className={styles.go}>
              Add to bag
            </Button>
            <div className={styles.links}>
              <button type="button" onClick={save}>
                <Icon name="heart" size={18} />
                Save design
              </button>
              <button type="button" onClick={reset}>
                <Icon name="trash" size={18} />
                Start over
              </button>
            </div>
          </section>
        </div>
      </div>

      <Drawer ref={replace} title={`Replace layers on the ${other}?`} center narrow>
        <div className={styles.replace}>
          <p>Copying will replace all layers on the {other} with the layers from the {view}.</p>
          <div>
            <Button variant="outline" onClick={() => replace.current?.close()}>Cancel</Button>
            <Button onClick={copyOver}>Replace layers</Button>
          </div>
        </div>
      </Drawer>

      <Saved
        current={d.id}
        onOpen={(x) => {
          setD(x);
          setSide(x.layers.front.length ? "front" : "back");
          setPicked(null);
          setQty(null);
          top.current?.scrollIntoView({ block: "start" });
        }}
      />
    </>
  );
}

function Saved({ current, onOpen }: { current: string; onOpen: (d: Design) => void }) {
  const ids = saved.use();
  const all = prints.use();
  const items = ids.map((id) => all[id]).filter(Boolean);
  if (!items.length) return null;
  return (
    <section className={styles.saved} aria-labelledby="saved-title">
      <h2 id="saved-title">Your designs</h2>
      <ul role="list">
        {items.map((x) => (
          <li key={x.id} data-on={x.id === current || undefined}>
            <button type="button" className={styles.open} aria-label={`Open the ${blankOf(x.piece).name.toLowerCase()}`} onClick={() => onOpen(x)}>
              <DesignView design={x} side={x.layers.front.length ? "front" : "back"} sizes="240px" alt="" />
            </button>
            <button type="button" className={styles.forget} aria-label="Delete this design" onClick={() => forgetDesign(x.id)}>
              <Icon name="close" size={18} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
