// Every price on the site. Pages and components read from here, so a price
// change is one edit in this file. All amounts are USD.

/** 1497 -> "$1,497" */
export function money(amount: number): string {
  return "$" + amount.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

export const PRICING = {
  receptionist: {
    name: "AI Receptionist",
    monthly: 297,
    setup: 297,
    /** Short starting price for cards. */
    from: "$297/mo",
    includes: [
      "Answers 24/7 and identifies itself as AI",
      "Captures name, service, address and timeframe",
      "Books estimates on your calendar",
      "Instant owner alerts",
      "Call recordings and transcripts",
      "Sends the calls it can't handle to you",
      "A review link and QR card for happy customers",
      "Call and lead reporting",
      "Keep your existing number",
    ],
  },
  website: {
    name: "Websites",
    build: {
      price: 997,
      pages: 5,
      features: [
        "Up to 5 pages",
        "Custom design",
        "Built for phones first",
        "Click-to-call and booking",
        "Basic Google setup",
        "Launch handled",
        "You own it from day one",
      ],
    },
    care: {
      monthly: 49,
      includes: "Hosting, security and small edits",
    },
    monthlyPlan: {
      monthly: 149,
      down: 0,
      minimumMonths: 12,
      includes: "Hosting, security and edits included",
      ownership: "The site is yours after 12 months.",
      features: [
        "Everything in the build",
        "Hosting, security and monthly edits",
        "12-month minimum, then month to month",
        "The site is yours after 12 months",
      ],
    },
    from: "$997 or $149/mo",
  },
  video: {
    name: "Video Ads",
    single: 197,
    singleFeatures: [
      "One finished ad in every format",
      "Captions and music",
      "Two revision rounds",
    ],
    contentPlan: {
      monthly: 497,
      videos: 8,
      term: "Month to month",
      features: [
        "8 edited short videos a month",
        "Two a week",
        "Captions and music on every one",
        "Month to month",
      ],
    },
    from: "From $197 per ad",
  },
  /** /hiring only. Not an add-on, so it stays off /packages. */
  hiring: {
    name: "Tech hiring",
    setup: 2000,
    monthly: 1500,
    /** The setup fee comes back if no qualified interviews are booked this many days after the ads go live. */
    promiseDays: 14,
  },
} as const;

const { receptionist: r, website: w, video: v } = PRICING;

/** One-line price summaries, reused by FAQs and cards. */
export const PRICE_LINES = {
  receptionist: `${money(r.monthly)}/month plus a one-time ${money(r.setup)} setup.`,
  website: `${money(w.build.price)} one-time for up to ${w.build.pages} pages, with an optional ${money(w.care.monthly)}/month Care plan. Or ${money(w.monthlyPlan.monthly)}/month with ${money(w.monthlyPlan.down)} down and a ${w.monthlyPlan.minimumMonths}-month minimum.`,
  video: `${money(v.single)} for a single ad, or ${money(v.contentPlan.monthly)}/month for ${v.contentPlan.videos} edited short videos, month to month.`,
};

/** The "What does it cost?" answer that covers all three services. */
export const COST_ANSWER_ALL =
  `AI Receptionist: ${PRICE_LINES.receptionist} Websites: ${PRICE_LINES.website} Video ads: ${PRICE_LINES.video}`;

// ---- Packages (/packages). Approved by Oscar on 2026-12-03; every price
// lowered to market rates on 2026-12-08 at his request. ---------------------

export type PackageKey = "found" | "calls" | "growth";

/** Monthly price of the Full Growth System. */
export const GROWTH_MONTHLY = 547;

export const PACKAGES: {
  key: PackageKey;
  name: string;
  for: string;
  price: string;
  unit: string;
  priceNote: string;
  term: string;
  items: string[];
  featured?: boolean;
}[] = [
  {
    key: "found",
    name: "Get Found",
    for: "You have no website, or one that loses people.",
    price: money(w.build.price),
    unit: "one-time",
    priceNote: `Or ${money(w.monthlyPlan.monthly)}/month with ${money(w.monthlyPlan.down)} down`,
    term: `Monthly plan has a ${w.monthlyPlan.minimumMonths}-month minimum, then month to month`,
    items: [
      `Website, up to ${w.build.pages} pages, built for phones first`,
      "Click-to-call and booking built in",
      "Google Business Profile cleanup",
      "A review link you can text to customers",
    ],
  },
  {
    key: "calls",
    name: "Never Miss a Call",
    for: "You lose jobs to voicemail while you work.",
    price: money(r.monthly),
    unit: "/month",
    priceNote: `Plus ${money(r.setup)} one-time setup`,
    term: "Month to month, 30 days' notice",
    items: [
      "AI receptionist on your number, day and night",
      "Books estimates on your calendar",
      "Instant alerts with every caller's details",
      "Sends the calls it can't handle to you",
    ],
    featured: true,
  },
  {
    key: "growth",
    name: "Full Growth System",
    for: "You want the whole front office handled.",
    price: money(GROWTH_MONTHLY),
    unit: "/month",
    priceNote: `Plus ${money(r.setup)} one-time setup`,
    term: "Month to month, 30 days' notice",
    // TODO(Jacob): who owns the website if a Full Growth client cancels in the first 12 months? See PLACEHOLDERS.md.
    items: [
      "Everything in Never Miss a Call",
      "Website, hosted and edited while you're on the plan",
      "Review engine: every customer gets asked",
      "2 video ads a month, cut from your own clips",
    ],
  },
];

export const ADDONS: { name: string; price: string; what: string }[] = [
  { name: "Google profile tune-up", price: `${money(197)} once`, what: "Photos, services, hours, Q&A and a review link." },
  { name: "Google profile care", price: `${money(97)}/mo`, what: "New job photos, posts and review replies every month." },
  { name: "Review engine", price: `${money(49)}/mo`, what: "Emails every finished job the same review request, with a direct way to reach you if something went wrong." },
  { name: "Quote follow-up", price: `${money(49)}/mo`, what: "Emails unbooked estimates on day 2, day 5 and day 14." },
  { name: "Website chat", price: `${money(49)}/mo`, what: "Answers questions on your site from your own FAQ and books visits." },
  { name: "Spanish-language line", price: `+${money(49)}/mo`, what: "Your AI receptionist answers in Spanish or English." },
  { name: "Instant quote calculator", price: `From ${money(297)} once`, what: "Customers get a price range from your own pricing, then book." },
  { name: "Past-customer campaign", price: `From ${money(197)}`, what: "One seasonal email to the customers you already have." },
  { name: "Job-photo content", price: `From ${money(197)}/mo`, what: "Your before and afters turned into posts and Google updates." },
  { name: "Brand and print kit", price: `${money(397)} once`, what: "Logo, yard sign, door hanger, truck magnet and business card designs, print-ready." },
  { name: "Video ads", price: `${money(v.single)} per ad, or ${money(v.contentPlan.monthly)}/mo for ${v.contentPlan.videos}`, what: "Finished ads cut from the clips you send." },
];

export const PACKS: { name: string; trades: string; tier: PackageKey; pitch: string; tradeSlugs: string[] }[] = [
  { name: "Winter Emergency Line", trades: "HVAC and plumbing", tier: "calls", pitch: "No-heat and burst-pipe calls get flagged for your on-call tech. Routine jobs get booked.", tradeSlugs: ["ai-receptionist-for-hvac", "ai-receptionist-for-plumbing"] },
  { name: "January Rush", trades: "Gyms and fitness studios", tier: "calls", pitch: "Trial inquiries get answered and booked into an intro session.", tradeSlugs: [] },
  { name: "Rebook", trades: "Salons and barbers", tier: "calls", pitch: "Calls get answered and booked, and past clients get a rebooking email.", tradeSlugs: [] },
  { name: "Spring Launch Kit", trades: "Exterior cleaning and landscaping", tier: "found", pitch: "A website built over winter, ready when the season starts. Add video ads if you want them.", tradeSlugs: [] },
  { name: "Storm-Day Line", trades: "Roofing and snow removal", tier: "calls", pitch: "When a storm hits, callers' addresses and problems get taken down.", tradeSlugs: ["ai-receptionist-for-roofing", "ai-receptionist-for-snow-removal"] },
];

export const TERMS: string[] = [
  "Month to month with 30 days' notice, except the website monthly plan.",
  `Website monthly plan: ${w.monthlyPlan.minimumMonths}-month minimum, then month to month.`,
  `Seasonal business? Pause up to 3 months a year for ${money(49)}/month. Your number and setup stay ready.`,
];
