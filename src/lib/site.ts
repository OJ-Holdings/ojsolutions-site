// Shared helpers that turn src/config.ts into links and labels.
// Business info belongs in src/config.ts, not here.
import { GHL_CALENDAR_EMBED } from "../config";

export type ServiceKey = "receptionist" | "website" | "commercial";

/** Smaller services with their own pages. They sit under the three main ones. */
export type MoreServiceKey = "hiring" | "google-profile" | "quote-calculator" | "website-chat" | "reviews" | "brand-kit" | "email-campaigns";

/** Anything a Book a call button can be tagged with. */
export type BookingKey = ServiceKey | MoreServiceKey;

/** The smaller services. Header, footer and /services read from this; page content is in src/data/more-services.ts. */
export const MORE_SERVICES: { key: MoreServiceKey; name: string; href: string; line: string }[] = [
  { key: "hiring", name: "Tech hiring", href: "/hiring", line: "Job ads from your crew's clips and a 24/7 job line." },
  { key: "google-profile", name: "Google profile", href: "/google-business-profile", line: "A complete, active profile people trust." },
  { key: "reviews", name: "Reviews", href: "/reviews", line: "Ask every customer, the easy way." },
  { key: "quote-calculator", name: "Quote calculator", href: "/quote-calculator", line: "A price range on your site, then a booking." },
  { key: "website-chat", name: "Website chat", href: "/website-chat", line: "Answers visitors' questions at any hour." },
  { key: "email-campaigns", name: "Email campaigns", href: "/email-campaigns", line: "Bring past customers and open estimates back." },
  { key: "brand-kit", name: "Brand and print kit", href: "/brand-kit", line: "Logo, yard signs, door hangers, truck magnets." },
];

/** The three services. Header, footer, and home page cards read from this. */
export const SERVICES: {
  key: ServiceKey;
  name: string;
  href: string;
  problem: string;
}[] = [
  {
    key: "receptionist",
    name: "AI Receptionist",
    href: "/ai-receptionist",
    problem: "Every call you miss is a customer who calls the next business on the list.",
  },
  {
    key: "website",
    name: "Websites",
    href: "/websites",
    problem: "A slow, dated site sends visitors back to search for someone else.",
  },
  {
    key: "commercial",
    name: "Video Ads",
    href: "/commercials",
    problem: "If you're not posting video, people scroll right past you.",
  },
];

/** True when a config value is actually filled in. */
export function filled(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value) && value > 0;
  if (Array.isArray(value)) return value.length > 0;
  return Boolean(value);
}

/**
 * Placeholders only show on preview and local builds. On the production
 * site (Vercel sets VERCEL_ENV to "production") they're hidden.
 */
export const SHOW_PLACEHOLDERS: boolean = process.env.VERCEL_ENV !== "production";

/**
 * A visible stand-in for an answer we don't have yet. The text always starts
 * with "PLACEHOLDER:" so it's easy to search for. Returns HTML, for FAQ answers.
 * On production it returns "", so an FAQ question with no answer isn't shown.
 */
export function placeholder(what: string): string {
  return SHOW_PLACEHOLDERS ? `<span class="placeholder">PLACEHOLDER: ${what}</span>` : "";
}

/**
 * The GHL calendar embed, cleaned up. Accepts either the bare link or the
 * whole embed code pasted from GHL. Returns null when not set.
 */
export function calendarEmbed(): { src: string; id: string } | null {
  const raw = GHL_CALENDAR_EMBED.trim();
  if (!raw) return null;
  const src = raw.includes("<")
    ? (raw.match(/src\s*=\s*["']([^"']+)["']/i)?.[1] ?? "").trim()
    : raw;
  if (!/^https:\/\//i.test(src)) return null;
  const pastedId = raw.includes("<")
    ? raw.match(/<iframe[^>]*\sid\s*=\s*["']([^"']+)["']/i)?.[1]
    : undefined;
  const lastSegment = src.split("?")[0].split("/").filter(Boolean).pop() ?? "calendar";
  return { src, id: pastedId ?? `${lastSegment}_booking` };
}

/**
 * Where every "Book a call" button goes: always /book.
 * Service pages pass their service so the booking is tagged,
 * e.g. /book?service=website. /book shows the GHL calendar when
 * GHL_CALENDAR_EMBED is set, and the email address under it.
 */
export function bookingHref(service?: BookingKey): string {
  return service ? `/book?service=${service}` : "/book";
}

/**
 * Turns a pasted link into a full web address, adding "https://" if it was
 * left off (e.g. "calendly.com/oj"). Returns null if it isn't a real link.
 */
export function webAddress(value: string): URL | null {
  const v = value.trim();
  if (!v) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return url.hostname.includes(".") ? url : null;
  } catch {
    return null;
  }
}

/** Pulls the video ID out of a YouTube ID or link. */
export function youtubeId(value: string): string | null {
  const v = value.trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  const match = v.match(
    /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i,
  );
  return match ? match[1] : null;
}
