// Builds /llms.txt (llmstxt.org): a short map of the site for AI assistants.
// Reads the services, trades and prices from the same data as the pages.
import type { APIRoute } from "astro";
import { SERVICES } from "../lib/site";
import { trades } from "../data/industries";
import { PRICE_LINES } from "../data/pricing";
import { PHONE } from "../config";

export const GET: APIRoute = ({ site }) => {
  const u = (path: string) => new URL(path, site ?? "http://localhost:4321").href;
  const price = { receptionist: PRICE_LINES.receptionist, website: PRICE_LINES.website, commercial: PRICE_LINES.video };
  const lines = [
    "# OJ Solutions",
    "",
    "> AI receptionists that answer and book calls for service businesses, websites, and video ads made from the business's own clips. Prices are public. Run by the founders of OJ Exterior Care, an exterior cleaning company.",
    "",
    `${PHONE.trim() ? `AI phone line: ${PHONE}. ` : ""}The AI receptionist identifies itself as AI on every call.`,
    "",
    "## Services",
    "",
    ...SERVICES.map((s) => `- [${s.name}](${u(s.href)}): ${price[s.key]}`),
    "",
    "## Pricing",
    "",
    `- [Every price and term, as Markdown](${u("/pricing.md")})`,
    `- [Packages](${u("/packages")})`,
    "",
    "## AI receptionist by trade",
    "",
    ...trades.map((t) => `- [${t.name}](${u("/" + t.slug)}): ${t.situation}`),
    "",
    "## Company",
    "",
    `- [About the founders](${u("/about")})`,
    `- [Request a 15-minute call](${u("/book")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
