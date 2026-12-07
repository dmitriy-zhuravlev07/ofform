"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ACCEPT, fileToImage } from "@/lib/design";
import styles from "./Dropzone.module.css";

export type Picture = Awaited<ReturnType<typeof fileToImage>>;

export function Dropzone({ onPicture, compact, mini }: { onPicture: (p: Picture) => void; compact?: boolean; mini?: boolean }) {
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const pick = async (f?: File) => {
    setOver(false);
    if (!f) return;
    try {
      onPicture(await fileToImage(f));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <button
        type="button"
        className={styles.drop}
        data-over={over || undefined}
        data-compact={compact || undefined}
        data-mini={mini || undefined}
        onClick={() => file.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
      >
        <Icon name="upload" size={mini ? 20 : compact ? 24 : 32} />
        <strong>{mini ? "Add picture" : "Drop a file or choose one"}</strong>
        {!mini && <span>PNG, JPG, WebP or SVG, up to 10 MB. It stays in your browser.</span>}
      </button>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <input
        ref={file}
        type="file"
        hidden
        accept={ACCEPT}
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </>
  );
}
