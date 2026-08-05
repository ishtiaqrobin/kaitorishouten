export type Condition = "sealed" | "used" | "damaged";

export type Product = {
  id: string;
  name: string;
  brand: string;
  group: string;
  sub: string;
  capacity?: string;
  carrier?: string;
  releasedAt: string;
  jan: string;
  prices: Record<Condition, number>;
  popular?: boolean;
  specs: { label: string; value: string }[];
};

export type Subcategory = { slug: string; name: string; note: string };

export type CategoryGroup = {
  slug: string;
  name: string;
  tagline: string;
  subcategories: Subcategory[];
};

export const conditionLabels: Record<Condition, string> = {
  sealed: "Sealed / unopened",
  used: "Used, good condition",
  damaged: "Damaged or faulty",
};

export const categoryGroups: CategoryGroup[] = [
  {
    slug: "mobile",
    name: "Phones & Tablets",
    tagline: "iPhone, Android handsets, tablets and smart watches",
    subcategories: [
      { slug: "iphone", name: "iPhone", note: "All models from iPhone 11 onward" },
      { slug: "android", name: "Android Phones", note: "Galaxy, Pixel, Xperia, AQUOS" },
      { slug: "tablets", name: "Tablets", note: "iPad, Galaxy Tab, Fire" },
      { slug: "smart-watches", name: "Smart Watches", note: "Apple Watch, Galaxy Watch" },
    ],
  },
  {
    slug: "electronics",
    name: "Electronics & Gaming",
    tagline: "Consoles, laptops, cameras and audio gear",
    subcategories: [
      { slug: "apple", name: "Apple Computers", note: "MacBook, iMac, Mac mini" },
      { slug: "consoles", name: "Game Consoles", note: "Switch 2, PS5, Xbox" },
      { slug: "cameras", name: "Cameras", note: "Mirrorless, DSLR and lenses" },
      { slug: "audio", name: "Audio", note: "Headphones, earbuds, speakers" },
    ],
  },
  {
    slug: "lifestyle",
    name: "Luxury & Lifestyle",
    tagline: "Whisky, watches and branded goods",
    subcategories: [
      { slug: "whisky", name: "Whisky", note: "Japanese and Scotch bottles" },
      { slug: "watches", name: "Luxury Watches", note: "Seiko, Omega, Rolex" },
      { slug: "appliances", name: "Home Appliances", note: "Unused stock welcome" },
    ],
  },
];

function makeSpecs(rows: [string, string][]) {
  return rows.map(([label, value]) => ({ label, value }));
}

export const products: Product[] = [
  {
    id: "iphone-16-pro-max-256",
    name: "iPhone 16 Pro Max 256GB",
    brand: "Apple",
    group: "mobile",
    sub: "iphone",
    capacity: "256GB",
    carrier: "SIM free",
    releasedAt: "2024-09-20",
    jan: "4549995471021",
    prices: { sealed: 178000, used: 149000, damaged: 62000 },
    popular: true,
    specs: makeSpecs([
      ["Display", "6.9 inch Super Retina XDR"],
      ["Chip", "A18 Pro"],
      ["Colour", "Natural Titanium"],
      ["Network lock", "Unlocked"],
    ]),
  },
  {
    id: "iphone-16-128",
    name: "iPhone 16 128GB",
    brand: "Apple",
    group: "mobile",
    sub: "iphone",
    capacity: "128GB",
    carrier: "SIM free",
    releasedAt: "2024-09-20",
    jan: "4549995470017",
    prices: { sealed: 112000, used: 94000, damaged: 38000 },
    popular: true,
    specs: makeSpecs([
      ["Display", "6.1 inch Super Retina XDR"],
      ["Chip", "A18"],
      ["Colour", "Ultramarine"],
      ["Network lock", "Unlocked"],
    ]),
  },
  {
    id: "iphone-15-pro-128",
    name: "iPhone 15 Pro 128GB",
    brand: "Apple",
    group: "mobile",
    sub: "iphone",
    capacity: "128GB",
    carrier: "SIM free",
    releasedAt: "2023-09-22",
    jan: "4549995402131",
    prices: { sealed: 121000, used: 98000, damaged: 41000 },
    specs: makeSpecs([
      ["Display", "6.1 inch Super Retina XDR"],
      ["Chip", "A17 Pro"],
      ["Colour", "Blue Titanium"],
      ["Network lock", "Unlocked"],
    ]),
  },
  {
    id: "iphone-14-256",
    name: "iPhone 14 256GB",
    brand: "Apple",
    group: "mobile",
    sub: "iphone",
    capacity: "256GB",
    carrier: "Docomo",
    releasedAt: "2022-09-16",
    jan: "4549995337235",
    prices: { sealed: 78000, used: 61000, damaged: 24000 },
    specs: makeSpecs([
      ["Display", "6.1 inch Super Retina XDR"],
      ["Chip", "A15 Bionic"],
      ["Colour", "Midnight"],
      ["Network lock", "Carrier unlocked"],
    ]),
  },
  {
    id: "galaxy-s25-ultra-512",
    name: "Galaxy S25 Ultra 512GB",
    brand: "Samsung",
    group: "mobile",
    sub: "android",
    capacity: "512GB",
    carrier: "SIM free",
    releasedAt: "2025-02-07",
    jan: "8806095887401",
    prices: { sealed: 156000, used: 128000, damaged: 51000 },
    popular: true,
    specs: makeSpecs([
      ["Display", "6.9 inch Dynamic AMOLED 2X"],
      ["Chip", "Snapdragon 8 Elite"],
      ["Colour", "Titanium Silverblue"],
      ["S Pen", "Included"],
    ]),
  },
  {
    id: "pixel-9-pro-256",
    name: "Pixel 9 Pro 256GB",
    brand: "Google",
    group: "mobile",
    sub: "android",
    capacity: "256GB",
    carrier: "SIM free",
    releasedAt: "2024-09-04",
    jan: "0840244703714",
    prices: { sealed: 104000, used: 83000, damaged: 33000 },
    specs: makeSpecs([
      ["Display", "6.3 inch Super Actua"],
      ["Chip", "Tensor G4"],
      ["Colour", "Hazel"],
      ["Network lock", "Unlocked"],
    ]),
  },
  {
    id: "xperia-1-vi-256",
    name: "Xperia 1 VI 256GB",
    brand: "Sony",
    group: "mobile",
    sub: "android",
    capacity: "256GB",
    carrier: "au",
    releasedAt: "2024-06-14",
    jan: "4548736154834",
    prices: { sealed: 98000, used: 76000, damaged: 29000 },
    specs: makeSpecs([
      ["Display", "6.5 inch LTPO OLED"],
      ["Chip", "Snapdragon 8 Gen 3"],
      ["Colour", "Khaki Green"],
      ["Network lock", "Carrier unlocked"],
    ]),
  },
  {
    id: "ipad-pro-13-m4",
    name: 'iPad Pro 13" M4 512GB Wi-Fi',
    brand: "Apple",
    group: "mobile",
    sub: "tablets",
    capacity: "512GB",
    releasedAt: "2024-05-15",
    jan: "4549995452013",
    prices: { sealed: 172000, used: 141000, damaged: 55000 },
    popular: true,
    specs: makeSpecs([
      ["Display", "13 inch Ultra Retina XDR"],
      ["Chip", "Apple M4"],
      ["Colour", "Space Black"],
      ["Connectivity", "Wi-Fi"],
    ]),
  },
  {
    id: "galaxy-tab-s10",
    name: "Galaxy Tab S10 Ultra 256GB",
    brand: "Samsung",
    group: "mobile",
    sub: "tablets",
    capacity: "256GB",
    releasedAt: "2024-10-03",
    jan: "8806095651231",
    prices: { sealed: 118000, used: 92000, damaged: 34000 },
    specs: makeSpecs([
      ["Display", "14.6 inch AMOLED"],
      ["Chip", "Dimensity 9300+"],
      ["Colour", "Moonstone Grey"],
      ["Connectivity", "Wi-Fi"],
    ]),
  },
  {
    id: "apple-watch-ultra-2",
    name: "Apple Watch Ultra 2 49mm",
    brand: "Apple",
    group: "mobile",
    sub: "smart-watches",
    releasedAt: "2023-09-22",
    jan: "4549995400236",
    prices: { sealed: 92000, used: 71000, damaged: 26000 },
    specs: makeSpecs([
      ["Case", "49mm titanium"],
      ["Band", "Ocean Band"],
      ["Water resistance", "100m"],
      ["Cellular", "Yes"],
    ]),
  },
  {
    id: "macbook-pro-14-m4",
    name: 'MacBook Pro 14" M4 Pro 1TB',
    brand: "Apple",
    group: "electronics",
    sub: "apple",
    capacity: "1TB",
    releasedAt: "2024-11-08",
    jan: "4549995490015",
    prices: { sealed: 268000, used: 219000, damaged: 88000 },
    popular: true,
    specs: makeSpecs([
      ["Chip", "M4 Pro 12-core"],
      ["Memory", "24GB unified"],
      ["Display", "14.2 inch Liquid Retina XDR"],
      ["Colour", "Space Black"],
    ]),
  },
  {
    id: "mac-mini-m4",
    name: "Mac mini M4 512GB",
    brand: "Apple",
    group: "electronics",
    sub: "apple",
    capacity: "512GB",
    releasedAt: "2024-11-08",
    jan: "4549995489019",
    prices: { sealed: 118000, used: 96000, damaged: 37000 },
    specs: makeSpecs([
      ["Chip", "M4 10-core"],
      ["Memory", "16GB unified"],
      ["Ports", "Thunderbolt 4 x3"],
      ["Colour", "Silver"],
    ]),
  },
  {
    id: "switch-2",
    name: "Nintendo Switch 2 Console",
    brand: "Nintendo",
    group: "electronics",
    sub: "consoles",
    releasedAt: "2025-06-05",
    jan: "4902370554120",
    prices: { sealed: 62000, used: 48000, damaged: 18000 },
    popular: true,
    specs: makeSpecs([
      ["Storage", "256GB internal"],
      ["Display", "7.9 inch LCD HDR"],
      ["Bundle", "Console + Joy-Con 2"],
      ["Region", "Japan"],
    ]),
  },
  {
    id: "ps5-pro",
    name: "PlayStation 5 Pro 2TB",
    brand: "Sony",
    group: "electronics",
    sub: "consoles",
    releasedAt: "2024-11-07",
    jan: "4948872416108",
    prices: { sealed: 96000, used: 78000, damaged: 30000 },
    popular: true,
    specs: makeSpecs([
      ["Storage", "2TB SSD"],
      ["Output", "8K ready, 4K 120Hz"],
      ["Disc drive", "Not included"],
      ["Controller", "DualSense x1"],
    ]),
  },
  {
    id: "xbox-series-x",
    name: "Xbox Series X 1TB",
    brand: "Microsoft",
    group: "electronics",
    sub: "consoles",
    releasedAt: "2020-11-10",
    jan: "0889842640731",
    prices: { sealed: 54000, used: 41000, damaged: 15000 },
    specs: makeSpecs([
      ["Storage", "1TB SSD"],
      ["Output", "4K 120Hz"],
      ["Disc drive", "Included"],
      ["Controller", "Wireless x1"],
    ]),
  },
  {
    id: "canon-r6-ii",
    name: "Canon EOS R6 Mark II Body",
    brand: "Canon",
    group: "electronics",
    sub: "cameras",
    releasedAt: "2022-12-15",
    jan: "4549292197471",
    prices: { sealed: 248000, used: 196000, damaged: 74000 },
    specs: makeSpecs([
      ["Sensor", "24.2MP full frame"],
      ["Video", "6K oversampled 4K"],
      ["Mount", "Canon RF"],
      ["Shutter count", "Under 10,000"],
    ]),
  },
  {
    id: "sony-a7cii",
    name: "Sony α7C II Body",
    brand: "Sony",
    group: "electronics",
    sub: "cameras",
    releasedAt: "2023-10-13",
    jan: "4548736146310",
    prices: { sealed: 231000, used: 182000, damaged: 69000 },
    specs: makeSpecs([
      ["Sensor", "33MP full frame"],
      ["Stabilisation", "5-axis IBIS"],
      ["Mount", "Sony E"],
      ["Colour", "Silver"],
    ]),
  },
  {
    id: "airpods-pro-3",
    name: "AirPods Pro 3",
    brand: "Apple",
    group: "electronics",
    sub: "audio",
    releasedAt: "2025-09-19",
    jan: "4549995512014",
    prices: { sealed: 32000, used: 22000, damaged: 6000 },
    specs: makeSpecs([
      ["Noise cancelling", "Adaptive ANC"],
      ["Case", "USB-C MagSafe"],
      ["Battery", "Up to 8h"],
      ["Colour", "White"],
    ]),
  },
  {
    id: "sony-wh1000xm6",
    name: "Sony WH-1000XM6",
    brand: "Sony",
    group: "electronics",
    sub: "audio",
    releasedAt: "2025-05-30",
    jan: "4548736158238",
    prices: { sealed: 46000, used: 33000, damaged: 9000 },
    specs: makeSpecs([
      ["Type", "Over ear wireless"],
      ["Battery", "Up to 30h"],
      ["Codec", "LDAC"],
      ["Colour", "Midnight Blue"],
    ]),
  },
  {
    id: "hibiki-17",
    name: "Hibiki 17 Year Old 700ml",
    brand: "Suntory",
    group: "lifestyle",
    sub: "whisky",
    releasedAt: "2018-01-01",
    jan: "4901777252516",
    prices: { sealed: 168000, used: 132000, damaged: 40000 },
    popular: true,
    specs: makeSpecs([
      ["Volume", "700ml"],
      ["ABV", "43%"],
      ["Box", "Original box required"],
      ["Condition", "Unopened only"],
    ]),
  },
  {
    id: "yamazaki-12",
    name: "Yamazaki 12 Year Old 700ml",
    brand: "Suntory",
    group: "lifestyle",
    sub: "whisky",
    releasedAt: "2016-01-01",
    jan: "4901777208773",
    prices: { sealed: 74000, used: 58000, damaged: 17000 },
    specs: makeSpecs([
      ["Volume", "700ml"],
      ["ABV", "43%"],
      ["Box", "Preferred"],
      ["Condition", "Unopened only"],
    ]),
  },
  {
    id: "omega-speedmaster",
    name: "Omega Speedmaster Professional",
    brand: "Omega",
    group: "lifestyle",
    sub: "watches",
    releasedAt: "2021-04-01",
    jan: "7612827186293",
    prices: { sealed: 812000, used: 648000, damaged: 240000 },
    specs: makeSpecs([
      ["Case", "42mm stainless steel"],
      ["Movement", "Calibre 3861"],
      ["Papers", "Card and box required"],
      ["Bracelet", "Steel"],
    ]),
  },
  {
    id: "grand-seiko-sbgw",
    name: "Grand Seiko SBGW231",
    brand: "Seiko",
    group: "lifestyle",
    sub: "watches",
    releasedAt: "2019-03-01",
    jan: "4954628442314",
    prices: { sealed: 342000, used: 268000, damaged: 96000 },
    specs: makeSpecs([
      ["Case", "37.3mm stainless steel"],
      ["Movement", "Calibre 9S64"],
      ["Strap", "Crocodile leather"],
      ["Papers", "Box and warranty"],
    ]),
  },
  {
    id: "dyson-v16",
    name: "Dyson V16 Detect Absolute",
    brand: "Dyson",
    group: "lifestyle",
    sub: "appliances",
    releasedAt: "2025-04-10",
    jan: "5025155106679",
    prices: { sealed: 68000, used: 42000, damaged: 11000 },
    specs: makeSpecs([
      ["Type", "Cordless vacuum"],
      ["Runtime", "Up to 70 min"],
      ["Accessories", "Full toolkit"],
      ["Condition", "Unused stock preferred"],
    ]),
  },
  {
    id: "balmuda-toaster",
    name: "BALMUDA The Toaster Pro",
    brand: "BALMUDA",
    group: "lifestyle",
    sub: "appliances",
    releasedAt: "2023-09-01",
    jan: "4560330111990",
    prices: { sealed: 21000, used: 12000, damaged: 3000 },
    specs: makeSpecs([
      ["Type", "Steam toaster"],
      ["Power", "1300W"],
      ["Colour", "Black"],
      ["Condition", "Unused stock preferred"],
    ]),
  },
];

export const popularCategories = [
  { label: "iPhone", group: "mobile", sub: "iphone", tint: "oklch(0.86 0.06 240)" },
  { label: "Android", group: "mobile", sub: "android", tint: "oklch(0.42 0.09 260)" },
  { label: "Apple Mac", group: "electronics", sub: "apple", tint: "oklch(0.84 0.07 220)" },
  { label: "Switch 2", group: "electronics", sub: "consoles", tint: "oklch(0.82 0.16 80)" },
  { label: "Tablets", group: "mobile", sub: "tablets", tint: "oklch(0.68 0.2 40)" },
  { label: "Cameras", group: "electronics", sub: "cameras", tint: "oklch(0.6 0.21 5)" },
  { label: "Whisky", group: "lifestyle", sub: "whisky", tint: "oklch(0.84 0.17 110)" },
] as const;

export function getGroup(slug: string) {
  return categoryGroups.find((g) => g.slug === slug);
}

export function getSub(groupSlug: string, subSlug: string) {
  return getGroup(groupSlug)?.subcategories.find((s) => s.slug === subSlug);
}

export function productsIn(groupSlug: string, subSlug?: string) {
  return products.filter(
    (p) => p.group === groupSlug && (subSlug ? p.sub === subSlug : true),
  );
}

export function getProduct(id: string) {
  return products.find((p) => p.id === id);
}

export function searchProducts(term: string) {
  const q = term.trim().toLowerCase();
  if (!q) return [];
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.jan.includes(q),
  );
}

export function formatYen(value: number) {
  return `¥${value.toLocaleString("en-US")}`;
}
