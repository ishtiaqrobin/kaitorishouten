import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeJapaneseYen,
  Banknote,
  Boxes,
  ClipboardCheck,
  Gauge,
  MapPinned,
  Store,
  Truck,
  Building2,
  TrendingDown,
  TrendingUp,
  Minus,
} from "lucide-react";
import { HeroCarousel } from "@/components/hero-carousel";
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

/** Deterministic demo trend from the product id: up / flat / down. */
function priceTrend(id: string) {
  const hash = [...id].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const mod = hash % 5;
  if (mod <= 1) return { dir: "up" as const, amount: 500 * ((hash % 4) + 1) };
  if (mod === 2) return { dir: "flat" as const, amount: 0 };
  return { dir: "down" as const, amount: 500 * ((hash % 3) + 1) };
}

function Home() {
  const popular = products.filter((p) => p.popular);

  return (
    <>
      <HeroCarousel />

      <section className="relative z-10 mx-auto -mt-12 max-w-5xl px-4">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {popularCategories.map((cat) => (
            <Link
              key={cat.label}
              to="/category/$group/$sub"
              params={{ group: cat.group, sub: cat.sub }}
              className="group rounded-xl border-b-4 bg-card p-4 text-center shadow-md transition-transform hover:-translate-y-1"
              style={{ borderBottomColor: cat.tint }}
            >
              <span className="mx-auto mb-2 block h-14 w-14 overflow-hidden rounded-full">
                <img
                  src={tileImages[cat.sub]}
                  alt={cat.label}
                  loading="lazy"
                  width={640}
                  height={640}
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="text-xs font-bold group-hover:text-primary">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4">
          <SectionTitle sub="Pick whichever suits you. All three are free.">
            Three ways to sell
          </SectionTitle>
          <div className="grid gap-6 md:grid-cols-3">
            {methods.map((method, i) => (
              <Link
                key={method.slug}
                to="/flow/$method"
                params={{ method: method.slug }}
                className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-lg"
              >
                <div className="mb-4 text-4xl font-black text-primary opacity-20">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="text-lg font-bold group-hover:text-primary">
                  {method.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{method.text}</p>
                <span className="mt-4 flex items-center text-sm font-bold text-primary">
                  See the steps
                  <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-card py-16">
        <div className="mx-auto max-w-5xl px-4">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold">Buyback price ranking</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Today's highest offers across every category
              </p>
            </div>
            <Link
              to="/category/$group"
              params={{ group: "electronics" }}
              className="text-sm font-semibold text-primary hover:underline"
            >
              View all prices
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {popular.map((product) => {
              const trend = priceTrend(product.id);
              return (
                <div key={product.id} className="relative">
                  <ProductCard product={product} />
                  <span
                    className={`absolute right-2 top-2 flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm ${
                      trend.dir === "up"
                        ? "bg-green-100 text-green-700"
                        : trend.dir === "down"
                          ? "bg-red-100 text-red-700"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {trend.dir === "up" ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : trend.dir === "down" ? (
                      <TrendingDown className="h-3 w-3" />
                    ) : (
                      <Minus className="h-3 w-3" />
                    )}
                    {trend.dir === "flat"
                      ? "±0"
                      : `${trend.dir === "up" ? "+" : "-"}¥${trend.amount.toLocaleString()}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-band py-16">
        <div className="mx-auto max-w-4xl px-4">
          <SectionTitle sub="Campaigns, price changes and opening hours">
            Latest news
          </SectionTitle>
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {news.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                to="/news/$id"
                params={{ id: item.id }}
                className="group flex items-center gap-4 border-b border-border px-6 py-4 last:border-0 hover:bg-band sm:gap-6"
              >
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  {item.date}
                </span>
                <span className="shrink-0 rounded bg-primary/10 px-2 py-0.5 text-[10px] font-black uppercase text-primary sm:w-24 sm:text-center">
                  {item.tag}
                </span>
                <span className="text-sm font-semibold group-hover:text-primary">
                  {item.title}
                </span>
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

      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4">
          <SectionTitle sub="Six reasons sellers come back to us">
            What makes Kaitori Shouten different
          </SectionTitle>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {merits.map((merit) => (
              <div
                key={merit.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <merit.icon className="h-7 w-7 text-primary" />
                <h3 className="mt-4 text-base font-bold">{merit.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{merit.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16">
        <div className="flex flex-col items-center justify-between gap-8 rounded-3xl bg-foreground p-8 text-background md:flex-row md:p-12">
          <div>
            <h2 className="text-2xl font-bold">Visit us in Tokyo</h2>
            <p className="mt-2 text-sm opacity-70">
              Four counters across the city plus our Saitama mail-in centre.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {stores.slice(0, 4).map((store) => (
                <Link
                  key={store.id}
                  to="/shops/$id"
                  params={{ id: store.id }}
                  className="rounded-xl border border-background/15 px-4 py-3 transition-colors hover:border-background/40"
                >
                  <p className="text-sm font-bold">{store.name}</p>
                  <p className="text-xs opacity-60">{store.area}</p>
                </Link>
              ))}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-6">
            <div className="text-center">
              <div className="text-4xl font-black text-primary-foreground">
                {String(stores.length).padStart(2, "0")}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                Locations
              </div>
            </div>
            <div className="h-12 w-px bg-background/20" />
            <Link
              to="/shops"
              className="rounded-full bg-background px-8 py-3 text-sm font-bold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              All stores
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
