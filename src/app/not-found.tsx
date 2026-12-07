import type { Metadata } from "next";
import { Oops } from "@/components/ui/Oops";
import { ProductRail } from "@/components/ui/ProductRail";
import { BEST, bySlug } from "@/data/products";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Oops title="This one is off the map" text="There is no page at this address. It may have moved, or it never was." />
      <ProductRail id="nf-best" title="Worn the most" items={BEST.map(bySlug)} />
    </>
  );
}
