# OJ Solutions design system

The work-order world. Redesign approved 2026-12-08 (spec: docs/superpowers/specs/2026-12-08-site-redesign-design.md). Every card on the site is a piece of contractor paperwork: a work order, a lead ticket, an estimate sheet. Brand rules in `CLAUDE.md` still apply: the brand colours, flat surfaces (paper is the one thing with a shadow), 8px max radius, no em dashes.

## Colour

Six tokens in `src/styles/global.css`, and no others: navy `#0B1F3A`, gold `#C4A452`, gold-ink `#8A6D22` (the same gold, deeper, for display text on white: 4.9:1), white, muted `#4A5568`, line `#E5E7EB`.

- Bands take turns so every section edge is a change: the navy story, the services on the `.desk` (white with 5% navy), then navy and white in turn. Paper sits on both.
- Paper is white with navy ink, even on a navy band (`.on-navy .ticket` keeps navy links and focus rings). It carries `--shadow-paper`, deeper on navy. Nothing else on the site has a shadow.
- Gold is the stamp, buttons on navy, underlines and the second line of a two-tone heading. Plain gold text never sits on white; on white the heading line uses gold-ink.
- Two-tone headings: wrap the second half in `<span class="tone">`. It is gold on navy and gold-ink on white. One per heading, on section headings and the request form. In components, pass it as `accent` (`SectionHeading`, `RequestForm`) or `ctaAccent` (`ServiceLayout`). Page heroes keep the gold underline (`mark-gold`) instead.
- On navy, secondary text is `.text-soft` (white mixed 78% into navy) and lines are `.rule-soft`. On white, secondary text is `text-muted`, lines are `border-line`. The design detector calls `.text-soft` gray-on-colour; it is navy-tinted, about 11:1 contrast, and part of the fixed palette, so it stays.

## Type

- Big Shoulders Display (variable) for headings, field labels and stamps; Public Sans (variable) for body. Both self-hosted through `@fontsource-variable`, imported in global.css. Token names stay `--font-heading` and `--font-sans`.
- `.display-1`: page headlines. `.display-2`: section headings. Both uppercase condensed.
- `.field-label`: the small uppercase condensed label on a ticket row.
- No eyebrow or kicker labels above headings. The heading carries itself.
- Prices use `tabular-nums` and never wrap under their item.

## Pieces (src/components/world/)

- `Ticket.astro`: the one card. Head (title and No. 0412), dashed rows of label and value, an optional gold stamp, an optional caption. Values are in the markup, so it reads complete with JavaScript off. `live` fills it field by field and lands the stamp when it scrolls into view (`ticket-fill.js`).
- `EstimateSheet.astro`: line items with leader dots and right-aligned prices, then a terms line. Prices come from `src/data/pricing.ts`, never typed in markup.
- `.ticket`, `.ticket-head`, `.ticket-row`, `.stamp` are global classes, so a plain element can be a ticket too: pricing cards (`PricingOptions`, `ReceptionistPricing`, packages), the founders on /about, the request form, the /book details panel.
- `.stamp`: gold fill, navy text, 1.5px navy border, rotated -4deg. Says what happened: Booked, Owner alerted, Request received.
- `RequestForm.astro`: a blank work order that posts to the booking function through `src/scripts/request.ts` (shared with /book). Ends the homepage, the service pages and the trade pages; takes `heading`, `line`, `service` and `trade` to preselect.

## Page shapes

- Home: the day-on-the-line story, the three service tickets on the desk, the work wall (navy), proof from our own crew (white), how it works (desk, pinned), the estimate sheet (navy), FAQ (white, heading column beside the questions), the request form (navy).
- Work wall (`WorkWall.astro`): a sideways scroll-snap row with arrows and a gold progress line. Our own work first, then the showcase builds. Every card carries its origin tag: Our company, Our store, This site, Showcase build. Screenshots live in `src/assets/work/`; retake them at 1440x900 and save at 1200x750 when a site changes.
- Field photos (`PhotoBand.astro`, `src/assets/photos/crew-*.jpg`): full-width real photos of OJ Exterior Care jobs, caption on a paper ticket, no scrim. Only where the page tells the "we run one too" story: three under the before/after in proof, and one band on /about. Never a big Exterior Care photo at the top of a page, or ojsolutions.org reads as a cleaning company. Real photos of our own jobs only, from the founders' "OJ Exterior Care 2026" Drive folder (the edited Google Business Profile set). Keep house numbers, plates and other businesses' names out of frame.
- Showcase builds (`/showcase/<slug>`, data in `src/data/showcase.ts`): one-page sites for made-up businesses, each with its own palette and face (Archivo or Fraunces, loaded only on those pages). Every page opens with a navy banner saying the business is not real, is noindex and out of the sitemap, shows only 555-01xx numbers with no tel: links, and its quote form cannot send. `verify-site.mjs` checks all of that.
- Service pages: hero with the product beside it, the problem, their own sections, pricing as estimate tickets, FAQ, the request form.
- Trade pages: hero, what the AI asks, four example-call tickets from `src/data/trade-calls.js`, FAQ, the request form with the trade picked.

## Motion

- The homepage story is scroll-driven: scrolling is the clock, built in `day-on-the-line.js`. It only runs when `DayOnTheLine.astro` turns it on, never with reduced motion; otherwise the static hero shows.
- Service tickets stack with CSS only (sticky plus a scroll timeline) on screens at least 64rem wide and 48rem tall with motion allowed and `animation-timeline` supported. Everyone else gets a plain list.
- How it works pins on the same screens (script adds `.is-pinned`): the active step opens on the left and its ticket lands on the pad on the right; finished tickets stay behind it, pushed back. Everyone else gets the list with the last ticket below it.
- Tickets fill once, with `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. Stamps land with a short scale and settle.
- GSAP is loaded on demand for the homepage call demo only.
- Anything that loops longer than five seconds has a pause control (the ad in the Video ads ticket has one).

## Media

- Photos: optimized copies in `src/assets/`, served as responsive AVIF/WebP. Originals stay out of git.
- Video: self-hosted in `public/media/`, muted preview only at 768px and wider with motion allowed, loaded on demand. Exception: /commercials also plays muted previews on phones (two at most, each under 0.5 MB, loaded near the screen, never with reduced motion or data saver).
- Only our own work and our own company's reviews are shown, each labelled. Example calls are labelled as examples.
