# Packages page design (approved by Oscar, 2026-12-03)

## Intent
Owners arriving from DMs and email see what to buy, with real prices, in one place, so more of them request a call without back-and-forth.

## Goals
- New /packages page: 3 tiers, add-ons with "from" prices, packs by trade, free Missed-Call Audit, founding offer, terms.
- Linked from the header nav, the homepage and /services. Trade pages link to their pack.
- Every price comes from `src/data/pricing.ts`.

## Non-goals
- No changes to existing service pages' content or URLs (outreach links point at them).
- Standalone missed-call text-back is not offered yet (needs a paid GoHighLevel plan).
- Later ideas (bid builder, hiring kit, crew videos, maintenance plans, owner dashboard) stay off the site.

## Anti-goals
- No invented results, reviews or client claims. No em dashes. No new colors or fonts.

## Approaches
1. New /packages page, existing pages kept (picked: keeps outreach links working, one source of prices).
2. Turn /services into packages (rejected: loses the simple overview).
3. Tiers on each service page (rejected: duplicates prices, muddles one-service outreach).

## Decisions (Oscar)
- Terms: month to month with 30 days' notice on everything except the $197/mo website plan (12-month minimum).
- Founding offer: first 3 clients get the setup fee waived in exchange for a written testimonial and permission to share results.
- Seasonal pause: up to 3 months a year at $49/mo.
- Prices shown publicly.
- Tiers: Get Found ($1,497 or $197/mo), Never Miss a Call ($497/mo + $497 setup), Full Growth System ($797/mo + $497 setup: receptionist, website hosted and edited while on the plan, review engine, 2 video ads a month).
- Add-ons: Google profile tune-up $297 once; review engine $97/mo; quote follow-up $97/mo; website chat $97/mo; Spanish-language line +$97/mo; instant quote calculator from $497 once; past-customer campaign from $497; job-photo content from $297/mo; video ads $297 / $497 per month.
- Packs: HVAC and plumbing (Winter Emergency Line), gyms (January Rush), salons and barbers (Rebook), exterior cleaning and landscaping (Spring Launch Kit), roofing and snow removal (Storm-Day Line). Each pack maps to a tier; no separate price.

## Left to the builder
Layout details within the brand rules; copy wording within the writing rules; rules-file update recording the approvals.
- My call: the Full Growth System website is hosted and edited while the client is on the plan; ownership on cancel is settled on the call (TODO for founders), not promised on the page.
