import { categoryGroups, products, type Condition } from "@/data/catalog";

export type AdminStatus = "active" | "draft" | "archived";

export type AdminVariant = {
  id: string;
  sku: string;
  label: string;
  capacity: string;
  carrier: string;
  priceAdjust: number;
  status: AdminStatus;
};

export type AdminProduct = {
  id: string;
  name: string;
  brand: string;
  group: string;
  sub: string;
  jan: string;
  releasedAt: string;
  status: AdminStatus;
  featured: boolean;
  prices: Record<Condition, number>;
  variants: AdminVariant[];
};

export type AdminCategory = {
  id: string;
  slug: string;
  name: string;
  /** null = top-level group, otherwise the parent group slug */
  parent: string | null;
  note: string;
  status: AdminStatus;
};

export type BannerPlacement = "home-hero" | "home-strip" | "category" | "checkout";

export type AdminBanner = {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  placement: BannerPlacement;
  tint: string;
  order: number;
  status: AdminStatus;
};

export type AdminSettings = {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  maintenance: boolean;
  autoApproveReservations: boolean;
};

export type AdminState = {
  products: AdminProduct[];
  categories: AdminCategory[];
  banners: AdminBanner[];
  settings: AdminSettings;
};

export const statusLabels: Record<AdminStatus, string> = {
  active: "Active",
  draft: "Draft",
  archived: "Archived",
};

export const placementLabels: Record<BannerPlacement, string> = {
  "home-hero": "Home hero",
  "home-strip": "Home strip",
  category: "Category page",
  checkout: "Reservation page",
};

export function adminId(prefix: string) {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rand}`;
}

function seed(): AdminState {
  return {
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      group: p.group,
      sub: p.sub,
      jan: p.jan,
      releasedAt: p.releasedAt,
      status: "active" as AdminStatus,
      featured: Boolean(p.popular),
      prices: { ...p.prices },
      variants: [
        {
          id: `${p.id}-base`,
          sku: p.jan,
          label: p.capacity ? `${p.capacity}${p.carrier ? ` · ${p.carrier}` : ""}` : "Standard",
          capacity: p.capacity ?? "",
          carrier: p.carrier ?? "",
          priceAdjust: 0,
          status: "active" as AdminStatus,
        },
      ],
    })),
    categories: categoryGroups.flatMap((group) => [
      {
        id: `cat-${group.slug}`,
        slug: group.slug,
        name: group.name,
        parent: null,
        note: group.tagline,
        status: "active" as AdminStatus,
      },
      ...group.subcategories.map((sub) => ({
        id: `cat-${group.slug}-${sub.slug}`,
        slug: sub.slug,
        name: sub.name,
        parent: group.slug,
        note: sub.note,
        status: "active" as AdminStatus,
      })),
    ]),
    banners: [
      {
        id: "ban-hero",
        title: "Summer buyback campaign",
        subtitle: "+10% bonus on sealed smartphones until 31 Aug",
        ctaLabel: "Check prices",
        ctaHref: "/category/mobile/iphone",
        placement: "home-hero",
        tint: "oklch(0.86 0.06 240)",
        order: 1,
        status: "active",
      },
      {
        id: "ban-strip",
        title: "Free mail-in kit",
        subtitle: "We cover shipping both ways on orders over ¥30,000",
        ctaLabel: "Book a pickup",
        ctaHref: "/reserve",
        placement: "home-strip",
        tint: "oklch(0.82 0.16 80)",
        order: 2,
        status: "active",
      },
      {
        id: "ban-whisky",
        title: "Whisky specialists on duty",
        subtitle: "Japanese bottles appraised by our licensed team",
        ctaLabel: "See whisky prices",
        ctaHref: "/category/lifestyle/whisky",
        placement: "category",
        tint: "oklch(0.84 0.17 110)",
        order: 3,
        status: "draft",
      },
    ],
    settings: {
      storeName: "Kaitori Shouten",
      supportEmail: "support@kaitori.jp",
      supportPhone: "03-1234-5678",
      currency: "JPY",
      maintenance: false,
      autoApproveReservations: true,
    },
  };
}

const KEY = "kaitori-admin-store";
const EVENT = "kaitori-admin-change";

let cache: AdminState | null = null;

export function readAdminState(): AdminState {
  if (cache) return cache;
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as AdminState) : seed();
  } catch {
    cache = seed();
  }
  return cache;
}

export function writeAdminState(next: AdminState) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* ignore */
  }
}

export function updateAdminState(patch: (state: AdminState) => AdminState) {
  writeAdminState(patch(readAdminState()));
}

export function resetAdminState() {
  writeAdminState(seed());
}

export function subscribeAdminState(cb: () => void) {
  const handler = () => {
    cache = null;
    cb();
  };
  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function emptyProduct(): AdminProduct {
  return {
    id: adminId("prd"),
    name: "",
    brand: "",
    group: categoryGroups[0]?.slug ?? "mobile",
    sub: categoryGroups[0]?.subcategories[0]?.slug ?? "iphone",
    jan: "",
    releasedAt: new Date().toISOString().slice(0, 10),
    status: "draft",
    featured: false,
    prices: { sealed: 0, used: 0, damaged: 0 },
    variants: [],
  };
}

export function emptyCategory(): AdminCategory {
  return {
    id: adminId("cat"),
    slug: "",
    name: "",
    parent: null,
    note: "",
    status: "draft",
  };
}

export function emptyBanner(): AdminBanner {
  return {
    id: adminId("ban"),
    title: "",
    subtitle: "",
    ctaLabel: "Learn more",
    ctaHref: "/",
    placement: "home-hero",
    tint: "oklch(0.86 0.06 240)",
    order: 1,
    status: "draft",
  };
}
