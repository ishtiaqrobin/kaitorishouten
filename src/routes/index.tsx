import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BadgeJapaneseYen,
  Banknote,
  Boxes,
  ClipboardCheck,
  Gauge,
  MapPinned,
  Store,
  Truck,
  Building2,
} from "lucide-react";
import { HeroCarousel } from "@/components/hero-carousel";
import { PriceSearch } from "@/components/price-search";
import { SectionTitle } from "@/components/page-header";
import { ProductCard } from "@/components/product-card";
import { popularCategories, products } from "@/data/catalog";
import { news, stores } from "@/data/site";
import { tileImages } from "@/lib/images";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kaitori Shouten | Phone, Console & Whisky Buyback in Tokyo" },
      {
        name: "description",
        content:
          "Check buyback prices for iPhone, Android, consoles, cameras and whisky. Free assessment, cash on the spot in Tokyo, free mail-in service nationwide.",
      },
      { property: "og:title", content: "Kaitori Shouten | Phone, Console & Whisky Buyback in Tokyo" },
      {
        property: "og:description",
        content:
          "Check buyback prices for iPhone, Android, consoles, cameras and whisky. Free assessment, cash on the spot in Tokyo, free mail-in service nationwide.",
      },
    ],
  }),
  component: Home,
});

const methods = [
  {
    icon: Store,
    slug: "store",
    title: "Store buyback",
    text: "Walk into any of our four Tokyo counters and leave with cash the same visit.",
  },
  {
    icon: Truck,
    slug: "mail",
    title: "Mail-in buyback",
    text: "Free shipping kit, eKYC verification and payment by transfer, anywhere in Japan.",
  },
  {
    icon: Building2,
    slug: "corporate",
    title: "Corporate buyback",
    text: "Fleet retirement and dead stock, collected on site with invoice-compliant paperwork.",
  },
] as const;

const merits = [
  {
    icon: BadgeJapaneseYen,
    title: "Top-tier prices nationwide",
    text: "Domestic and overseas sales routes let us hold high prices even when the market moves.",
  },
  {
    icon: Banknote,
    title: "Cash, whatever the amount",
    text: "Store assessments are paid in cash on the spot, with no upper limit and no waiting.",
  },
  {
    icon: Boxes,
    title: "Bulk volume welcome",
    text: "Private sellers and businesses alike. Retired handsets or unused stock, we take the lot.",
  },
  {
    icon: ClipboardCheck,
    title: "Free even if you decline",
    text: "Assessment is free from a single item, with no obligation to sell and no hidden fee.",
  },
  {
    icon: Gauge,
    title: "Specialist speed",
    text: "Experienced assessors quote market-matched prices in minutes, not days.",
  },
  {
    icon: MapPinned,
    title: "Every prefecture covered",
    text: "No store nearby is no problem. Mail-in gets you the same Tokyo prices.",
  },
];

function Home() {
  const popular = products.filter((p) => p.popular);

  return (
    <>
      <HeroCarousel />

      <section className="border-b border-border py-10">
        <div className="mx-auto max-w-7xl px-4">
          <PriceSearch />
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-8 text-lg font-bold">Popular categories</h2>
          <div className="grid grid-cols-3 gap-6 sm:grid-cols-4 lg:grid-cols-7">
            {popularCategories.map((cat) => (
              <Link
                key={cat.label}
                to="/category/$group/$sub"
                params={{ group: cat.group, sub: cat.sub }}
                className="group flex flex-col items-center gap-3 text-center"
              >
                <span
                  className="block h-24 w-24 overflow-hidden rounded-full ring-2 ring-transparent transition-all group-hover:ring-primary sm:h-28 sm:w-28"
                  style={{ backgroundColor: cat.tint }}
                >
                  <img
                    src={tileImages[cat.sub]}
                    alt={cat.label}
                    loading="lazy"
                    width={640}
                    height={640}
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="text-sm font-semibold group-hover:text-primary">
                  {cat.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-band py-14">
        <div className="mx-auto max-w-4xl px-4">
          <SectionTitle sub="Campaigns, price changes and opening hours">
            Latest news
          </SectionTitle>
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            {news.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                to="/news/$id"
                params={{ id: item.id }}
                className="flex flex-col gap-1 border-b border-border p-4 last:border-0 hover:bg-band sm:flex-row sm:items-center sm:gap-6"
              >
                <span className="shrink-0 text-xs text-muted-foreground">{item.date}</span>
                <span className="shrink-0 rounded-sm bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground sm:w-24 sm:text-center">
                  {item.tag}
                </span>
                <span className="text-sm hover:text-primary">{item.title}</span>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link to="/news" className="text-sm font-semibold text-primary hover:underline">
              View all news
            </Link>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4">
          <SectionTitle sub="Pick whichever suits you. All three are free.">
            Three ways to sell
          </SectionTitle>
          <div className="grid gap-6 md:grid-cols-3">
            {methods.map((method) => (
              <Link
                key={method.slug}
                to="/flow/$method"
                params={{ method: method.slug }}
                className="group rounded-lg border border-border p-6 transition-colors hover:border-primary"
              >
                <method.icon className="h-8 w-8 text-primary" />
                <h3 className="mt-4 text-base font-bold group-hover:text-primary">
                  {method.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{method.text}</p>
                <span className="mt-4 inline-block text-sm font-semibold text-primary">
                  See the steps
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-band py-14">
        <div className="mx-auto max-w-7xl px-4">
          <SectionTitle sub="Six reasons sellers come back to us">
            What makes Kaitori Shouten different
          </SectionTitle>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {merits.map((merit) => (
              <div key={merit.title} className="rounded-lg bg-card p-6">
                <merit.icon className="h-7 w-7 text-primary" />
                <h3 className="mt-4 text-base font-bold">{merit.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{merit.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4">
          <SectionTitle sub="Today's highest offers across every category">
            Popular right now
          </SectionTitle>
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {popular.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border py-14">
        <div className="mx-auto max-w-7xl px-4">
          <SectionTitle sub="Four counters in Tokyo plus the Saitama mail-in centre">
            Our stores
          </SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {stores.map((store) => (
              <Link
                key={store.id}
                to="/shops/$id"
                params={{ id: store.id }}
                className="rounded-lg border border-border p-4 transition-colors hover:border-primary"
              >
                <p className="text-sm font-bold">{store.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{store.area}</p>
                <p className="mt-3 text-sm font-semibold text-primary">{store.phone}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
