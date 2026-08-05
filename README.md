# Kaitorishouten

A frontend demo replicating a Japanese buyback store website ([kaitorishouten-co.jp](https://www.kaitorishouten-co.jp/)). Showcases buyback prices for phones, electronics, cameras, whisky, and luxury goods, with a full reservation/booking flow. All data is fake/demonstration content.

This project was built with [Lovable](https://lovable.dev).

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [TanStack Start](https://tanstack.com/start) (Vite + Nitro) |
| Routing | [TanStack Router](https://tanstack.com/router) |
| UI | React 19, TypeScript 5 |
| Styling | Tailwind CSS v4 |
| Components | [shadcn/ui](https://ui.shadcn.com/) (Radix) |
| State | React Context, TanStack Query |
| Forms | React Hook Form + Zod |
| Icons | Lucide React |

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- npm or [Bun](https://bun.sh/)

## Getting Started

```sh
git clone <repository-url>
cd Frontend
npm i
npm run dev
```

The dev server starts at `http://localhost:3000`.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run build:dev` | Development-mode build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |

## Project Structure

```
src/
├── assets/              # Tile images
├── components/
│   ├── ui/              # 58 shadcn/ui components
│   ├── hero-carousel.tsx
│   ├── phone-dialog.tsx
│   ├── price-search.tsx
│   ├── product-card.tsx
│   ├── product-filters.tsx
│   ├── reservation-context.tsx
│   ├── site-footer.tsx
│   └── site-header.tsx
├── data/
│   ├── catalog.ts       # Products, categories, helpers
│   └── site.ts          # Stores, news, FAQ, help docs
├── hooks/
│   └── use-mobile.tsx
├── lib/                 # Utilities, error handling
├── routes/              # 18 page routes (file-based)
├── router.tsx           # Router configuration
├── server.ts            # SSR server entry
├── start.ts             # CSRF + error middleware
└── styles.css           # Tailwind v4 design system
```

## Features

- **Product Catalog** — 3 category groups, 10 subcategories, 24 products with condition-based pricing (sealed / used / damaged)
- **Search & Filters** — Autocomplete price search, text filter, condition toggle, price range slider, brand checkboxes
- **Sorting & Pagination** — Sort by price, release date, or name; 8 items per page
- **Product Detail** — Large image, condition-based pricing, specifications, related products
- **Reservation System** — Cart with quantity controls, persistent via localStorage
- **Reservation Checkout** — Contact form, buyback method selection, date/time picker
- **Manage Reservation** — Lookup by reference number, edit, or cancel
- **Buyback Flow Guides** — Store visit, mail-in, and corporate buyback methods
- **Store Locator** — 5 store locations with details and contact info
- **News & FAQ** — News listing/detail, grouped FAQ accordion
- **Legal Pages** — Privacy policy, Terms of buyback, Company profile
- **Dark Mode** — Full dark theme support
- **Responsive** — Mobile-first design with sheet navigation
- **SEO** — Per-route meta titles, descriptions, Open Graph, Twitter cards
- **SSR** — Server-side rendering via Nitro (Vercel preset)

## Route Map

| Route | Page |
|---|---|
| `/` | Home — hero carousel, search, categories, news, methods, products |
| `/category/$group` | Category group listing |
| `/category/$group/$sub` | Subcategory with filters, sorting, pagination |
| `/product/$id` | Product detail |
| `/reserve` | Reservation cart & checkout |
| `/reservation-confirmed` | Booking confirmation |
| `/manage-reservation` | Lookup / edit / cancel reservation |
| `/shops` | Store listing |
| `/shops/$id` | Store detail |
| `/flow/$method` | Buyback flow guide |
| `/help/$doc` | Help articles |
| `/news` | News listing |
| `/news/$id` | News article |
| `/faq` | FAQ accordion |
| `/contact` | Contact form |
| `/company` | Company profile |
| `/terms` | Terms of buyback |
| `/privacy` | Privacy policy |

## Deployment

Configured for Vercel deployment via Nitro serverless preset:

```sh
npm run build
```

The build output is generated in `.vercel/output/`.

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5b93cdcc-07c7-4142-8441-f2b9ed0c6b57).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.
