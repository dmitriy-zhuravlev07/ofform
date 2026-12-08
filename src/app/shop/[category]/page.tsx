import type { Metadata } from "next";
import { Suspense } from "react";
import { Shop, ShopView } from "@/components/shop/Shop";
import { CATEGORIES } from "@/data/products";
import { EMPTY } from "@/lib/filters";
import { page } from "@/lib/meta";

export const dynamicParams = false;

export const generateStaticParams = () => CATEGORIES.map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = CATEGORIES.find((x) => x.slug === category);
  return c ? page(c.name, c.intro) : {};
}

export default async function CategoryPage({ params }: PageProps<"/shop/[category]">) {
  const { category } = await params;
  return (
    <Suspense fallback={<ShopView filters={{ ...EMPTY, types: [category] }} />}>
      <Shop />
    </Suspense>
  );
}
