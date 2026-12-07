import type { Metadata } from "next";
import { Orders } from "@/components/account/Pages";

export const metadata: Metadata = { title: "Orders" };

export default function Page() {
  return <Orders />;
}
