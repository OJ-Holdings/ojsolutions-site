// Builds /pricing.md: every price and term on the site as plain Markdown,
// for AI assistants and anyone who wants the numbers without the page.
// Reads src/data/pricing.ts, so it never drifts from the pages.
import type { APIRoute } from "astro";
import { ADDONS, PACKAGES, PRICE_LINES, TERMS } from "../data/pricing";
import { PHONE } from "../config";

export const GET: APIRoute = () => {
  const lines = [
    "# OJ Solutions pricing",
    "",
    "All prices in US dollars. Prices are on the site at /packages and on each service page.",
    "",
    "## Services",
    "",
    `- AI receptionist: ${PRICE_LINES.receptionist}`,
    `- Websites: ${PRICE_LINES.website}`,
    `- Video ads: ${PRICE_LINES.video}`,
    "",
    "## Packages",
    "",
    ...PACKAGES.flatMap((p) => [`### ${p.name}`, "", `${p.price}${p.unit.startsWith("/") ? "" : " "}${p.unit}. ${p.priceNote}. ${p.term}.`, "", ...p.items.map((i) => `- ${i}`), ""]),
    "## Add-ons",
    "",
    ...ADDONS.map((a) => `- ${a.name}: ${a.price}. ${a.what}`),
    "",
    "## Terms",
    "",
    ...TERMS.map((t) => `- ${t}`),
    "",
    PHONE.trim() ? `Questions: call ${PHONE} or request a 15-minute call at /book.` : "Questions: request a 15-minute call at /book.",
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
