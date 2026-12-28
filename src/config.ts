/**
 * ============================================================
 *  OJ SOLUTIONS: ALL EDITABLE BUSINESS INFO LIVES IN THIS FILE
 * ============================================================
 *
 * How this file works:
 * - Change the text between the quotes, save, and the site updates.
 * - If a value is empty ("" or [] or null), whatever depends on it is
 *   hidden from the site. Visitors never see a broken link, an empty
 *   player, or placeholder text.
 * - Anything marked TODO(Jacob) is waiting on an answer from you.
 */

/* ---------- Basics ---------- */

export const BUSINESS_NAME: string = "OJ Solutions";

// The registered name of the company, e.g. "OJ Solutions LLC".
// Used in the Privacy Policy and Terms. If empty, BUSINESS_NAME is used.
// TODO(Jacob): add the legal entity name once it's registered.
export const LEGAL_ENTITY: string = "";

// TODO(founders): Approve the existing business email for public display.
export const EMAIL: string = "ojsolutionshq@gmail.com";

// Format it the way you want it shown, e.g. "(555) 123-4567".
// Approved live AI demonstration number. Always label it as the AI where it is shown.
// Set to "" if the line goes down: every "Call our AI" button and line hides, and Request a
// call takes the lead. The old number (262) 401-0826 is dead; never show it.
export const PHONE: string = "(262) 924-0951";

// The tel: link for PHONE, or "" when there is no number.
export const PHONE_TEL: string = PHONE.trim() ? "tel:+1" + PHONE.replace(/\D/g, "").slice(-10) : "";

// Jacob's own cell, for people who want a person. Jacob approved showing it on 2026-12-26: in the
// footer of every page and beside the request form, labeled "Personal cell". Set to "" to hide it.
export const CELL: string = "(262) 515-3083";
export const CELL_TEL: string = CELL.trim() ? "tel:+1" + CELL.replace(/\D/g, "").slice(-10) : "";

// The canonical address used for the sitemap, search results, and share previews.
// TODO(founders): Verify the configured domain against the approved website master brief.
export const SITE_URL: string = "https://ojsolutions.org";

/* ---------- Booking ---------- */

// The GoHighLevel calendar embed link. In GHL, open the calendar's embed
// code and copy the link inside src="...". It looks like:
// "https://api.leadconnectorhq.com/widget/booking/AbC123xyz"
// (Pasting the whole embed code also works.)
// Every "Book a call" button goes to /book. When this is set, /book shows
// the calendar right on our site. Until then /book shows a placeholder.
// TODO(Jacob): paste the GHL calendar embed link.
export const GHL_CALENDAR_EMBED: string = "";

// A plain booking page link (for example a GHL booking link opened in its
// own page). Only used when GHL_CALENDAR_EMBED is empty: /book then shows
// a button to it in place of the calendar.
export const BOOKING_URL: string = "";

// The GoHighLevel chat widget code. Paste the whole <script ...></script>
// tag from GHL here. It gets added to every page.
export const GHL_CHAT_WIDGET: string = "";

/* ---------- AI Receptionist page ---------- */

// A real recorded call from our own AI receptionist.
// Put the file in public/media/ and set this to "/media/your-file.mp3".
// The player stays hidden until the file exists.
export const DEMO_AUDIO_SRC: string = "/audio/demo-call.mp3";

// Optional: the words spoken in the demo call, so people who can't play
// audio can read it. Shown in a "Read the transcript" dropdown.
export const DEMO_AUDIO_TRANSCRIPT: string = "";

// A short screen recording (mp4) of the calendar event and contact card
// that the demo call created. Put it in public/media/ too.
export const DEMO_VIDEO_SRC: string = "";

// Link to the 2025 CallRail survey (1,000 consumers: 78% abandoned a
// business after an unanswered call, 82% would call a competitor).
// The stats only show when this link is set. This is CallRail's own write-up
// of the survey (published September 25, 2025), checked against the numbers.
export const STATS_SOURCE_URL: string =
  "https://www.callrail.com/blog/missed-calls-cost-businesses-more-than-ever";

// An optional legally and commercially approved guarantee line beside the Book a call button on the
// AI Receptionist page. Hidden if empty.
// No guarantee is approved for publication. Keep empty until founders approve any precise terms.
export const GUARANTEE_TEXT: string = "";

// Every price on the site lives in src/data/pricing.ts.

/* ---------- Websites and Commercials pages ---------- */

// Websites we've built. Only list real projects of ours.
// Example:
// { name: "Our Pressure Washing Co.", url: "https://example.com", description: "Booking site for our own pressure washing business." },
export const WEBSITE_EXAMPLES: WebsiteExample[] = [];

// Commercials we've made, as YouTube video IDs (the part after "v=" in
// the link) or full YouTube links. Only list our own real work.
// Example: ["dQw4w9WgXcQ", "https://youtu.be/abc123XYZ"]
export const COMMERCIAL_EXAMPLES: string[] = [];

// Where we film on site. Write it so it finishes the sentence
// "We film on site anywhere in ___.", e.g. "the Austin area".
// If empty, the site describes filming without promising to come to you.
// TODO(Jacob): set the shoot area, and answer how out-of-area clients
// work in FAQ_ANSWERS.commercialsComeToUs below.
export const SHOOT_AREA: string = "";

/* ---------- Tech hiring page ---------- */

// The demo job line on /hiring: our AI answering as an example shop. Leave empty to hide it. Example: "(262) 555-0100".
export const HIRING_DEMO_LINE: string = "(262) 404-2664";

// The same number as a tap-to-call link. Filled in for you.
export const HIRING_DEMO_LINE_TEL: string = HIRING_DEMO_LINE.trim() ? "tel:+1" + HIRING_DEMO_LINE.replace(/\D/g, "").slice(-10) : "";

// The sample hiring ad: an mp4 in public/media/ with a .jpg of the same name beside it. Leave empty to hide it.
export const HIRING_VIDEO_SRC: string = "";

/* ---------- Home page ---------- */

// Optional photo for the "Why us" section. Put the image in
// src/assets/photos/ and set file to its name, e.g. "founders.jpg".
// alt describes what's in the photo, e.g. "Jacob and Oscar cleaning a
// storefront window". The photo only shows when both are set.
export const FOUNDERS_PHOTO: { file: string; alt: string } = {
  file: "",
  alt: "",
};

/* ---------- FAQ answers we still need ---------- */

// Each question stays hidden until it has an answer.
export const FAQ_ANSWERS = {
  // TODO(Jacob): Websites, "Do I own the site?"
  websitesOwnership: "",
  // TODO(Jacob): Websites, "How long does it take?"
  websitesTimeline: "",
  // TODO(Jacob): Commercials, "Do you come to us?" (include how it works
  // for businesses outside SHOOT_AREA)
  commercialsComeToUs: "",
  // TODO(Jacob): Commercials, "How long until it's ready?"
  commercialsTimeline: "",
};

/* ---------- Analytics ---------- */

// The Google Analytics 4 measurement ID, e.g. "G-ABC123XYZ". Empty means
// no analytics script loads at all. When it's set, the privacy page says so.
// TODO(founders): add the ID once the GA4 property exists.
export const GA4_ID: string = "";

/* ---------- Social links ---------- */

// Remove a link (set it to "") to hide it. All four profiles are @ojsolutionshq.
export const SOCIAL_LINKS: { youtube: string; instagram: string; tiktok: string; facebook: string } = {
  youtube: "https://www.youtube.com/@ojsolutionshq",
  instagram: "https://www.instagram.com/ojsolutionshq/",
  tiktok: "https://www.tiktok.com/@ojsolutionshq",
  facebook: "https://www.facebook.com/ojsolutionshq",
};

/* ---------- Types (no need to edit) ---------- */

export type WebsiteExample = {
  name: string;
  url: string;
  description: string;
};
