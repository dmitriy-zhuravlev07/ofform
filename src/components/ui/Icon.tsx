const PATHS = {
  arrow: "M4 12h15M13 6l6 6-6 6",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5l5 5",
  bag: "M4 8h16l-1 13H5L4 8ZM8.5 8V6.5a3.5 3.5 0 0 1 7 0V8",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21v-1c0-3 2.5-5 5.5-5h5c3 0 5.5 2 5.5 5v1",
  heart: "M12 21 3 12V7l3.5-3.5h2L12 7l3.5-3.5h2L21 7v5l-9 9Z",
  pause: "M8 5v14M16 5v14",
  play: "M7 5v14l11-7L7 5Z",
  filter: "M3 6h18M7 12h10M10 18h4",
  large: "M3 4h7v16H3zM14 4h7v16h-7z",
  small: "M3 4h4v7H3zM10 4h4v7h-4zM17 4h4v7h-4zM3 14h4v6H3zM10 14h4v6h-4zM17 14h4v6h-4z",
  minus: "M5 12h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  ruler: "M3 16 16 3l5 5L8 21l-5-5ZM7 12l2 2M10 9l3 3M13 6l2 2",
  truck: "M2 6h12v11H2zM14 10h4l4 4v3h-8M6 17a2 2 0 1 0 .01 0M17 17a2 2 0 1 0 .01 0",
  back: "M9 7 4 12l5 5M4 12h11a5 5 0 0 1 5 5v2",
  share: "M12 3v12M8 7l4-4 4 4M5 11v9h14v-9",
  link: "M10 14 14 10M8 11l-3 3a3.5 3.5 0 0 0 5 5l3-3M16 13l3-3a3.5 3.5 0 0 0-5-5l-3 3",
  text: "M5 7V4h14v3M12 4v16M9 20h6",
  rotate: "M19 12a7 7 0 1 1-2.5-5.4M19 3v5h-5",
  center: "M12 3v18M3 12h18M8 8h8v8H8z",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  up: "M12 20V5M6 11l6-6 6 6",
  menu: "M3 7h18M3 12h18M3 17h18",
  close: "m5 5 14 14M19 5 5 19",
  chevron: "m6 9 6 6 6-6",
  plus: "M12 5v14M5 12h14",
  check: "m5 12.5 4.5 4.5L19 7.5",
  prev: "M20 12H5M11 6l-6 6 6 6",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, fill = "none", className }: { name: IconName; size?: number; fill?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={2} strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" focusable="false" className={className}>
      <path d={PATHS[name]} />
    </svg>
  );
}
