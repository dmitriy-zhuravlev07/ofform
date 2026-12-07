import { LOGO } from "./logo-paths";

type Props = { variant?: keyof typeof LOGO; className?: string; title?: string };

/** Colour comes from CSS `color`. The square in the full version stays lime. */
export function Logo({ variant = "compact", className, title = "OFFORM" }: Props) {
  const l = LOGO[variant];
  return (
    <svg viewBox={l.viewBox} className={className} focusable="false" {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}>
      <path fill="currentColor" d={l.ink} />
      {l.square && <path fill="var(--lime)" d={l.square} />}
    </svg>
  );
}
