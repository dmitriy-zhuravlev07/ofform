import type { Metadata } from "next";
import { Settings } from "@/components/account/Pages";

export const metadata: Metadata = { title: "Details" };

export default function Page() {
  return <Settings />;
}
