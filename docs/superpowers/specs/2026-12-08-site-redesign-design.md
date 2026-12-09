# ojsolutions.org redesign: design

Date: 2026-12-08. Owner: Oscar. Status: approved by Oscar 2026-12-08: direction A, the day-on-the-line scroll story stays as the hero, colours stay exactly as they are.
Product truth: PRODUCT.md. This doc replaces the visual rules in DESIGN.md once approved.

## 1. Intent

Oscar wants ojsolutions.org to look as strong as the agency site he admires: cinematic, huge headline type, the product shown inside every section, and a page that looks busy with real work.

What stays: the "day on the line" scroll story in the hero (src/components/home/DayOnTheLine.astro and day-on-the-line.js): the illustrated house through a full day, the clock, the trade picker with 11 trades, the phone where the AI takes each call and fills a New lead card with a stamp. Oscar: "keep that, everything can be redesigned with that remaining mostly the same." It already is the signature of the site; the redesign raises everything below it to its level.

What changes: everything after the story reads as a template: mid-size Inter headlines, services shown as one photo and a price, no work wall, no form on the page.

Second intent: the site must stop sounding like a company with no clients, without faking anything.

Success: a trade owner who taps a link from a DM understands the offer in one screen, believes these people do this for real, and calls the demo line or requests a call. Measured by calls and requests per visit once analytics is on.

## 2. Goals, non-goals, anti-goals

Goals
- The day story stays the hero, mechanics and scene untouched.
- Big imagery in every major section: the story's scene, real OJ Exterior Care photos, real screenshots and the real ad.
- One display face with real presence, set huge.
- Each service shows its product: a live call and lead ticket, sites we built, an ad playing.
- A work wall that is full on day one, every item honestly labelled.
- Lighthouse mobile 95+ performance, 100 accessibility, 100 SEO, held in CI.

Non-goals
- No change to prices, terms or services (src/data/pricing.ts stays the source).
- No new backend. The request form posts to the existing booking function used by /book.
- No change to how the day story scrolls, its scene, calls or trade picker.
- No CMS.

Anti-goals (fail even if it looks good)
- Any invented proof: client logos, testimonials, revenue numbers, "trusted by" rows.
- Any line that counts or announces clients: "first 3 clients", "spots open", "now accepting", "new".
- A copy of the reference site: its space imagery, its cyan, its typeface (Anton), its section names.
- Text set straight on a busy photo with no plate (contrast fails on phones).
- Scattered fade-up animation on every section.

## 3. Constraints

- Astro 7 static, Tailwind v4 tokens in src/styles/global.css, GSAP loaded on demand, Vercel. Public repo: no competitor names, customer data or secrets in any committed file.
- Colours stay exactly as today (Oscar, 2026-12-08): navy #0B1F3A, gold #C4A452, white #FFFFFF, muted #4A5568, line #E5E7EB. No new colour tokens. OJ mark stays. Never gold text on white (fails contrast).
- No location focus. AI identifies as AI in example calls. No texting promises. No "we film". OJ Exterior Care's line has no AI: no claim that it does.
- Example calls stay labelled "Example call".
- Every animated section has a static version (phones where noted, reduced motion, no JavaScript).
- Homepage initial static resources under 2 MiB (scripts/verify-audit.mjs).
- The site's CLAUDE.md and AGENTS.md say "keep the navy-and-gold visual language" and "extend the site rather than rebuilding it". Approving this doc approves updating those lines (task 1.1).

## 4. Approaches considered

A. The work order, grown out of the day story (recommended)
In the story, every call ends with a New lead card and a stamp on the phone. That card becomes the unit of the whole site: services are a pad of work-order tickets, pricing is an estimate sheet, the request form is a blank work order that gets stamped when sent. The story's scene carries the colour; real photos and screenshots carry the proof. Risk: the paper layer can turn quaint if it is drawn small or decorated; it only works with huge type and big imagery around it.

C. Category standard below the story
The story stays; below it, the polished agency layout played straight: huge condensed caps, one accent colour, stacked service cards, a work grid. Safe and quick. Risk: the page drops from a one-of-a-kind hero to the same layout as every agency site, including the reference.

Dropped: B, the job-day photo film. The story already tells the day; a photo version would repeat it and read as a copy of the reference site.

Considered and set aside (design-system roll): teletext pages, ASCII render, corporate prospectus, ligne-claire comic album, exposed book binding, night bazaar. None fits trade owners. Each lent one discipline to A, listed in section 5 as "kept from".

Decision: A, pending Oscar. Most tasks in the plan are identical under C; only the ticket components and the section styling change.

## 5. Direction A in detail

Thesis: the story shows your phone turning calls into work orders while you are on the job; the rest of the page is made of those work orders. It refuses the category default of a headline, two buttons and three equal cards.

World
- Ground: the day story's illustrated scene in the hero; below it navy and white sections with real photographs (OJ Exterior Care jobs), real screenshots and the real ad.
- Paper: work-order tickets in white, ruled in one navy line weight (1.5px), field labels in the display face at small size, values in the body face. Tickets are the only cards on the page.
- Ink: navy #0B1F3A for text, rules and night scenes.
- Gold #C4A452: the BOOKED stamp (gold fill, navy text), the primary button, live counters. Nothing else.
- Kept from the ligne-claire album: one line weight everywhere (tickets, tables, form fields, the estimate sheet).
- Kept from the exposed binding: structure is the only ornament. Perforated tear lines, ticket numbers and the stamp; no decorative shapes, gradients or glows.
- Kept from the corporate prospectus: all saturated colour is spent on the story's sky, the photographs and the gold stamp. Everything else is navy on white or white on navy.
- Kept from the night bazaar: every photo carries a small origin tag ("OJ Exterior Care job", "Showcase build").

Type
- Display: Big Shoulders Display (variable, self-hosted via @fontsource-variable/big-shoulders-display), weight 800, uppercase, tracking -0.01em, line-height 0.9. Hero clamp(3.5rem, 2rem + 7vw, 9rem). Section clamp(2.75rem, 1.5rem + 4.5vw, 6rem).
- Body: Public Sans (variable, self-hosted via @fontsource-variable/public-sans), 400 and 600, 17px/1.6 on phones, 18px/1.6 on desktop. Measure 65ch max.
- Numbers (prices, clock, counters): body face with tabular-nums.
- Inter, Inter Tight, Instrument Serif and JetBrains Mono are removed.

First viewport: the day story's opening frame, as today. The only changes inside the story, each small:
- The headline and clock pick up the new display face through the shared tokens (no story CSS rewrite).
- The phone's New lead card takes the ticket styling: white, 1.5px navy rules, field labels in the display face, the stamp gold with navy text. Same fields, same timing.
- "Fictional example only. The callers, names and numbers are made up." becomes "Example calls."
- Scene, scroll mechanics, calls, trade picker, ticks, skip link, reduced-motion and no-JS versions: unchanged.

Signature interaction: the story itself. Its ticket-and-stamp moment is reused below it: service tickets and the request form fill and stamp the same way (fields 60ms apart, 220ms each, cubic-bezier(0.23, 1, 0.32, 1); stamp scale 1.12 to 1, 160ms), once each, and only when scrolled into view.

## 6. The homepage, section by section

1. Header: navy bar, mark, Services / Industries / Pricing / Work / About, phone number, "Request a call". Compacts from 72px to 56px after 80px of scroll.
2. Hero: the day story, kept (section 5).
3. Hear a full call: the existing 3:42 recorded demo call (RecordedCall.astro), restyled: its lead card becomes a ticket that fills as the audio plays.
4. Services, a pad of tickets (replaces Chapters.astro): three tickets stack as you scroll (CSS sticky, the previous ticket scales to 0.94 and dims). AI receptionist: transcript lines, the lead fields, and a player for the 3:42 example call. Websites: the OJ Exterior Care site and this site, phone and desktop screenshots. Video ads: the OJ Exterior Care ad playing muted with a pause control. Each ticket ends with its price line from pricing.ts and a link to its page.
5. Work wall, "Jobs on the board": a horizontal scroll-snap row. OJ Exterior Care site, OJ Exterior Care ad, OJ Essentials store, this site, then six showcase builds (pressure washing, HVAC, roofing, plumbing, landscaping, electrical). Every showcase card carries the label "Showcase build". Each opens the live site.
6. Proof, "From our own crew": OJ Exterior Care 5.0 stars, 21 Google reviews, three quotes labelled "Google review of OJ Exterior Care"; one real before/after slider; the founders' photo (real, supplied by Oscar).
7. How it works: four steps, a real sequence: 15-minute call; we build it; it goes live; you see every call.
8. Pricing as an estimate sheet: one sheet with line items and leader dots, read from pricing.ts, the terms line ("Month to month, 30 days' notice"), the current offer if Oscar sets one, and a link to /packages.
9. Questions: the current home FAQ plus "Why not a $49 app?", answered with claims Oscar confirms.
10. Request a call: the form is a blank work order. Fields: Name, Business, Phone (type tel, inputmode tel), Trade (select), Best time to call. Posts to the same booking function /book uses. Success state: the ticket gets stamped REQUEST RECEIVED.
11. Footer: navy, mark, links.

Phones: the sticky header keeps the call button and Request on screen at every width (no separate bottom bar; decided 2026-12-08 while building, revisit with analytics).

## 7. Other pages

- /ai-receptionist, /websites, /commercials: rebuilt on ServiceLayout in the new system: a hero with that service's ticket over its real product (call player, site screenshots, the ad), the product demo, the estimate sheet for that service, its FAQ, the request form.
- /packages: estimate-sheet styling; founding block removed.
- Trade pages ([trade].astro, 11 trades): the trade's example calls as tickets (the trade data moves out of day-on-the-line.js into a shared data file that the story still reads), trade FAQ with FAQPage schema, about 600 unique words each.
- /about: real founders photo and the OJ Exterior Care story.
- /book: keeps its role; restyled as the blank work order.
- /llms.txt and /pricing.md: generated at build from pricing.ts.

## 8. Imagery

- No generated or stock scene photos are needed: the story is the hero.
- Real photos only: OJ Exterior Care jobs (7 in src/assets/photos), the founders photo Oscar supplies, screenshots of sites we built, the OJ Exterior Care ad. Each carries its origin tag.
- Delivery: astro:assets, AVIF and WebP, reserved aspect ratios, lazy below the story, nothing preloaded but what the story already loads.

## 9. Honesty changes

- Remove FOUNDING from src/data/pricing.ts and its block on /packages.
- Replace "Fictional example" and "Made-up caller" labels with "Example call" across the site; the story's line becomes "Example calls." (calls-and-data keeps its full legal wording).
- Build check: no page may contain "founding", "spots open", "first 3 clients" or "first three clients".

## 10. Measurement

GA4 and Search Console (IDs from Oscar) go live before the redesign ships, so the old and new homepages can be compared on calls and requests per visit.

## 11. Left to the builder

Exact spacing values inside the 8px scale, icon choices (one stroke icon set), breakpoints beyond 390 / 768 / 1280 / 1440, carousel arrow styling, the stamp's ink texture.
