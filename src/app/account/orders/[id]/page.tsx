import type { Metadata } from "next";
import { OrderPage } from "@/components/account/Pages";

export async function generateMetadata({ params }: PageProps<"/account/orders/[id]">): Promise<Metadata> {
  return { title: `Order ${(await params).id}` };
}

export default async function Page({ params }: PageProps<"/account/orders/[id]">) {
  return <OrderPage id={(await params).id} />;
}
