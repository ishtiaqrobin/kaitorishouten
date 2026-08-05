# Kaitori Shouten Clone — Full Frontend (English)

A visual clone of kaitorishouten-co.jp: a Japanese electronics/goods buyback ("we buy your stuff") site, rebuilt with English copy and fake data. Frontend only — no backend, no real pricing engine.

## One framework note

This platform builds React apps on TanStack Start (file-based routing, SSR) rather than Next.js App Router. Everything else you asked for is unchanged: Tailwind CSS, shadcn/ui, and supporting packages. The routing API differs slightly, the resulting site is equivalent.

## Design direction

Match the reference closely: white background, red/orange brand accent (logo, buttons, price highlights), light-gray section bands, rounded cards, dense information layout, thin sans-serif headings, circular category tiles.

## Pages

- `/` — Home: header nav, hero banner carousel (5 slides, arrows + dots), price search bar, popular categories (7 circular tiles), latest news table, three buyback methods, six "why us" merit blocks, store strip, footer.
- `/category/:group` — Category landing: sidebar of subcategories, banner, grid of product cards with buyback price.
- `/category/:group/:sub` — Product listing: filter/sort bar, paginated table-style product list with prices and condition badges.
- `/product/:id` — Product detail: images, price by condition (new/used/box), spec table, reserve button, related items.
- `/reserve` — Cart-like reservation UI: item list, quantity controls, running total, shipping-kit options, form step (all client-side state).
- `/flow/store`, `/flow/mail`, `/flow/corporate` — Three buyback-method flow pages with numbered steps and requirement lists.
- `/shops` — Store list with cards (address, hours, phone, access notes) and a placeholder map panel.
- `/shops/:id` — Single store detail.
- `/news` and `/news/:id` — News list and article pages.
- `/faq` — Accordion FAQ grouped by topic.
- `/help/:doc` — Help/guide docs (ID verification, shipping, payment).
- `/contact` — Contact form (validated, fake submit with success toast).
- `/company`, `/terms`, `/privacy` — Static info pages.

## Shared components

Sticky header with dropdown mega-menus (Categories, Buyback Flow), phone-inquiry modal listing branch numbers, mobile drawer nav, cart badge, footer with link columns and legal text.

## Technical notes

- TanStack Start routes under `src/routes/`, shadcn/ui components (carousel, accordion, dialog, dropdown-menu, table, form, sonner), Tailwind v4 tokens in `src/styles.css` for the brand red/orange palette.
- All content from typed fake-data modules in `src/data/` (categories, products, stores, news, FAQs); reservation state in React context + localStorage.
- Generated images for hero banners, category tiles, and product thumbnails.
- Per-route `head()` metadata, semantic HTML, responsive mobile-first layout.

## Out of scope

No database, auth, payments, real search index, or live pricing.
