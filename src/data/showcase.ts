// Showcase builds: one-page sites for made-up trade businesses, built to
// show what an OJ Solutions site looks like for other trades. Every page
// says it is a showcase build and that the business is not real, is
// noindex, stays out of the sitemap, and its quote form sends nothing.
// Phone numbers are fictional 555-01xx numbers and never become tel: links.

export type Showcase = {
  slug: string;
  trade: string;
  name: string;
  phone: string;
  theme: {
    bg: string;
    ink: string;
    soft: string;
    accent: string;
    onAccent: string;
    panel: string;
    font: "archivo" | "archivo-wide" | "archivo-narrow" | "fraunces";
    layout: "split" | "center" | "stack";
  };
  /** The second half is set in the accent colour. */
  headline: [string, string];
  sub: string;
  facts: [string, string, string];
  services: { name: string; from: string; note: string }[];
  steps: [string, string][];
  /** Its own full page (Brightside.astro): photo scenes that wash clean in place as you scroll. */
  wash?: true;
};

export const SHOWCASE: Showcase[] = [
  {
    slug: "pressure-washing",
    trade: "Pressure washing",
    name: "Brightside Wash Co.",
    phone: "(262) 555-0141",
    theme: { bg: "#06101E", ink: "#EEF3FA", soft: "#A3B1C4", accent: "#2563EB", onAccent: "#FFFFFF", panel: "#0D1A2E", font: "archivo-wide", layout: "split" },
    headline: ["Your house,", "like the day you bought it."],
    wash: true,
    sub: "Soft washing for siding, roofs and decks, and pressure washing for concrete. Booked in two minutes, done in one visit.",
    facts: ["Free quotes, same day", "Soft wash, safe for siding", "Fully insured crew"],
    services: [
      { name: "House wash", from: "from $249", note: "Vinyl, brick and stucco, low pressure" },
      { name: "Roof soft wash", from: "from $399", note: "Black streaks off, no pressure on the shingles" },
      { name: "Driveway and walks", from: "from $149", note: "Hot-water surface cleaner, no stripes" },
      { name: "Deck and fence", from: "from $199", note: "Brightened and ready to stain" },
      { name: "Gutter brightening", from: "from $99", note: "The black streaks on the outside, gone" },
    ],
    steps: [
      ["Tell us the job", "Two minutes online, or one call, day or night."],
      ["Get a price", "A fixed quote, usually the same day."],
      ["We wash it", "One visit, with before and after photos sent to you."],
    ],
  },
  {
    slug: "hvac",
    trade: "HVAC",
    name: "North Draft Heating & Air",
    phone: "(262) 555-0142",
    theme: { bg: "#0D1726", ink: "#EEF3F8", soft: "#AEBBCC", accent: "#FF7A45", onAccent: "#0D1726", panel: "#15243A", font: "archivo", layout: "center" },
    headline: ["No heat at 2 AM?", "Someone picks up."],
    sub: "Furnace and AC repair, tune-ups and new systems. Upfront prices before we start, and a real answer on the first call.",
    facts: ["Answered 24/7", "Upfront flat-rate prices", "Licensed technicians"],
    services: [
      { name: "Furnace repair", from: "from $89", note: "Diagnostic credited to the repair" },
      { name: "AC repair", from: "from $89", note: "Same-day visits in summer" },
      { name: "Tune-up", from: "from $129", note: "Heating or cooling, 21-point check" },
      { name: "New system", from: "Free estimate", note: "Options at three price points" },
    ],
    steps: [
      ["Call or book online", "Any hour. Urgent calls go straight to the tech on call."],
      ["Upfront price", "You approve the price before any work starts."],
      ["Fixed right", "Parts on the truck, most repairs done in one visit."],
    ],
  },
  {
    slug: "roofing",
    trade: "Roofing",
    name: "Steep Pitch Roofing Co.",
    phone: "(262) 555-0143",
    theme: { bg: "#17130F", ink: "#F7F2EA", soft: "#BDB2A1", accent: "#E3A72F", onAccent: "#17130F", panel: "#221C16", font: "archivo-narrow", layout: "stack" },
    headline: ["Roofs that outlast", "the mortgage."],
    sub: "Full replacements, storm repairs and inspections. We handle the insurance paperwork and pick up every nail.",
    facts: ["Free roof inspections", "Insurance claim help", "Workmanship warranty"],
    services: [
      { name: "Roof replacement", from: "Free estimate", note: "Asphalt and metal" },
      { name: "Storm repair", from: "from $350", note: "Tarped the same day when it's urgent" },
      { name: "Inspection", from: "Free", note: "Photos of every slope" },
      { name: "Gutters", from: "from $9/ft", note: "Seamless, in five colours" },
    ],
    steps: [
      ["Free inspection", "We go up, photograph every slope and show you."],
      ["Clear quote", "Line by line, with the insurance claim if there is one."],
      ["One-day install", "Most homes done in a day, the yard swept with a magnet."],
    ],
  },
  {
    slug: "plumbing",
    trade: "Plumbing",
    name: "Copperline Plumbing",
    phone: "(262) 555-0144",
    theme: { bg: "#FBFAF7", ink: "#0F2E2C", soft: "#4A605D", accent: "#A9551F", onAccent: "#FFFFFF", panel: "#FFFFFF", font: "fraunces", layout: "split" },
    headline: ["Leaks fixed.", "Floors stay dry."],
    sub: "Drains, water heaters, leaks and remodels. A plumber at your door inside an arrival window you can plan around.",
    facts: ["Two-hour arrival windows", "Water heaters in stock", "Clean-floor promise"],
    services: [
      { name: "Drain clearing", from: "from $149", note: "Kitchen, bath and main lines" },
      { name: "Water heater install", from: "from $1,450", note: "Tank and tankless" },
      { name: "Leak repair", from: "from $129", note: "Found, fixed and tested" },
      { name: "Fixture install", from: "from $99", note: "Faucets, toilets and disposals" },
    ],
    steps: [
      ["Book a window", "Pick a two-hour slot that suits you."],
      ["Price at the door", "A flat price before we touch a wrench."],
      ["Fixed and tested", "We run it, check it and clean up."],
    ],
  },
  {
    slug: "landscaping",
    trade: "Landscaping",
    name: "Hollow Oak Landscapes",
    phone: "(262) 555-0145",
    theme: { bg: "#F2EDE3", ink: "#1C2A1E", soft: "#4F5C49", accent: "#4F6E2B", onAccent: "#FFFFFF", panel: "#FBF8F2", font: "fraunces", layout: "center" },
    headline: ["A yard you'll", "want to stay in."],
    sub: "Design, planting, patios and weekly care. One crew from the first sketch to the last mow of the season.",
    facts: ["Design included", "Weekly care plans", "Local plants, planted right"],
    services: [
      { name: "Landscape design", from: "Free consult", note: "A plan drawn for your yard" },
      { name: "Patios and walls", from: "from $18/sq ft", note: "Pavers and natural stone" },
      { name: "Weekly lawn care", from: "from $45", note: "Mow, edge and blow" },
      { name: "Spring cleanup", from: "from $225", note: "Beds, mulch and the first cut" },
    ],
    steps: [
      ["Walk the yard", "We visit, listen and measure."],
      ["See the plan", "A drawing and a fixed price."],
      ["Watch it grow", "Built, planted and looked after."],
    ],
  },
  {
    slug: "electrical",
    trade: "Electrical",
    name: "Kilowatt Electric",
    phone: "(262) 555-0146",
    theme: { bg: "#FFD526", ink: "#121212", soft: "#38362A", accent: "#121212", onAccent: "#FFD526", panel: "#FFE15E", font: "archivo-wide", layout: "stack" },
    headline: ["Power on.", "Problem off."],
    sub: "Panels, EV chargers, lighting and repairs, by licensed electricians who show up on time and patch the walls.",
    facts: ["Licensed and insured", "EV charger installs", "Same-week appointments"],
    services: [
      { name: "Panel upgrade", from: "from $1,800", note: "100 to 200 amp" },
      { name: "EV charger install", from: "from $650", note: "Level 2, permit included" },
      { name: "Lighting", from: "from $149", note: "Recessed, outdoor and fixtures" },
      { name: "Troubleshooting", from: "from $95", note: "Breakers, outlets and flicker" },
    ],
    steps: [
      ["Describe the job", "Photos help. Call or book any time."],
      ["Firm quote", "Permits and parts in the price."],
      ["Inspected work", "Done to code and signed off."],
    ],
  },
];
