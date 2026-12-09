# OFFORM

**A techwear storefront and browser-based print studio built with Next.js.**

OFFORM is an independent portfolio project by Dmytro Zhuravlov. It pairs an editorial clothing shop with a customization workflow that takes a design from a garment preview through pricing, the bag, and a simulated checkout.

[Open the live demo](https://ofform.dzlabs.workers.dev/)

![OFFORM homepage hero with the Built for rain look and its shoppable outfit](docs/images/ofform-home-hero.jpg)

## Features

- **Storefront.** Browse a 20-piece catalog with shareable filter and sort URLs, product search, galleries, size guides, quick add, and a wishlist.
- **Print Studio.** Choose a garment and color, add an image or text, and place, scale, or rotate layers within the print area. Pricing updates with the print method, printed sides, and quantity. Designs can be saved or added to the bag.
- **Shopping bag and checkout.** Change sizes and quantities, apply a promo, and see delivery and totals. Try both a successful order and a simulated payment decline.
- **Demo account.** Explore order history, saved designs, addresses, and size preferences using fictional details.

## Tech stack

| Technology | Role |
| --- | --- |
| TypeScript 5 | Application code, catalog data, validation, and pricing logic |
| Next.js 16 App Router | File-based routes, page rendering, metadata, and image optimization |
| React 19 | Interactive storefront, checkout, and print editor |
| CSS Modules and CSS custom properties | Component styles, responsive layouts, and shared design tokens |
| Canvas API and Web Storage | Local image processing and browser-side persistence |
| npm and ESLint | Reproducible dependency installation and static checks |

## Run locally

Use Node.js 24 and npm. The repository includes the catalog images and fonts. Local development requires no environment variables or API keys.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Checks and production mode

```sh
npm run lint
npm run build
npm start
```

The build includes TypeScript checking. For deployment, use a Next.js-compatible host and set `metadataBase` in the root layout to the public site URL so product sharing previews resolve correctly.

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/app/` | App Router pages, layouts, and route metadata |
| `src/components/` | Feature components grouped by storefront, product, studio, bag, checkout, and account |
| `src/data/` | Catalog, garment specifications, help content, and demo copy |
| `src/lib/` | Cart, filters, search, pricing, validation, and browser storage |
| `src/styles/` | Shared typography, color, and layout tokens |
| `public/img/` | Storefront photography and print-studio garment previews |

## Demo behavior and data

Checkout, authentication, email forms, and fulfillment are simulated. Use fictional contact details and a throwaway demo password. Cart contents, saved designs, and preferences use local storage. Account details, orders, and the checkout draft use session storage. Images added to the studio are processed in the browser. The account settings include a reset that clears the demo data for this site.

Try `OUTSIDE10` in the bag, or select **Show me how a declined payment looks** during checkout to test the recovery path.

## Credits

Design and development by Dmytro Zhuravlov. Storefront imagery is generated for the OFFORM concept. Special Gothic and Special Gothic Expanded One are bundled under the [SIL Open Font License 1.1](src/app/fonts/OFL.txt).
