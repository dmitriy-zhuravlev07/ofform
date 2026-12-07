import type { Metadata } from "next";
import { Designs } from "@/components/account/Pages";

export const metadata: Metadata = { title: "Designs" };

export default function Page() {
  return <Designs />;
}
