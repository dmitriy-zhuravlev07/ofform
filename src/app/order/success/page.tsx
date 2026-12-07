import type { Metadata } from "next";
import { Suspense } from "react";
import { Success } from "@/components/checkout/Result";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default function Page() {
  return (
    <Suspense>
      <Success />
    </Suspense>
  );
}
