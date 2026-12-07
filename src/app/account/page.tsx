import type { Metadata } from "next";
import { Overview } from "@/components/account/Pages";

export const metadata: Metadata = { title: "Account" };

export default function Page() {
  return <Overview />;
}
