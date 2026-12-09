# OJ Solutions design system

The work-order world. Redesign approved 2026-12-08 (spec: docs/superpowers/specs/2026-12-08-site-redesign-design.md). Every card on the site is a piece of contractor paperwork: a work order, a lead ticket, an estimate sheet. Brand rules in `CLAUDE.md` still apply: the five colours, flat only, 8px max radius, no em dashes.

## Colour

Five tokens in `src/styles/global.css`, and no others: navy `#0B1F3A`, gold `#C4A452`, white, muted `#4A5568`, line `#E5E7EB`.

- Navy bands carry the story, the service pages' closing request form and the footer. White bands carry reading: proof, how it works, pricing, FAQ.
- Paper is white with navy ink, even on a navy band (`.on-navy .ticket` keeps navy links and focus rings).
- Gold is the stamp, buttons on navy, and underlines. Never gold text on white.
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

- Home: the day-on-the-line story, the three service tickets, proof from our own crew, how it works, the estimate sheet, FAQ, the request form.
- Service pages: hero with the product beside it, the problem, their own sections, pricing as estimate tickets, FAQ, the request form.
- Trade pages: hero, what the AI asks, four example-call tickets from `src/data/trade-calls.js`, FAQ, the request form with the trade picked.

## Motion

- The homepage story is scroll-driven: scrolling is the clock, built in `day-on-the-line.js`. It only runs when `DayOnTheLine.astro` turns it on, never with reduced motion; otherwise the static hero shows.
- Service tickets stack with CSS only (sticky plus a scroll timeline) on screens at least 64rem wide and 48rem tall with motion allowed and `animation-timeline` supported. Everyone else gets a plain list.
- Tickets fill once, with `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. Stamps land with a short scale and settle.
- GSAP is loaded on demand for the homepage call demo only.
- Anything that loops longer than five seconds has a pause control (the ad in the Video ads ticket has one).

## Media

- Photos: optimized copies in `src/assets/`, served as responsive AVIF/WebP. Originals stay out of git.
- Video: self-hosted in `public/media/`, muted preview only at 768px and wider with motion allowed, loaded on demand.
- Only our own work and our own company's reviews are shown, each labelled. Example calls are labelled as examples.
