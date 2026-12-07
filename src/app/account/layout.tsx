import type { Metadata } from "next";
import { Shell } from "@/components/account/Shell";

export const metadata: Metadata = { title: "Account", robots: { index: false } };

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <div className="flush-end">
      <Shell>{children}</Shell>
    </div>
  );
}
