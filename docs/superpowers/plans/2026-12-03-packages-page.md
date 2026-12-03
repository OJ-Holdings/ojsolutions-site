# Packages Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a /packages page with tiers, add-ons, trade packs, the free audit, the founding offer and terms, all priced from `src/data/pricing.ts`.

**Architecture:** New typed data (`PACKAGES`, `ADDONS`, `PACKS`, `TERMS`, `FOUNDING`) in `pricing.ts`; one static Astro page reads it; existing nav, homepage pricing, /services, trade pages and /book link to it.

**Tech Stack:** Astro 7, Tailwind 4, static output, Vercel.

**Spec:** docs/superpowers/specs/2026-12-03-packages-page-design.md

## Global Constraints
- Brand: navy, gold, white, muted, line only; flat; radius 8px max; existing fonts and utility classes.
- Copy: no em dashes; banned words per CLAUDE.md; no invented results, reviews or client claims; never "answers 100% of calls".
- Prices only from `pricing.ts`. Terms exactly as the spec's Decisions.
- No location names.

## Review Focus
- 375px phone width: tier cards and add-on rows stack, no horizontal scroll.
- `/book?service=audit` and `?service=packages` preselect a sensible option instead of falling back silently.
- Founding offer must not read as a guarantee of results.
- Full Growth website ownership must not be promised (TODO for founders).
- Header nav still fits at 340px wide.

---

### Task 1: Package data
**Files:** Modify `src/data/pricing.ts`
**Produces:** `PACKAGES: {key,name,for,price,priceNote,term,items[],service?}[]`, `ADDONS: {name,price,unit,note}[]`, `PACKS: {name,trades,tier,pitch,tradeSlugs[]}[]`, `TERMS: string[]`, `FOUNDING: {spots,offer,ask}`.
- [ ] Add data with the spec's exact prices; tier prices reuse `PRICING` values.
- [ ] `npx astro check` passes.

### Task 2: /packages page
**Files:** Create `src/pages/packages.astro`
- [ ] Sections: navy hero + founding strip; tiers; add-ons list; packs by trade; free Missed-Call Audit; terms; final CTA (BookButton).
- [ ] Book links: tiers -> `/book?service=packages`, audit -> `/book?service=audit`.
- [ ] `npm run build` passes; page renders at 375 and 1280 with no horizontal scroll.

### Task 3: Links in
**Files:** Modify `src/components/Header.astro`, `src/components/home/SimplePricing.astro`, `src/pages/services.astro`, `src/pages/[trade].astro`, `src/pages/book.astro`
- [ ] Header menu: "Packages and pricing" item after "All services".
- [ ] Homepage pricing and /services: link to /packages.
- [ ] Trade pages: link to their pack when one maps to the slug.
- [ ] /book: options "Packages" and "Free missed-call audit"; mapping for `packages` and `audit`.
- [ ] Build passes; header checked at 340px.

### Task 4: Rules and records
**Files:** Modify `CLAUDE.md`, `AGENTS.md`, `PLACEHOLDERS.md`
- [ ] Record approved terms, founding offer, seasonal pause and package prices in the approved-update block of both rules files.
- [ ] Add founders' TODO: Full Growth website ownership on cancel.
- [ ] Commit, push branch, open PR, report the Vercel preview link.
