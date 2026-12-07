import { Categories } from "@/components/home/Categories";
import { Hero } from "@/components/home/Hero";
import { Made } from "@/components/home/Made";
import { NewIn } from "@/components/home/NewIn";
import { PrintTeaser } from "@/components/home/PrintTeaser";
import { Service } from "@/components/home/Service";
import { ProductRail } from "@/components/ui/ProductRail";
import { BEST, bySlug } from "@/data/products";

export default function HomePage() {
  return (
    <>
      <Hero />
      <NewIn />
      <Categories />
      <PrintTeaser />
      <ProductRail id="best-title" title="Worn the most" items={BEST.map(bySlug)} />
      <Made />
      <Service />
    </>
  );
}
