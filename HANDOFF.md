# Video ads page handoff (WORK IN PROGRESS, 2026-12-25)

Branch `feat/video-ads-v2`. Not merged, not deployed, nothing posted. No pull request is open. This repo is public, so keep customer details out of this file.

## Done

- `/commercials` rebuilt around playable samples (`1b5d818`), claims corrected (`8c3a5c7`), all sample ads rebuilt (`9b0e3e8`): dirty-first washed reveals, bigger timed text, the washed logo ending, "Get a free quote" and the website, a different song per ad, 720x1280.
- Main ad made in three styles: A "Washed in" (on the page now), B "Just add water", C "Let it run".
- Review page and reusable motion kit built (paths below). The kit example was run in preview with both brands.
- On `9b0e3e8`: `npm run build` passed and the Vercel preview built. `npm run check` had 0 errors; one image was swapped after it. The 42 browser checks passed three runs in a row, after one run where the two "hero plays muted" checks failed on a busy PC. `scripts/verify-count.mjs` passed 8 of 10 runs; its hidden-tab timing check is the one that failed, on pages this branch does not change. The other three verify scripts passed.

## Half done

- No code or video is half finished. The branch is waiting for the main ad choice and founder approval.
- Not checked: sound by ear, normal-speed viewing (ads were checked as frames, five a second), a real iPhone, Safari, the Instagram and Facebook in-app browsers, Lighthouse. Six ads were compared with the studied videos before the last fixes, not after.

## Exact next step (updated 2026-12-26)

Jacob rewatches every ad on the page and approves or rejects each one. He had picked style A as the main ad and then asked to see them all again. The page uses A.

- If A stays: no video change is needed.
- If B or C: the two other openings (`hook-question.mp4`, `hook-offer.mp4`) share the body of A, and `HOOK_LENGTH` (12) and `HOOK_ENDS` (3) in `src/data/ad-samples.ts` match it. B is 12 seconds and C is 14. Rebuild openings 2 and 3 on the chosen style with the kit scripts, export all three with their posters to `public/media/ads`, and update those two values.
- The first line under the headline now says "any business" instead of only pressure washing and window cleaning, because the brand is not tied to one trade.

## Waiting on Jacob or Oscar

1. Approve every ad on the page, main ad included (recommended main ad: A).
2. Approve water, foam, tools and window soap being added in the edit over real before and after photos.
3. Confirm the person in profile in the funny ad, about 5 to 6 seconds in, is a founder.
4. Approve the review ad: the jobs shown may not be that reviewer's job. The Google rating read 5.0 on 2026-12-24.
5. Fix the posts scheduled for December 27, December 29 and January 1, which still carry old claims. The Exterior Care website may too. Neither was touched.
6. Swap or drop the price and seasonal ads after February 28, 2027.
7. Approve the merge. Merging to `main` deploys the site.

## Only on Jacob's laptop (not in GitHub)

- `C:\OJ Media\_exterior-motion-kit` (374 MB): the kit, its guide `README.md`, the ad scripts, songs and before and after photos.
- `C:\OJ Media\_exterior-motion-kit\ads\finished`: the 14 full-quality ads, 17 to 30 MB each. Styles B and C are not in GitHub in any size.
- `C:\OJ Media\_exterior-motion-kit\ads\page-tools`: the web export, browser test, screenshot and review page scripts. They still point at a temp folder, so fix the paths at the top before running them.
- `C:\Users\jacob\Desktop\video-ads-page-review\index.html` (62 MB folder): the review page.

Smaller web versions of style A, its two other openings and the nine samples are in GitHub under `public/media/ads`.

---

# Launch-polish handoff

Branch `launch-polish` (from `main` after Oscar's 160 commits). Nothing is pushed. Dev server: `.claude/launch.json` config `dev-3002` (localhost:3002). Everything Jacob asked for in the launch-polish round is done and committed. What's below is the record plus the open questions.

## Session rules (from Jacob)

- Pricing is settled with Oscar. `CLAUDE.md`'s "Approved update" block now matches the site and `src/data/pricing.ts`, which stays the source of truth for every price. Follow `CLAUDE.md`.
- No review, audit, critique or verification subagents. No Lighthouse. Build subagents are fine (cheap model, max 2).
- Flat navy and gold, no gradients, glows or drop shadows. Every animation respects prefers-reduced-motion. No em dashes in any copy. All prices come from `src/data/pricing.ts`.
- Commit after each page. Don't push or deploy.
- Skills: impeccable and scroll-craft are linked in `.claude/skills` (same way as the GSAP skills) but have `disable-model-invocation`, so read their files directly. Don't run impeccable's launcher (it downloads a binary). GSAP is allowed on service pages for this work.

## Done (committed)

- `204b706` Sitewide positioning, `pricing.ts`, new homepage, /services cards.
- `a2db05c` /ai-receptionist rebuilt.
- `7dacef2` /websites rebuilt (build agent).
- `8313f83` Address blurred in both v2 commercial cuts and both v1 fallbacks, only for the frames it shows (v2 hero30 about 0:19 to 0:28, v2 cut15 about 0:12 to 0:13.5). Audio stream-copied.
- `273d12c` /commercials rebuilt as an editing suite (components in `src/components/commercials/`, frames and clip crops in `src/assets/commercials/`). The pinned GSAP timeline lives in `ClipsToAd.astro` + `clips-to-ad.ts`; phones, reduced motion and no-JS get a static four-step version.
- `aaed229` /about hero copy covers all three services.
- CLAUDE.md's Approved update block rewritten for the settled prices and three equal services; the /websites phone mockup shows (262) 515-3083 instead of a made-up 555 number.

## Open questions for Jacob

- `public/media/commercial-loop.mp4` (no page uses it) still shows the street address. Delete it or blur it.
- The commercial's audio says the address out loud; the spec kept audio untouched.
- `WEBSITE_EXAMPLES` in `src/config.ts` no longer feeds any page.
- `SHOOT_AREA` and `FAQ_ANSWERS.commercials*` in `src/config.ts` are no longer read by any page; left in place.
- `DESIGN.md`, and the Motion line further down `CLAUDE.md`, still say GSAP is homepage only; the Approved update block overrides that.
- `AGENTS.md` and `.claude/launch.json` changes predate this work and are not committed.

## Screenshot recipe

`npm run build`, start `prod-preview-3003`, measure page height in the browser pane, then headless Chrome with forward-slash Windows paths: `chrome.exe --headless=new --disable-gpu --hide-scrollbars --user-data-dir=C:/.../prof --force-prefers-reduced-motion --window-size=1440,<height> --virtual-time-budget=9000 --screenshot=C:/.../out.png <url>`. For 390 wide, screenshot a wrapper page with a 390px iframe at window width 600 and crop with ffmpeg. The body is `min-h-dvh`, so the window height must match the page height. Headless virtual time does not reliably capture a scrubbed ScrollTrigger state; check those in the browser pane.
