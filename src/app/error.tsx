"use client";

import { useEffect } from "react";
import { Oops } from "@/components/ui/Oops";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return <Oops title="A seam came apart" text="Something broke on this page. Your bag is safe, try once more." onRetry={retry} />;
}
