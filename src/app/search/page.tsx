import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPage } from "@/components/search/SearchPage";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default function Page() {
  return (
    <Suspense>
      <SearchPage />
    </Suspense>
  );
}
