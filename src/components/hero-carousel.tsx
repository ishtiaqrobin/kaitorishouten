import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Slide = {
  eyebrow: string;
  title: string;
  lines: string[];
  cta: { label: string; to: string };
  bg: string;
  fg: string;
};

const slides: Slide[] = [
  {
    eyebrow: "Limited time",
    title: "Freight-collect campaign",
    lines: [
      "Yamato Transport and Sagawa Express only",
      "Five items or three phones per box",
      "Assessed value of ¥100,000 or more per box",
      // "Size 160 / 30kg maximum per box",
      // "Okinawa and remote islands excluded",
    ],
    cta: { label: "Campaign details", to: "/news/freight-campaign" },
    bg: "oklch(0.94 0.09 92)",
    fg: "oklch(0.32 0.14 45)",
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
    bg: "oklch(0.93 0.05 230)",
    fg: "oklch(0.32 0.09 250)",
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
    bg: "oklch(0.94 0.06 25)",
    fg: "oklch(0.34 0.14 28)",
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
    bg: "oklch(0.93 0.08 145)",
    fg: "oklch(0.3 0.1 155)",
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
    bg: "oklch(0.93 0.04 300)",
    fg: "oklch(0.32 0.09 300)",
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
      className="relative overflow-hidden transition-colors duration-500"
      style={{ backgroundColor: slide.bg, color: slide.fg }}
      aria-roledescription="carousel"
    >
      <div className="mx-auto flex min-h-[320px] max-w-5xl flex-col justify-center px-14 py-12 sm:min-h-[400px]">
        <p className="text-xs font-bold uppercase tracking-[0.3em] opacity-70">
          {slide.eyebrow}
        </p>
        <h2 className="mt-3 text-3xl font-black leading-tight sm:text-5xl">{slide.title}</h2>
        <ul className="mt-6 space-y-2">
          {slide.lines.map((line, i) => (
            <li key={line} className="flex gap-3 text-sm sm:text-base">
              <span className="font-bold opacity-60">{String(i + 1).padStart(2, "0")}</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
        <Link
          to={slide.cta.to as "/"}
          className="mt-8 inline-flex w-fit items-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {slide.cta.label}
        </Link>
      </div>

      <button
        onClick={() => go(-1)}
        aria-label="Previous slide"
        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full p-2 opacity-60 transition-opacity hover:opacity-100"
      >
        <ChevronLeft className="h-8 w-8" />
      </button>
      <button
        onClick={() => go(1)}
        aria-label="Next slide"
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 opacity-60 transition-opacity hover:opacity-100"
      >
        <ChevronRight className="h-8 w-8" />
      </button>

      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((s, i) => (
          <button
            key={s.title}
            onClick={() => setIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2.5 w-2.5 rounded-full border border-current transition-opacity ${
              i === index ? "bg-current opacity-90" : "opacity-40"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
