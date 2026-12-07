"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";

/** The logo: goes home, and on the home page goes back up to the hero */
export function HomeLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  const path = usePathname();
  return (
    <Link
      href="/"
      className={className}
      aria-label={path === "/" ? "OFFORM, back to top" : "OFFORM, home"}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        onClick?.();
        if (path !== "/") return;
        e.preventDefault();
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        // an open menu locks the scroll until the next frame
        requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" })));
        if (location.search || location.hash) window.history.replaceState(null, "", "/");
      }}
    >
      <Logo variant="full" title="" />
    </Link>
  );
}
