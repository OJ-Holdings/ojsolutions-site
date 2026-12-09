# ojsolutions.org Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep the "day on the line" scroll story as the hero, mostly unchanged, and rebuild everything around it in the work-order world it already starts: huge display type, a pad of service tickets, a full work wall, real proof, an estimate-sheet price list and a real request form. Remove every line that announces how many clients we have.

**Architecture:** Astro static pages on Tailwind v4 tokens. The day story (DayOnTheLine.astro + day-on-the-line.js) keeps its scene and scroll code; it only picks up the new type through tokens and the ticket look on its lead card. New primitives (Ticket, Stamp, EstimateSheet, StickyCallBar) carry the world below it; sections compose them. No new GSAP: stacking, scroll-snap and reveals are CSS (scroll-driven animations written as longhands). Ships as seven pull requests, each previewed on Vercel and merged only on Oscar's word.

**Tech Stack:** Astro 7, Tailwind CSS 4, astro:assets (AVIF/WebP), @fontsource-variable/big-shoulders-display, @fontsource-variable/public-sans, Node assert build checks (scripts/verify-site.mjs).

**Spec:** docs/superpowers/specs/2026-12-08-site-redesign-design.md (product truth: PRODUCT.md)

## Global Constraints

- Prices come only from src/data/pricing.ts. No price is typed into a page.
- Colours stay exactly as today (Oscar, 2026-12-08): navy #0B1F3A, gold #C4A452, white #FFFFFF, muted #4A5568, line #E5E7EB. No new colour tokens. Never gold text on white; the stamp is gold fill with navy text.
- Display face Big Shoulders Display 800 uppercase; body Public Sans 400/600; numbers tabular-nums.
- One rule weight: 1.5px navy on white, 1px white/16% on navy.
- Easing token: --ease-out: cubic-bezier(0.23, 1, 0.32, 1). Button press: scale(0.97), 160ms. Hover styles only inside @media (hover: hover) and (pointer: fine).
- CSS scroll-driven animations use longhands (animation-name, animation-timeline, animation-range...). Astro's minifier breaks the `animation:` shorthand combined with animation-timeline.
- Every animated section has a static version for prefers-reduced-motion and no JavaScript.
- The day story's scene, scroll code, calls and trade picker do not change. Its diff is limited to task 2.1.
- No city, region or street names. No texting promises. No "we film". No claim that OJ Exterior Care's line runs on AI.
- Example calls are labelled "Example call" (the story: "Example calls.").
- No page may contain "founding", "spots open", "first 3 clients", "first three clients".
- Public repo: no competitor names, customer data or keys in any file, commit or PR text.
- Homepage initial static resources under 2 MiB; Lighthouse mobile performance 95+, accessibility 100, SEO 100.
- Before each PR: `npm run check`, `npm run build`, `node scripts/verify-media-integrity.mjs`, `node scripts/verify-site.mjs`, `node scripts/verify-audit.mjs`, then a browser check at 1280 x 800 and 375 x 812 (plus reduced motion where motion changed).
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; PR bodies end with the Claude Code line.

## Review Focus

1. JavaScript off or reduced motion on a phone: the day story's static hero shows, and every ticket below it shows filled values and the stamp. Owned by tasks 1.4 and 2.1 (static-markup assertions).
2. The new display face in the story on a short phone (375 x 667): headline, trade picker and both buttons still fit and never overlap the phone or the clock. Owned by task 2.1 (screenshot check at 375 x 667, 390 x 844 and 1280 x 800).
3. Request form when the booking function fails or the phone is offline: values stay in the fields, a role="alert" message appears with the phone number as a fallback. Owned by task 3.4.
4. Sticky call bar on iPhone: never covers the form's submit button or the home indicator. Owned by task 1.5 (hidden while hero or form is in view; safe-area padding).
5. Slow 3G with images not yet loaded: no layout shift in the service tickets or the work wall (reserved aspect ratios, navy placeholder). Owned by tasks 3.1 and 4.2 (Lighthouse CLS under 0.1).

---

## Phase 0: Oscar's inputs (no code)

- [x] Pick the direction: A, work order around the day story, colours unchanged (Oscar, 2026-12-08).
- [ ] Decide the offer that replaces the founding block, or none.
- [ ] Send the GA4 measurement ID and verify Search Console (DNS or HTML file).
- [ ] Get the demo line answering (Retell) before PR 2 ships; the story's main button calls it.
- [ ] Send one real photo of Jacob and Oscar for the proof and About sections.
- [ ] Confirm the claims for "Why not a $49 app?" (task 3.3).

---

## PR 1: Foundation (rules, honesty, tokens, primitives, frame)

### Task 1.1: Rules and product docs

**Files:**
- Modify: `CLAUDE.md` (the "Approved update" block: replace "Keep the navy-and-gold visual language ... Extend the site rather than rebuilding it" with the approved redesign line; refresh prices to point at pricing.ts; drop the founding line)
- Modify: `AGENTS.md` (same lines)
- Create: `PRODUCT.md` (already drafted in the worktree; commit as is after Oscar's read)
- Create: `docs/superpowers/specs/2026-12-08-site-redesign-design.md`, this plan

- [ ] **Step 1:** Edit both rule files so they say: brand pair navy/gold stays; visual system per the redesign spec; DESIGN.md is rewritten at the end of the redesign.
- [ ] **Step 2:** `git diff CLAUDE.md AGENTS.md` shows only those lines changed.
- [ ] **Step 3:** Commit "Docs: redesign spec, plan, PRODUCT.md and rule updates".

### Task 1.2: Honesty copy

**Files:**
- Modify: `src/data/pricing.ts:188-193` (delete `FOUNDING`)
- Modify: `src/pages/packages.astro:7,24-34` (remove import and block; if Oscar set an offer, render it from a new `OFFER` export: `{ headline: string; detail: string } | null`)
- Modify: `src/components/home/DayOnTheLine.astro:189`, `src/components/home/Chapters.astro:141`, `src/pages/[trade].astro:47,52`, `src/pages/demo.astro:7,13,20,30,39`, `src/pages/website-chat.astro:24`, `src/pages/reviews.astro:22`, `src/pages/quote-calculator.astro:5,64`, `src/pages/google-business-profile.astro:34`, `src/pages/email-campaigns.astro:19`, `src/pages/brand-kit.astro:29`, `src/components/receptionist/ReceptionistPricing.astro:76` (labels become "Example call" or "Example"; calls-and-data.astro keeps its legal wording)
- Test: `scripts/verify-site.mjs`

- [ ] **Step 1: Write the failing test** (append to verify-site.mjs)

```js
import { readdirSync } from "node:fs";
for (const file of readdirSync(root).filter((f) => f.endsWith(".html"))) {
  const page = readFileSync(join(root, file), "utf8");
  assert.doesNotMatch(page, /founding|spots? open|first (3|three) clients/i, file + " announces client count");
  if (!/calls-and-data|privacy|terms/.test(file)) assert.doesNotMatch(page, /made.?up|fictional/i, file + " uses the old example disclaimer");
}
```

- [ ] **Step 2:** `npm run build && node scripts/verify-site.mjs`. Expected: FAIL naming packages.html.
- [ ] **Step 3:** Make the edits listed above.
- [ ] **Step 4:** Same command. Expected: PASS.
- [ ] **Step 5:** Commit "Copy: drop client-count lines, label examples plainly".

### Task 1.3: Tokens and fonts

**Files:**
- Modify: `package.json` (add `@fontsource-variable/big-shoulders-display`, `@fontsource-variable/public-sans`; remove `@fontsource/inter`, `@fontsource/inter-tight`, `@fontsource/instrument-serif`, `@fontsource/jetbrains-mono` once no file imports them)
- Modify: `src/styles/global.css:13-80` (@theme and fallback @font-face blocks)
- Modify: `src/layouts/BaseLayout.astro` (font imports, preload only the display face's latin file)
- Test: `scripts/verify-site.mjs`

**Interfaces:**
- Colour tokens unchanged. Keeps the token names `--font-heading` (now Big Shoulders Display) and `--font-sans` (now Public Sans) so existing classes carry over; removes `--font-serif` and `--font-mono`. Produces `--ease-out`; utility classes `.display-hero`, `.display-section`, `.field-label`, `.rule` (1.5px navy), `.perforation` (dashed tear line).

- [ ] **Step 1: Write the failing test**

```js
assert.match(home, /Big Shoulders Display/, "Display face not loaded");
assert.doesNotMatch(home, /Inter Tight|Instrument Serif|JetBrains Mono/, "Old faces still shipped");
```

- [ ] **Step 2:** Build and verify. Expected: FAIL "Display face not loaded".
- [ ] **Step 3:** Install the two packages, rewrite @theme with the tokens above, add size-adjusted fallback @font-face for both faces (Arial Narrow / Arial metrics), replace the serif and mono uses with the body face (tabular-nums for numbers).
- [ ] **Step 4:** Build and verify. Expected: PASS. Lighthouse locally: no CLS from font swap.
- [ ] **Step 5:** Commit "Design tokens: display and body faces, rule, easing".

### Task 1.4: World primitives

**Files:**
- Create: `src/components/world/Ticket.astro`, `src/components/world/Stamp.astro`, `src/components/world/EstimateSheet.astro`, `src/components/world/ticket-fill.js`
- Modify: `src/components/Button.astro` (variants `gold` and `outline`, :active scale 0.97, min-height 48px)
- Test: `src/pages/preview/world.astro` (noindex page rendering every primitive and state), `scripts/verify-site.mjs`

**Interfaces:**
- `Ticket` props: `{ number: string; title?: string = "Work order"; fields: { label: string; value: string }[]; stamp?: "BOOKED" | "REQUEST RECEIVED"; caption?: string; live?: boolean }`. Renders `data-ticket`, each field `data-field` with its value in the markup (filled by default), stamp `data-stamp`. When `live`, adds `data-ticket-live`; the script hides values only after it runs, so no-JS shows them filled.
- `ticket-fill.js`: `export function fillTicket(el: HTMLElement, opts?: { stagger?: number }): Promise<void>`; stagger default 60ms, each field 220ms with --ease-out, then the stamp 160ms (scale 1.12 to 1, opacity 0 to 1). Resolves immediately under reduced motion.
- `EstimateSheet` props: `{ title: string; lines: { item: string; price: string; note?: string }[]; terms?: string }`; leader dots via CSS.

- [ ] **Step 1: Write the failing test**

```js
const world = html("preview/world");
assert.match(world, /data-ticket[\s\S]*data-field[\s\S]*data-stamp/, "Ticket primitive missing parts");
assert.match(world, /noindex/, "Preview page must not be indexed");
```

(add "preview/world" to the routes list)

- [ ] **Step 2:** Build and verify. Expected: FAIL "Missing generated page".
- [ ] **Step 3:** Build the components and the preview page with every state: empty-live, filled, stamped, long values (40-character name, 60-character address) at 320px.
- [ ] **Step 4:** Build and verify. Expected: PASS. Look at /preview/world at 1280 and 375: long values wrap, rules stay 1.5px.
- [ ] **Step 5:** Commit "World primitives: ticket, stamp, estimate sheet".

### Task 1.5: Header, footer, sticky call bar

**Files:**
- Modify: `src/components/Header.astro`, `src/components/Footer.astro`
- Create: `src/components/StickyCallBar.astro`
- Modify: `src/layouts/BaseLayout.astro` (viewport-fit=cover, theme-color navy, render StickyCallBar on every page except /book)
- Test: `scripts/verify-site.mjs`

**Interfaces:**
- `StickyCallBar` renders `data-call-bar` with `tel:+12624010826` and `/book`. It hides (translateY 100%) while any element with `data-hide-call-bar` is intersecting. Padding-bottom `calc(0.75rem + env(safe-area-inset-bottom))`. Phones only (hidden at 1024px and up).

- [ ] **Step 1: Write the failing test**

```js
assert.match(home, /data-call-bar[\s\S]*?tel:\+12624010826[\s\S]*?href=["']\/book/, "Sticky call bar missing");
assert.match(home, /viewport-fit=cover/, "Safe-area viewport missing");
```

- [ ] **Step 2:** Build and verify. Expected: FAIL.
- [ ] **Step 3:** Header in the new type (Services, Industries, Pricing, Work, About; phone; "Request a call"), compacting 72px to 56px after 80px scroll via a CSS class set by one IntersectionObserver on a sentinel. Footer in navy. The call bar as specified; the day story section carries `data-hide-call-bar`.
- [ ] **Step 4:** Build and verify. Expected: PASS. At 375 x 812: bar visible after the hero, hidden over the form, clear of the home indicator in Safari's iPhone emulation.
- [ ] **Step 5:** Commit "Frame: header, footer and the phone call bar". Open PR 1, share the preview link, wait for Oscar.

---

## PR 2: The day story in the new system (kept, small diff)

### Task 2.1: Story restyle and shared trade data

**Files:**
- Modify: `src/components/home/DayOnTheLine.astro` (the phone's lead card styles `.lead`, `.lh`, `.row`, `.stamp` take the Ticket look from task 1.4's tokens; line 189 label becomes "Example calls."; `data-hide-call-bar` on the section)
- Create: `src/data/trade-calls.js` (the 11-trade object moved verbatim out of `day-on-the-line.js`)
- Modify: `src/components/home/day-on-the-line.js` (import the trade object from `../../data/trade-calls.js`; no other change)
- Test: `scripts/verify-site.mjs`

**Interfaces:**
- Produces `src/data/trade-calls.js`: `export const TRADES` with the same shape the story uses today (`{ [slug]: { name, who, c2, calls: [title, when, result, ok, lines[]][] } }`). Task 6.1 reads it.

- [ ] **Step 1: Write the failing test** (keep every current homepage assertion: "You're on the job", the tel link, `data-call-demo`)

```js
assert.match(home, /id=["']dl-tsel["']/, "Trade picker missing from the story");
assert.match(home, /Example calls\./, "Story example label missing");
assert.ok(existsSync(new URL("../src/data/trade-calls.js", import.meta.url)), "Shared trade data missing");
```

- [ ] **Step 2:** Build and verify. Expected: FAIL "Story example label missing".
- [ ] **Step 3:** Make the three edits above. Take before screenshots first (1280 x 800 and 390 x 844, at the intro, the second call and the end of the day).
- [ ] **Step 4:** Build and verify: PASS. Take the same screenshots after: only the type and the lead card differ. Check 375 x 667 (Review Focus 2), reduced motion and JavaScript off (static hero shows).
- [ ] **Step 5:** Commit "Day story: new type, ticket-style lead card, shared trade data".

### Task 2.2: The recorded call as a live ticket

**Files:**
- Modify: `src/components/demo/RecordedCall.astro` (the `data-demo-lead` box becomes a `Ticket`; keep the `data-lead-time` hooks so the audio still fills it; "Demo only" stays on the status line)
- Test: `scripts/verify-site.mjs`

- [ ] **Step 1: Failing test:** `assert.match(home, /id=["']recorded-call["'][\s\S]*?data-ticket/, "Recorded call ticket missing")`.
- [ ] **Steps 2-4:** Fail, build, pass. Browser: play the audio at 1280 and 375; fields appear at their times; transcript scroll still works.
- [ ] **Step 5:** Commit "Recorded call: the lead card is a work order". Open PR 2.

---

## PR 3: Services, proof, pricing, request form

### Task 3.1: Pad of service tickets

**Files:**
- Create: `src/components/home/ServiceTickets.astro`
- Delete: `src/components/home/Chapters.astro` (replaced; its before/after photos move to task 3.2)
- Test: `scripts/verify-site.mjs` (replace the "Three ways we get you more customers" assertion)

**Interfaces:**
- Consumes `Ticket`, `PRICE_LINES` from pricing.ts, the demo audio player (`src/components/AudioPlayer.astro`), `/media/commercial-loop.mp4`, `src/assets/work/*`.
- Stacking: each ticket `position: sticky; top: calc(5rem + n * 1rem)`; the covered ticket scales to 0.94 and dims to 85% via `animation-timeline: view()` longhands; static stack under reduced motion.

- [ ] **Step 1: Write the failing test**

```js
assert.match(home, /id=["']services["'][\s\S]*?data-service-ticket[\s\S]*?data-service-ticket[\s\S]*?data-service-ticket/, "Three service tickets missing");
```

- [ ] **Step 2–4:** Fail, build per spec section 6.4, pass; check at 1280 and 375 that the video has a pause button and the audio player works.
- [ ] **Step 5:** Commit "Services as a pad of work orders".

### Task 3.2: Proof from our own crew

**Files:**
- Modify: `src/components/home/ProofSection.astro` (rebuild), `src/data/reviews.ts` (add `source: "Google review of OJ Exterior Care"`)
- Create: `src/assets/people/founders.jpg` (Oscar's photo)
- Test: `scripts/verify-site.mjs` (keep the "OJ Exterior Care" and founder-name assertions; drop the featured-video one if the ad moved to services)

- [ ] **Step 1: Failing test:** `assert.match(home, /id=["']proof["'][\s\S]*?Google review of OJ Exterior Care/, ...)` and `assert.match(home, /21 Google reviews/, ...)`.
- [ ] **Steps 2–4:** One before/after slider (keyboard operable: arrow keys move 5%), three quotes, founders photo with real names.
- [ ] **Step 5:** Commit "Proof: our own crew's reviews and work".

### Task 3.3: How it works, estimate sheet, questions

**Files:**
- Create: `src/components/home/HowItWorks.astro`
- Modify: `src/components/home/SimplePricing.astro` (render `EstimateSheet` from pricing.ts), `src/lib/receptionist-offer.ts` (add the "$49 app" answer only after Oscar confirms its claims)
- Test: `scripts/verify-site.mjs` (keep the price assertions; replace the "Simple pricing" heading assertion with `id="pricing"` plus `data-estimate-sheet`)

- [ ] **Steps 1–4:** Fail, build, pass; sheet leader dots hold at 320px (prices never wrap under the item name).
- [ ] **Step 5:** Commit "Pricing as an estimate sheet, four steps, questions".

### Task 3.4: Request form as a blank work order

**Files:**
- Create: `src/components/RequestForm.astro`, `src/scripts/request-form.js`
- Modify: `src/pages/book.astro:8,242` (use the shared script; keep the submit URL in one place: `src/config.ts` `REQUEST_SUBMIT_URL`)
- Modify: `src/pages/index.astro` (replace FinalCta with the form section, `data-hide-call-bar`)
- Test: `scripts/verify-site.mjs`

**Interfaces:**
- `request-form.js`: `export async function submitRequest(form: HTMLFormElement, url: string): Promise<{ ok: boolean; error?: string }>`; `export function bindRequestForm(form: HTMLFormElement): void` (disables the button while sending, keeps values on failure, writes the message into `[role="alert"]`, stamps REQUEST RECEIVED on success, fires `ojTrack("request_submitted")`).
- Payload: the same fields /book sends today plus `trade` and `best_time`; service name mapping unchanged (the booking function accepts five service names).

- [ ] **Step 1: Failing test:** home contains `<form` with `data-request-form`, labelled inputs `name`, `phone` (type tel, autocomplete tel), `business`, `trade`, `best_time`, a `role="alert"` region and the tel fallback link.
- [ ] **Steps 2–4:** Fail, build, pass. Browser: submit with the network blocked: values kept, alert shows the phone number; submit for real against the function only with test data (example.com email, 555-01xx phone) and confirm with Oscar before sending anything.
- [ ] **Step 5:** Commit "Request form as a blank work order". Open PR 3.

---

## PR 4: Work wall and showcase builds

### Task 4.1: Showcase sites (separate repo)

**Files:** new repo `OJ-Holdings/oj-showcase` (Astro, one template, six themes in `src/themes/*.ts`, one page per trade). Oscar approves creating the repo and the Vercel project and picks the address (for example showcase.ojsolutions.org/pressure-washing).

- [ ] Each site: invented business name, distinct palette and type, hero, services, reviews section clearly marked as sample text, quote form that does not submit, and a top banner "Showcase site built by OJ Solutions. This business is fictional."
- [ ] Lighthouse mobile 95+ on each; screenshots at 1440 x 900 and 390 x 844 saved for the wall.

### Task 4.2: Work wall

**Files:**
- Create: `src/components/home/WorkWall.astro`, `src/data/work.ts`, `src/assets/work/*.jpg`, `src/pages/work.astro`
- Test: `scripts/verify-site.mjs`

**Interfaces:**
- `work.ts`: `export const WORK: { name: string; kind: "own" | "showcase"; trade?: string; url: string; image: ImageMetadata; label: string }[]` with `label` "OJ Exterior Care", "OJ Essentials", "This site" or "Showcase build".

- [ ] **Step 1: Failing test:** home has `id="work"` with at least 10 `data-work-item`; every item whose kind is showcase contains "Showcase build"; /work renders the same list in a grid.
- [ ] **Steps 2–4:** Native horizontal scroll-snap row with prev/next buttons (keyboard reachable), reserved 16:10 aspect ratio, lazy images.
- [ ] **Step 5:** Commit "Work wall". Open PR 4.

---

## PR 5: Service pages, packages, book, about

### Task 5.1: Service pages on the new layout

**Files:** `src/layouts/ServiceLayout.astro`, `src/pages/ai-receptionist.astro`, `src/pages/websites.astro`, `src/pages/commercials.astro`, `src/components/receptionist/*`, `src/components/websites/*`, `src/components/commercials/*`

- [ ] Failing test: each of the three pages has `data-ticket`, `data-estimate-sheet` and `data-request-form`, and keeps its current price assertions.
- [ ] Build: a hero with the service's ticket over its real product, the product demo (call recording, site screenshots, the pinned clips-to-ad timeline kept), the service's estimate sheet, FAQ, form. Browser check both widths. Commit.

### Task 5.2: Packages, book, about

**Files:** `src/pages/packages.astro`, `src/pages/book.astro`, `src/pages/about.astro`

- [ ] Failing test: packages renders three estimate sheets; about contains the founders photo and both full names; book contains `data-request-form`.
- [ ] Build, verify, browser check, commit. Open PR 5.

---

## PR 6: Trade pages and AI-search files

### Task 6.1: Trade pages with real content

**Files:** `src/pages/[trade].astro`, `src/data/industries.ts` (add per-trade `faq: { q: string; a: string }[]`, `intro: string`), consumes `TRADES` from `src/data/trade-calls.js` (task 2.1)

- [ ] Failing test: each of the 11 trade pages has at least 500 words of body text, its four example-call tickets, and FAQPage plus BreadcrumbList JSON-LD.
- [ ] Write trade copy (no locations, no invented stats), build, verify, commit.

### Task 6.2: llms.txt and pricing.md

**Files:** `src/pages/llms.txt.ts`, `src/pages/pricing.md.ts` (both read pricing.ts and SERVICES)

- [ ] Failing test: `dist/llms.txt` and `dist/pricing.md` exist and contain the receptionist monthly price string.
- [ ] Build, verify, commit. Open PR 6.

---

## PR 7: Finish

### Task 7.1: Analytics

**Files:** `src/layouts/BaseLayout.astro` (GA4 loaded after consent-free idle, ID from `src/config.ts` `GA4_ID`; empty ID means no script), `public/` Search Console file if chosen.

- [ ] Failing test: when GA4_ID is set, home contains the gtag loader once; when empty, none.
- [ ] Build, verify, check events (`call_click`, `request_submitted`) in GA4 DebugView, commit.

### Task 7.2: Review and documentation

- [ ] `impeccable detect --json` on changed files; fix mechanical findings.
- [ ] `accessibility-scan` on home, three service pages, one trade page: zero violations.
- [ ] Lighthouse mobile in CI: 95+ / 100 / 100.
- [ ] Real phone check (Oscar's iPhone): call bar, form, the day story scrolling smoothly, tap targets.
- [ ] impeccable finish reviewer with screenshots at 1440 and 390; act on its disposition.
- [ ] impeccable documenter rewrites DESIGN.md and `.impeccable/design.json` from the built world.
- [ ] Update CLAIMS.md for every new claim on the pages. Open PR 7.
