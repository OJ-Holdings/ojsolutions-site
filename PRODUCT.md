# Product

<!-- impeccable:product-schema 1 -->

Written 2026-12-08 from the repo, CLAUDE.md, CLAIMS.md and the founders' decisions in session. Facts marked (inferred) were not confirmed in a question round; correct them here.

## Platform

web

## Users

Owners of small trade and home-service businesses (pressure washing, roofing, HVAC, plumbing, landscaping and similar). Most arrive on a phone from a cold call, cold email, Instagram or Facebook DM, or a Facebook group post, checking in under a minute whether OJ Solutions is legit. Some arrive from Google. Each outreach message pitches one service and links to that service's page, so every service page must work alone as a landing page.

## Product Purpose

OJ Solutions sells three done-for-you services to those owners: an AI receptionist that answers calls and books estimates, phone-first websites, and video ads edited from the client's own clips. Success on the site is one action: the visitor books a call (/book) or calls the live AI demo line.

## Positioning

The founders, Jacob and Oscar, run a real exterior cleaning company, OJ Exterior Care. They built its website and its ads themselves, so they sell from the operator's side of the counter, not as an outside agency. The site itself is the portfolio for the website service. Done-for-you and month to month, against DIY apps the owner has to set up alone. (inferred: "done-for-you vs DIY" as the main contrast)

## Operating Context

- Visitors read on a phone first, often between jobs. Lighthouse 95+ on mobile is a standing target.
- The AI demo line is tel:+12629240951, shown as (262) 924-0951 (PHONE in `src/config.ts`). The old line (262) 401-0826 is dead; never show it. Whether it answers today depends on the replacement voice platform (Retell) going live.
- Prices live only in src/data/pricing.ts.

## Capabilities and Constraints

- AI receptionist: answers, captures name, address, service and timeframe, books on-site estimates, identifies itself as AI. No texting promises (no text-back, review or follow-up texts) until an A2P-registered texting platform is live.
- Websites: built for phones first, click-to-call and booking built in.
- Video ads: OJ edits the client's clips. Never imply OJ films on location.
- No location focus anywhere: no city, region or street names.
- OJ Exterior Care's phone line has no AI on it. Nothing may claim it does until its own AI line is live.
- Example calls on the site are fictional and must be labelled as examples.

## Brand Commitments

- Name: OJ Solutions. Logo: the OJ mark (src/assets/brand/oj-mark.png).
- Brand colours: navy #0B1F3A and gold #C4A452 (logo colours). How they are used may change in a redesign; the pair stays.
- Voice: plain, direct, owner to owner. Short sentences. No hype, no exclamation marks, no em dashes.

## Evidence on Hand

- OJ Exterior Care: 21 Google reviews at 5.0 (reviews of the cleaning company, always labelled as such).
- Real OJ Exterior Care before and after photos: src/assets/photos/ (siding, house wash, steps).
- OJ Exterior Care's website and commercial; the OJ Solutions site itself; the OJ Essentials store.
- A 3:42 recording of a demo call (public/audio/demo-call.mp3).
- Absent, never to be invented: OJ Solutions client testimonials, client logos, client results or revenue numbers. Do not announce their absence on the site either (no "first 3 clients", no "spots open" counters).

## Product Principles

1. Show the work instead of describing it: a call you can hear, a site you can open, an ad you can watch.
2. Every claim on the page is true today. What is not true yet stays off the page.
3. One action per page: book a call, or call the demo line.
4. The phone is the main screen.

## Accessibility & Inclusion

WCAG AA contrast, visible focus states, alt text. Every animation respects prefers-reduced-motion and every animated section has a static version for phones, reduced motion and no JavaScript.
