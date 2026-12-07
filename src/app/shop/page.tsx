import type { Metadata } from "next";
import { Suspense } from "react";
import { Shop, ShopView } from "@/components/shop/Shop";
import { EMPTY } from "@/lib/filters";

export const metadata: Metadata = {
  title: "Everything",
  description: "Techwear jackets, cargo, hoodies, tees and accessories. Ships worldwide.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopView filters={EMPTY} />}>
      <Shop />
    </Suspense>
  );
}
