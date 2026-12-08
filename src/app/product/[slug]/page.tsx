import type { Metadata } from "next";
import Link from "next/link";
import { ProductView } from "@/components/product/ProductView";
import { share, SITE_NAME } from "@/lib/meta";
import { bySlug, CATEGORIES, PRODUCTS } from "@/data/products";
import styles from "./page.module.css";

export const dynamicParams = false;

export const generateStaticParams = () => PRODUCTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = bySlug((await params).slug);
  const description = `${p.description} ${p.material}.`;
  return { title: p.name, description, ...share(`${p.name} | ${SITE_NAME}`, description, { url: p.images[0], alt: `${p.name}, ${p.color.name.toLowerCase()}` }) };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const product = bySlug((await params).slug);
  const category = CATEGORIES.find((c) => c.slug === product.category)!;
  return (
    <>
      <nav aria-label="Breadcrumbs" className={`container ${styles.crumbs}`}>
        <Link href="/shop">Shop</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/shop/${category.slug}`}>{category.name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <ProductView key={product.slug} product={product} />
    </>
  );
}
