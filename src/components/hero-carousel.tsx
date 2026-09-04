import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PriceSearch } from "@/components/price-search";

type Slide = {
  eyebrow: string;
  title: string;
  lines: string[];
  cta: { label: string; to: string };
};

const slides: Slide[] = [
  {
    eyebrow: "Limited time",
    title: "Freight-collect campaign",
    lines: [
      "Yamato Transport and Sagawa Express only",
      "Five items or three phones per box",
      "Assessed value of ¥100,000 or more per box",
    ],
    cta: { label: "Campaign details", to: "/news/freight-campaign" },
  },
  {
    eyebrow: "New service",
    title: "eKYC verification in 2 minutes",
    lines: [
      "Verify your ID straight from your phone",
      "No paper documents in your parcel",
      "Payouts roughly one business day faster",
    ],
    cta: { label: "How eKYC works", to: "/help/identity-verification" },
  },
  {
    eyebrow: "Store buyback",
    title: "Cash on the spot, four Tokyo counters",
    lines: [
      "Walk in without an appointment",
      "Free assessment from a single item",
      "Paid in cash immediately, any amount",
    ],
    cta: { label: "Find a store", to: "/shops" },
  },
  {
    eyebrow: "Prices up",
    title: "Switch 2 raised by up to ¥6,000",
    lines: [
      "Sealed units attract the highest rate",
      "Extra ¥2,000 for Joy-Con 2 bundles",
      "Prices reviewed every week",
    ],
    cta: { label: "See console prices", to: "/category/electronics/consoles" },
  },
  {
    eyebrow: "Business",
    title: "Corporate desk for 20 units and up",
    lines: [
      "On-site collection anywhere in Japan",
      "Written quote before we collect",
      "Invoice-compliant paperwork",
    ],
    cta: { label: "Corporate flow", to: "/flow/corporate" },
  },
];

export function HeroCarousel() {
  const [index, setIndex] = useState(0);

  const go = useCallback((delta: number) => {
    setIndex((i) => (i + delta + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => go(1), 7000);
    return () => window.clearInterval(timer);
  }, [go]);

  const slide = slides[index]!;

  return (
    <section
      className="relative overflow-hidden bg-primary text-primary-foreground"
      aria-roledescription="carousel"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          background:
            "radial-gradient(circle at 75% 20%, white 0%, transparent 55%)",
        }}
      />
      <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-10 px-4 pb-24 pt-14 md:flex-row md:items-start md:justify-between md:px-6">
        <div className="max-w-xl text-center md:text-left">
          <span
            key={slide.title}
            className="inline-block rounded-full bg-accent px-3 py-1 text-sm font-bold text-accent-foreground"
          >
            {slide.eyebrow}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {slide.title}
          </h1>
          <ul className="mx-auto mt-5 w-fit space-y-1.5 text-left md:mx-0">
            {slide.lines.map((line) => (
              <li
                key={line}
                className="flex gap-2.5 text-sm text-primary-foreground/85 sm:text-base"
              >
                <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-70" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <Link
            to={slide.cta.to as "/"}
            className="mt-7 inline-flex items-center rounded-full bg-card px-7 py-3 text-sm font-bold text-primary shadow-lg transition-transform hover:scale-[1.03] active:scale-95"
          >
            {slide.cta.label}
          </Link>

          <div className="mt-8 flex items-center justify-center gap-3 md:justify-start">
            <button
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="rounded-full border border-primary-foreground/30 p-1.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.title}
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index
                      ? "w-7 bg-primary-foreground"
                      : "w-1.5 bg-primary-foreground/35"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => go(1)}
              aria-label="Next slide"
              className="rounded-full border border-primary-foreground/30 p-1.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="w-full max-w-sm shrink-0 rounded-2xl bg-card p-6 text-card-foreground shadow-2xl">
          <p className="mb-3 text-sm font-bold text-muted-foreground">
            Check today's buyback price
          </p>
          <PriceSearch compact />
          <div className="mt-4 flex flex-wrap gap-2">
            {["iPhone 16 Pro", "Switch 2", "Yamazaki 12yr"].map((chip) => (
              <span
                key={chip}
                className="rounded bg-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
