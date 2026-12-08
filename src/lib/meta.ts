import type { Metadata } from "next";

/** Where the site lives: set SITE_URL when it gets its own domain, Vercel gives its address by itself */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = process.env.SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3200");

export const SITE_NAME = "OFFORM";
export const SITE_TITLE = "OFFORM: clothes outside the standard";
export const SITE_DESCRIPTION = "Techwear with hard shells, loud seams and working straps, plus a print studio for your own designs. A portfolio demo shop.";

export const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "OFFORM home page: a model in a black techwear jacket next to the title Outside the standard" };

/** A page's own preview: everything of the site's, with its own title, text and picture */
export function share(title: string, description: string, image?: { url: string; alt: string }): Metadata {
  const images = [image ?? OG_IMAGE];
  return {
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Title, text and preview of one page in one go */
export const page = (title: string, description: string, image?: { url: string; alt: string }): Metadata => ({
  title,
  description,
  ...share(`${title} | ${SITE_NAME}`, description, image),
});
