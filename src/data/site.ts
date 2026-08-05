export type Store = {
  id: string;
  name: string;
  area: string;
  phone: string;
  address: string;
  access: string;
  hours: string;
  closed: string;
  services: string[];
  intro: string;
};

export const stores: Store[] = [
  {
    id: "akabane",
    name: "Akabane Store",
    area: "Kita, Tokyo",
    phone: "03-6869-0062",
    address: "2-1-14 Akabane, Kita-ku, Tokyo 115-0045",
    access: "3 minutes on foot from JR Akabane Station east exit",
    hours: "10:20 - 19:20 (Mon-Fri, public holidays) / 10:20 - 19:00 (Sat)",
    closed: "Sundays",
    services: ["Walk-in quotes", "Cash on the spot", "Bulk intake", "Corporate desk"],
    intro:
      "Our largest counter for phones and consoles, with four assessment desks and same-day cash payment.",
  },
  {
    id: "shin-okubo",
    name: "Shin-Okubo Store",
    area: "Shinjuku, Tokyo",
    phone: "03-6869-0313",
    address: "1-12-7 Hyakunincho, Shinjuku-ku, Tokyo 169-0073",
    access: "1 minute on foot from JR Shin-Okubo Station",
    hours: "10:20 - 19:20 (Mon-Fri, public holidays) / 10:20 - 19:00 (Sat)",
    closed: "Sundays",
    services: ["Walk-in quotes", "Multilingual staff", "Cash on the spot"],
    intro:
      "English, Korean and Chinese speaking staff on site. Popular for carrier handsets and tablets.",
  },
  {
    id: "ikebukuro",
    name: "Ikebukuro Store",
    area: "Toshima, Tokyo",
    phone: "03-6869-0330",
    address: "1-22-5 Higashi-Ikebukuro, Toshima-ku, Tokyo 170-0013",
    access: "5 minutes on foot from JR Ikebukuro Station east exit",
    hours: "10:20 - 19:20 (Mon-Fri, public holidays) / 10:20 - 19:00 (Sat)",
    closed: "Sundays",
    services: ["Walk-in quotes", "Camera specialists", "Cash on the spot"],
    intro:
      "Camera and lens specialists with dedicated optical inspection benches.",
  },
  {
    id: "akihabara",
    name: "Akihabara Store",
    area: "Chiyoda, Tokyo",
    phone: "03-6869-2123",
    address: "4-3-2 Sotokanda, Chiyoda-ku, Tokyo 101-0021",
    access: "4 minutes on foot from JR Akihabara Station Electric Town exit",
    hours: "10:20 - 19:20 (Mon-Fri, public holidays) / 10:20 - 19:00 (Sat)",
    closed: "Sundays",
    services: ["Walk-in quotes", "Console specialists", "Bulk intake"],
    intro:
      "Gaming hardware hub. Sealed console stock and retro hardware are always welcome.",
  },
  {
    id: "mail-center",
    name: "Mail-In Assessment Centre",
    area: "Warabi, Saitama",
    phone: "048-446-9056",
    address: "3-8-1 Chuo, Warabi-shi, Saitama 335-0004",
    access: "Parcel intake only. No walk-in counter.",
    hours: "10:20 - 18:30 (Mon-Fri, public holidays)",
    closed: "Saturdays, Sundays",
    services: ["Mail-in intake", "Free shipping kit", "Corporate volume"],
    intro:
      "Every mail-in parcel is opened on camera, assessed within one business day and paid by bank transfer.",
  },
];

export type NewsItem = {
  id: string;
  date: string;
  title: string;
  tag: string;
  summary: string;
  body: string[];
};

export const news: NewsItem[] = [
  {
    id: "summer-holiday-2026",
    date: "2026/08/03",
    title: "Summer holiday closure: 8 - 12 August 2026",
    tag: "Notice",
    summary:
      "All counters and the mail-in centre are closed from 8 to 12 August. Parcels arriving during the break are assessed from 13 August.",
    body: [
      "All four stores and the mail-in assessment centre will be closed from Saturday 8 August to Wednesday 12 August 2026.",
      "Parcels that arrive during the closure are stored securely and assessed in arrival order from Thursday 13 August. Quotes submitted through the website remain valid for seven days after the break.",
      "If your quote expires during the closure we will honour the original price, so there is no need to resubmit your reservation.",
    ],
  },
  {
    id: "ekyc-launch",
    date: "2026/07/28",
    title: "eKYC identity verification is now live",
    tag: "Service",
    summary:
      "Verify your ID from your phone in about two minutes instead of posting a copy of your documents.",
    body: [
      "Mail-in customers can now complete identity verification online using eKYC. Photograph your driving licence, My Number card or passport, take a short selfie video, and the check completes in about two minutes.",
      "This replaces the paper copy that used to travel with your parcel, which shortens the average payout time by roughly one business day.",
      "Walk-in customers should still bring physical identification to the counter.",
    ],
  },
  {
    id: "freight-campaign",
    date: "2026/07/27",
    title: "Freight-collect campaign with Yamato and Sagawa",
    tag: "Campaign",
    summary:
      "We cover the shipping cost when your parcel meets all five campaign conditions.",
    body: [
      "Send your parcel freight-collect with Yamato Transport or Sagawa Express and we cover the delivery fee when the parcel contains five or more items or three or more phones.",
      "The assessed value of the box must be at least ¥100,000 and the parcel must not exceed size 160 or 30kg.",
      "Okinawa and remote island addresses are outside the campaign area.",
    ],
  },
  {
    id: "switch2-prices-up",
    date: "2026/07/14",
    title: "Switch 2 buyback prices raised by up to ¥6,000",
    tag: "Prices",
    summary:
      "Strong overseas demand has pushed console prices up across sealed and used grades.",
    body: [
      "Nintendo Switch 2 buyback prices are up by as much as ¥6,000 across all grades, effective immediately.",
      "Sealed units in original shrink wrap attract the highest rate. Bundles including a second pair of Joy-Con 2 controllers receive an additional ¥2,000.",
      "Prices are reviewed weekly and reflected on the site the same day.",
    ],
  },
  {
    id: "corporate-desk",
    date: "2026/06/30",
    title: "Dedicated corporate desk for volume intake",
    tag: "Business",
    summary:
      "Businesses clearing 20 units or more now get a named account contact and on-site collection.",
    body: [
      "Companies retiring fleet handsets, laptops or unused stock can now book on-site collection anywhere in Japan.",
      "You receive a named contact, a written quote before collection, invoice-compliant paperwork and bank transfer within two business days of assessment.",
      "Contact the corporate desk through the enquiry form to arrange a first assessment.",
    ],
  },
  {
    id: "whisky-expansion",
    date: "2026/06/12",
    title: "Whisky intake expanded to Scotch single malts",
    tag: "Prices",
    summary:
      "Beyond Japanese bottles, we now buy aged Scotch single malts at Tokyo rates nationwide.",
    body: [
      "Our lifestyle desk now assesses aged Scotch single malts alongside Japanese whisky.",
      "Bottles must be unopened with intact seals and labels. Original boxes materially increase the price.",
      "Alcohol cannot be sent freight-collect, so whisky parcels fall outside the shipping campaign.",
    ],
  },
];

export type Faq = { question: string; answer: string };

export const faqGroups: { topic: string; items: Faq[] }[] = [
  {
    topic: "Before you sell",
    items: [
      {
        question: "Is a quote free even if I do not sell?",
        answer:
          "Yes. Assessment is always free, with no obligation and no charge, even for a single item. If you decline the offer at a store you simply take your item home; for mail-in we return the parcel at our own cost.",
      },
      {
        question: "How old can an item be?",
        answer:
          "We buy phones back to the iPhone 11 generation, consoles of any generation, cameras under ten years old and unopened whisky of any age. If you are unsure, send a photo through the enquiry form.",
      },
      {
        question: "Do I need the original box?",
        answer:
          "Not for phones, tablets or laptops, although the box adds value. Watches and whisky are priced significantly higher when the original box and papers are present.",
      },
    ],
  },
  {
    topic: "Identity and paperwork",
    items: [
      {
        question: "What identification do I need?",
        answer:
          "A driving licence, My Number card, passport or residence card. Walk-in customers bring the physical document; mail-in customers complete eKYC online.",
      },
      {
        question: "Can someone under 18 sell?",
        answer:
          "No. Japanese second-hand dealer regulations require sellers to be 18 or over, and we verify age against your identification.",
      },
      {
        question: "Do you issue invoices for businesses?",
        answer:
          "Yes. The corporate desk issues qualified invoice compliant paperwork including our registration number, with itemised serial numbers on request.",
      },
    ],
  },
  {
    topic: "Payment and shipping",
    items: [
      {
        question: "When do I get paid?",
        answer:
          "Store visits are paid in cash immediately after assessment. Mail-in parcels are paid by bank transfer, usually the same business day the parcel is assessed.",
      },
      {
        question: "Who pays for shipping?",
        answer:
          "You can request a free shipping kit with a prepaid label, or send freight-collect under the current campaign when your parcel meets the five conditions.",
      },
      {
        question: "What if I disagree with the mail-in price?",
        answer:
          "You can decline any offer within seven days. We return the entire parcel at our cost with tracking and full insurance.",
      },
    ],
  },
];

export type HelpDoc = {
  slug: string;
  title: string;
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
};

export const helpDocs: HelpDoc[] = [
  {
    slug: "identity-verification",
    title: "Identity verification guide",
    intro:
      "Japanese law requires every second-hand purchase to be tied to a verified seller. Here is exactly what we check and why.",
    sections: [
      {
        heading: "Accepted documents",
        paragraphs: [
          "Driving licence, My Number card, passport with an address page, or residence card. The document must be valid on the day of assessment and the address must be current.",
          "We do not accept health insurance cards, student ID or expired documents on their own.",
        ],
      },
      {
        heading: "How eKYC works",
        paragraphs: [
          "Open the link in your reservation email, photograph the front, back and edge of your document, then record a short selfie video following the on-screen prompts.",
          "The check normally completes in two minutes. You will receive a confirmation email once your identity is approved.",
        ],
      },
      {
        heading: "Data handling",
        paragraphs: [
          "Verification data is retained for the statutory period required of second-hand dealers and is never used for marketing or shared with third parties.",
        ],
      },
    ],
  },
  {
    slug: "shipping-guide",
    title: "Packing and shipping guide",
    intro:
      "How to pack a parcel so it arrives safely and gets assessed at the highest possible grade.",
    sections: [
      {
        heading: "Requesting a shipping kit",
        paragraphs: [
          "Choose the free shipping kit at reservation. The kit contains a box, cushioning, tape, a prepaid label and the intake form, and arrives in one to two business days.",
        ],
      },
      {
        heading: "Packing rules",
        paragraphs: [
          "Wrap each device individually. Screens should face inward with at least 3cm of cushioning on every side. Remove cases and screen protectors so the assessor can inspect the surface directly.",
          "Turn off Find My iPhone and remove all account locks before shipping. Locked devices cannot be assessed and will be returned.",
          "Whisky and alcohol must be double boxed with dividers and cannot be sent freight-collect.",
        ],
      },
      {
        heading: "After it ships",
        paragraphs: [
          "Track your parcel from the reservation page. We open every parcel on camera and store the recording for 30 days.",
        ],
      },
    ],
  },
  {
    slug: "payment-guide",
    title: "Payment and pricing guide",
    intro:
      "How grades are decided, how long prices are held and when the money reaches you.",
    sections: [
      {
        heading: "Grades",
        paragraphs: [
          "Sealed means factory shrink wrap intact. Used, good condition covers working items with light cosmetic wear and battery health above 85 percent. Damaged covers cracked glass, non-functional parts or heavy wear.",
        ],
      },
      {
        heading: "Price validity",
        paragraphs: [
          "A quoted price is held for seven days from reservation, provided the item arrives in the declared grade. Prices are reviewed weekly against domestic and overseas market rates.",
        ],
      },
      {
        heading: "Payment methods",
        paragraphs: [
          "Cash at the counter for store visits, with no upper limit. Bank transfer for mail-in and corporate intake, usually on the assessment day and always within two business days.",
        ],
      },
    ],
  },
];

export function getHelpDoc(slug: string) {
  return helpDocs.find((d) => d.slug === slug);
}

export function getStore(id: string) {
  return stores.find((s) => s.id === id);
}

export function getNews(id: string) {
  return news.find((n) => n.id === id);
}

export const flows = {
  store: {
    slug: "store",
    title: "Store buyback",
    lead: "Walk in with your items and leave with cash the same visit.",
    steps: [
      {
        title: "Visit any store",
        text: "No appointment needed. Bring your items and a valid photo ID. Parking is available at Akabane and Akihabara.",
      },
      {
        title: "Free assessment",
        text: "A specialist inspects each item at the counter. Phones take about five minutes; cameras and watches about fifteen.",
      },
      {
        title: "Review the offer",
        text: "We explain the grade and the price for every item. Decline any item you would rather keep, with no pressure and no fee.",
      },
      {
        title: "Cash on the spot",
        text: "Sign the intake form and receive cash immediately, whatever the amount.",
      },
    ],
    checklist: [
      "Valid photo identification",
      "Charging cable so devices can be powered on",
      "Account locks and Find My disabled",
      "Original boxes and papers if you have them",
    ],
  },
  mail: {
    slug: "mail",
    title: "Mail-in buyback",
    lead: "Tokyo prices anywhere in Japan, with free shipping both ways.",
    steps: [
      {
        title: "Reserve online",
        text: "Add items to your reservation and confirm the quoted prices. Prices are held for seven days.",
      },
      {
        title: "Verify with eKYC",
        text: "Confirm your identity from your phone in about two minutes. No paper documents travel with your parcel.",
      },
      {
        title: "Send your parcel",
        text: "Use the free shipping kit with its prepaid label, or ship freight-collect if your parcel qualifies for the campaign.",
      },
      {
        title: "Get paid by transfer",
        text: "We assess the day your parcel arrives and transfer the total, usually the same business day.",
      },
    ],
    checklist: [
      "Complete eKYC before shipping",
      "Pack devices with 3cm of cushioning",
      "Include the printed intake form",
      "Keep your tracking number",
    ],
  },
  corporate: {
    slug: "corporate",
    title: "Corporate buyback",
    lead: "Fleet retirement, dead stock and asset disposal handled end to end.",
    steps: [
      {
        title: "Send an inventory",
        text: "Share a list or spreadsheet of models and quantities through the enquiry form. Twenty units is our usual minimum.",
      },
      {
        title: "Receive a written quote",
        text: "Your named account contact returns a line-by-line quote, normally within one business day.",
      },
      {
        title: "On-site collection",
        text: "We collect anywhere in Japan at a time you choose, with data-wipe certificates issued on request.",
      },
      {
        title: "Invoice and transfer",
        text: "Invoice-compliant paperwork with serial numbers, and bank transfer within two business days of assessment.",
      },
    ],
    checklist: [
      "Model list with quantities",
      "Asset tags removed or listed",
      "Data wipe requirements confirmed",
      "Company details for the invoice",
    ],
  },
} as const;

export type FlowKey = keyof typeof flows;
