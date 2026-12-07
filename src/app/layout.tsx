import type { Metadata, Viewport } from "next";
import { AuthDialogs } from "@/components/account/AuthDialogs";
import { BagDrawer } from "@/components/cart/BagDrawer";
import { QuickAdd } from "@/components/cart/QuickAdd";
import { SearchPanel } from "@/components/search/SearchPanel";
import { CartToast } from "@/components/cart/CartToast";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import "./fonts/fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "OFFORM: clothes outside the standard", template: "%s | OFFORM" },
  description: "Techwear with hard shells, loud seams and working straps, plus a print studio for your own designs.",
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <CartToast />
        <BagDrawer />
        <QuickAdd />
        <AuthDialogs />
        <SearchPanel />
      </body>
    </html>
  );
}
