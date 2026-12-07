import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import styles from "./Button.module.css";

type Common = { variant?: "solid" | "outline" | "lime" | "link"; block?: boolean; className?: string; children: ReactNode };
type Props = (Common & { href: string }) | (Common & { href?: undefined } & Omit<ComponentProps<"button">, "className" | "children">);

export function Button({ variant = "solid", block, className, children, ...rest }: Props) {
  const cls = [styles.btn, styles[variant], block && styles.block, className].filter(Boolean).join(" ");
  const inner = <span>{children}</span>;
  if (rest.href !== undefined) {
    return (
      <Link href={rest.href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" {...(rest as ComponentProps<"button">)} className={cls}>
      {inner}
    </button>
  );
}
