import type { Metadata } from "next";
import { Suspense } from "react";
import { Failed } from "@/components/checkout/Result";

export const metadata: Metadata = { title: "Payment declined", robots: { index: false } };

export default function Page() {
  return (
    <Suspense>
      <Failed />
    </Suspense>
  );
}
