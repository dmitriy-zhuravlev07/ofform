import type { Metadata, Viewport } from "next";
import { AuthDialogs } from "@/components/account/AuthDialogs";
import { BagDrawer } from "@/components/cart/BagDrawer";
import { QuickAdd } from "@/components/cart/QuickAdd";
import { SearchPanel } from "@/components/search/SearchPanel";
import { CartToast } from "@/components/cart/CartToast";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { share, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/meta";
import "./fonts/fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "./" },
  ...share(SITE_TITLE, SITE_DESCRIPTION),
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
