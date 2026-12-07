"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import styles from "./Share.module.css";

/** The system sheet on a phone, a short menu elsewhere. The address is always the clean one */
export function Share({ title }: { title: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const start = async () => {
    const here = location.origin + location.pathname;
    if (typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: `${title} | OFFORM`, url: here });
      } catch {
        /* the visitor closed the sheet */
      }
      return;
    }
    setUrl(here);
    setCopied(false);
    setOpen(!open);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // no permission: select the text the old way
      const t = document.createElement("textarea");
      t.value = url;
      root.current?.append(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
  };

  const q = encodeURIComponent;
  const links = [
    { label: "Telegram", href: `https://t.me/share/url?url=${q(url)}&text=${q(title)}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${q(`${title} ${url}`)}` },
    { label: "X", href: `https://twitter.com/intent/tweet?url=${q(url)}&text=${q(title)}` },
    { label: "Email", href: `mailto:?subject=${q(title)}&body=${q(url)}` },
  ];

  return (
    <div ref={root} className={styles.share}>
      <button type="button" className={styles.button} aria-label="Share" aria-expanded={open} onClick={start}>
        <Icon name="share" size={22} />
      </button>
      {open && (
        <div className={styles.menu}>
          <button type="button" onClick={copy} aria-live="polite">
            {copied ? "Link copied" : "Copy link"}
            <Icon name={copied ? "check" : "link"} size={18} />
          </button>
          {links.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
