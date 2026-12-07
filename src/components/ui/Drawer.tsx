"use client";

import type { ReactNode, RefObject } from "react";
import { Icon } from "./Icon";
import styles from "./Drawer.module.css";

type Props = { ref: RefObject<HTMLDialogElement | null>; title: string; count?: number; center?: boolean; sheet?: boolean; narrow?: boolean; onClose?: () => void; foot?: ReactNode; children: ReactNode };

/** Native dialog: focus stays inside, Escape and a click outside close it. A sheet rises from the bottom on a phone */
export function Drawer({ ref, title, count, center, sheet, narrow, onClose, foot, children }: Props) {
  return (
    <dialog ref={ref} className={styles.drawer} data-center={center || sheet || undefined} data-sheet={sheet || undefined} data-narrow={narrow || undefined} aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <p>
            {title}
            {!!count && <span>{count}</span>}
          </p>
          <button type="button" aria-label="Close" onClick={() => ref.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
        {foot && <div className={styles.foot}>{foot}</div>}
      </div>
    </dialog>
  );
}
