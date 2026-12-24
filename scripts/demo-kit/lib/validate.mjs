// The gate. Reads the finished page the way a visitor and a skeptic would, and lists everything wrong with it.
// It works out what the page may say from the brief again, on its own. It does not trust the page or the design that drew it.
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, extname } from "node:path";
import sharp from "sharp";
import { readLead, PRIVATE } from "./brief.mjs";
import { nameOf } from "./photos.mjs";
import { UI, slots, say, allLines } from "./copy.mjs";
import { rgb } from "./colour.mjs";

const REPO = fileURLToPath(new URL("../../../", import.meta.url));
export const ORIGIN = "https://demo.test";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain" };
const plain = s => String(s).normalize("NFKC").toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[^\p{L}\p{N}'%$#+&@./-]+/gu, " ").replace(/(^|\s)[.'/-]+|[.'/-]+(?=\s|$)/g, " ").replace(/\s+/g, " ").trim();
const digits = s => String(s).replace(/\D/g, "");
const short = s => `"${s.length > 80 ? s.slice(0, 80) + "..." : s}"`;
// Words that promise something. Only allowed when the owner's own words use them.
export const CLAIMS = /\b(licen[sc]ed|insured|bonded|certified|accredited|guarantee\w*|warrant\w*|free|cheap\w*|affordable|low(?:est)? price\w*|discount\w*|best|top[- ]rated|number one|#1|award\w*|trusted|experienced|experts?|professionals?|family[- ]owned|locally[- ]owned|veteran\w*|same[- ]day|next[- ]day|24\/7|emergency|satisf\w*|eco[- ]friendly|years?|since|thousands|hundreds|dozens|happy customers|five[- ]star|5[- ]star)\b/gi;
const BANNED = /—|–|\b(leverag\w*|seamless\w*|cutting[- ]edge|revolutioni[sz]\w*|game[- ]changer|unlock\w*|elevat\w*|supercharg\w*)\b|in today's fast-paced world/i;

/** Serve the staged folder to Chrome on a made-up address, and catch anything the page tries to send or load from outside. */
export async function serve(context, root, log) {
  await context.route("**/*", route => {
    const req = route.request(), url = new URL(req.url());
    if (url.protocol === "data:" || url.protocol === "blob:") return route.continue();
    if (url.origin !== ORIGIN) { log.outside.push(url.href); return route.abort(); }
    if (req.method() !== "GET") { log.sent.push(`${req.method()} ${url.pathname}`); return route.abort(); }
    if (url.pathname === "/count.js") return route.fulfill({ contentType: "text/javascript", body: "" });
    const p = decodeURIComponent(url.pathname), file = [join(root, p), join(root, p + ".html")].find(f => existsSync(f) && statSync(f).isFile());
    if (!file) { log.missing.push(p); return route.fulfill({ status: 404, body: "" }); }
    return route.fulfill({ contentType: TYPES[extname(file)] ?? "application/octet-stream", body: readFileSync(file) });
  });
}

/** 1. Rules already written down in scripts/verify-site.mjs. Lifted from that file and run as they are, so they can't drift apart. */
export function siteRules(root) {
  const src = readFileSync(join(REPO, "scripts/verify-site.mjs"), "utf8").replace(/\r\n/g, "\n"), bad = [];
  const demos = src.match(/^for \(const file of readdirSync\(join\(root, "for"\)\)[\s\S]*?^}$/m)?.[0], sitemap = src.match(/^assert\.doesNotMatch\(readFileSync\(join\(root, "sitemap-0\.xml"\), "utf8"\), \/\\\/for.*$/m)?.[0];
  const count = src.match(/^const pages = readdirSync\(root[\s\S]*?^for \(const file of pages\).*$/m)?.[0];
  if (!demos || !sitemap || !count) return ["Could not find the demo rules in scripts/verify-site.mjs. They moved, so lib/validate.mjs needs updating before any demo can pass."];
  for (const code of [sitemap, demos, count]) try { new Function("assert", "readFileSync", "existsSync", "readdirSync", "join", "root", code)(assert, readFileSync, existsSync, readdirSync, join, root); } catch (e) { bad.push(`verify-site rule: ${String(e.message).split("\n")[0]}`); }
  return bad;
}

/** 2. What this page is allowed to say. */
export function allowedFrom({ brief, facts = "", photoNames = [] }) {
  const lead = readLead(brief, facts), { biz } = lead, raw = plain(`${brief}\n${facts}`), rawDigits = digits(`${brief}\n${facts}`), bad = [];
  const v = slots(biz), given = [biz.name, biz.town, biz.place, biz.owner, biz.email, biz.areaPhrase, biz.headline, biz.intro, ...biz.services.map(s => s.name), ...biz.area, ...biz.reviews.flatMap(r => [r.text, r.name, r.source]), ...biz.facts].filter(Boolean);
  // Every fact we read has to be there, word for word, in what we were given.
  for (const f of given) if (!raw.includes(plain(f)) && !plain(f).split(" ").every(w => raw.includes(w))) bad.push(`Fact not in the brief or facts file: ${short(f)}`);
  if (biz.phone && !rawDigits.includes(biz.phone.digits.slice(-10))) bad.push(`Phone not in the input: ${biz.phone.show}`);
  for (const n of [biz.rating?.score, biz.rating?.count, biz.since].filter(Boolean)) if (!raw.includes(String(n).replace(/\.0$/, ""))) bad.push(`Number not in the input: ${n}`);
  const labels = [...new Set(photoNames.map(f => nameOf(f).label).filter(Boolean))], ok = new Set();
  const add = s => s && ok.add(plain(s));
  given.forEach(add); add(biz.about); add(biz.phone?.show); biz.hours.forEach(add); labels.forEach(add); add(biz.area.join(", ")); add(biz.tradeLabel); add([biz.tradeLabel, biz.place].filter(Boolean).join(", "));
  const slotSets = [v, ...(labels.length ? labels.map(label => ({ ...v, label })) : []), ...biz.reviews.filter(r => r.source).map(r => ({ ...v, source: r.source }))];
  for (const line of allLines()) for (const set of slotSets) { const s = say(line, set); if (s) { add(s); s.split(/(?<=[.?!])\s+/).forEach(add); } }
  for (let n = 1; n < 100; n++) { add(say(UI.countLine, { n })); add(say(UI.addCount, { n })); add(String(n)); }
  add(biz.name.match(/[A-Za-z0-9]/)?.[0]);
  return { lead, biz, v, ok, raw, rawDigits, bad, parts: [plain(biz.name), plain(biz.headline)].filter(Boolean) };
}
function checkWords(texts, may) {
  const bad = new Set();
  for (const { text, where } of texts) {
    const t = plain(text); if (!/[\p{L}\p{N}]/u.test(t)) continue;
    if (BANNED.test(text) && !may.biz.reviews.some(r => plain(r.text).includes(t))) bad.add(`House style: ${short(text)} (${where})`);
    const fine = x => may.ok.has(x) || may.parts.some(p => ` ${p} `.includes(` ${x} `));
    if (!fine(t) && !text.split(/(?<=[.?!])\s+/).every(x => fine(plain(x)))) { bad.add(`Not in the input or our approved lines: ${short(text)} (${where})`); continue; }
    for (const m of text.matchAll(CLAIMS)) if (!may.raw.includes(m[0].toLowerCase())) bad.add(`A claim nobody gave us, "${m[0]}": ${short(text)} (${where})`);
  }
  return [...bad];
}
/** Notes about the owner are for steering the design. A run of six words from them on the page is a leak. */
function leaks(all, may) {
  const page = ` ${plain(all)} `, shown = plain([...may.ok].join(" | ")), bad = [];
  for (const k of PRIVATE) for (const line of [may.biz[k]].flat().filter(Boolean)) {
    const w = plain(line).split(" "), n = k === "site" ? 1 : 6;
    for (let i = 0; i + n <= w.length; i++) { const run = w.slice(i, i + n).join(" "); if (page.includes(` ${run} `) && !shown.includes(run)) { bad.push(`Private note on the page (${k}): "${run}"`); break; } }
  }
  return bad;
}

/** Runs in the page: every piece of text a visitor can see, with where it sits and how it is drawn. */
const LOOK = () => {
  const out = [], W = document.documentElement.clientWidth, name = el => el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/)[0] : "");
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walk.nextNode());) {
    const el = node.parentElement, text = node.data.replace(/\s+/g, " ").trim();
    if (!text || el.closest("script,style,noscript,[data-sent][hidden]")) continue;
    const s = getComputedStyle(el), clip = [el, el.parentElement].find(x => /text/.test(getComputedStyle(x).webkitBackgroundClip)), deco = !!el.closest("[aria-hidden=true]"), r = document.createRange(); r.selectNodeContents(node);
    const rects = [...r.getClientRects()].filter(q => q.width > 1 && q.height > 1).map(q => ({ x: q.x + scrollX, y: q.y + scrollY, w: q.width, h: q.height }));
    if (clip) clip.dataset.clip = "";
    let shown = rects.length > 0 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }), cut = "", fixed = false;
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
      const t = getComputedStyle(a);
      if (t.position === "fixed") fixed = true;
      if (/inset\(50%/.test(t.clipPath)) shown = false;
      if (a !== document.body && shown && /hidden|clip/.test(t.overflowX + t.overflowY)) { const b = a.getBoundingClientRect(); for (const q of rects) if (q.x < b.x + scrollX - 2 || q.x + q.w > b.right + scrollX + 2 || q.y + q.h * 0.82 > b.bottom + scrollY + 2 || q.y + q.h * 0.2 < b.top + scrollY - 2) cut = name(a); }
    }
    out.push({ text, at: name(el), rects, shown, cut, deco, fixed, size: parseFloat(s.fontSize), weight: +s.fontWeight, colour: clip ? s.color : s.webkitTextFillColor || s.color, wide: rects.some(q => q.x < -1 || q.x + q.w > W + 1), dock: !!el.closest(".dock"), tap: el.closest(".btn,.dock a,.big-call a,.picks label,.top-call,.switch button")?.getBoundingClientRect().height ?? 0 });
  }
  return { texts: out, width: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), W, H: document.documentElement.scrollHeight };
};
const attrs = () => [...document.querySelectorAll("[alt],[title],[aria-label],[placeholder],input[value]")].flatMap(e => ["alt", "title", "aria-label", "placeholder", "value"].filter(a => e.getAttribute(a) && !(a === "value" && e.type === "range")).map(a => ({ text: e.getAttribute(a), where: a })))
  .concat([...document.querySelectorAll("noscript,[data-sent] p,[data-sent] button")].map(e => ({ text: e.tagName === "NOSCRIPT" ? e.textContent.replace(/<[^>]+>/g, "") : e.textContent, where: "form" })))
  .concat([...document.querySelectorAll('meta[name=description],meta[property^="og:"],meta[name^="twitter:"]')].filter(m => !/^(website|summary_large_image|image\/jpeg|\d+|https:\/\/ojsolutions\.org\/for\/\S+)$/.test(m.content)).map(m => ({ text: m.content, where: m.getAttribute("property") ?? m.name })), { text: document.title, where: "title" });

/** Read the real pixels behind each piece of text, so a photo, a stripe or a drawing under it counts too. */
const lumOf = (r, g, b) => { const f = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const NOTEXT = "*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;caret-color:transparent!important;transition:none!important}::placeholder{color:transparent!important}[data-clip]{background:none!important}";
async function contrastOf(buf, texts, label, drawn) {
  const [{ data, info }, full] = await Promise.all([sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true }), drawn && sharp(drawn).removeAlpha().raw().toBuffer()]), bad = [];
  // With and without lettering, the two pictures should differ all along each word. Where they don't, something is on top of it.
  if (full) for (const t of texts) for (const q of t.rects) {
    if (q.w < q.h * 1.5) continue;
    const step = q.h * 1.5, parts = Math.floor(q.w / step); let hidden = 0;
    for (let k = 0; k < parts; k++) { let diff = 0; for (let y = Math.round(q.y + q.h * 0.15); y < Math.min(info.height, q.y + q.h * 0.9); y++) for (let x = Math.round(q.x + k * step); x < Math.min(info.width, q.x + (k + 1) * step); x++) { const i = (y * info.width + x) * 3; if (Math.abs(data[i] - full[i]) + Math.abs(data[i + 1] - full[i + 1]) + Math.abs(data[i + 2] - full[i + 2]) > 60) diff++; } if (diff < q.h * 0.25) hidden++; }
    if (hidden) { bad.push(`Something covers part of ${short(t.text)} (${t.at}) at ${label}`); break; }
  }
  for (const t of texts) {
    const c = t.colour.match(/[\d.]+/g)?.map(Number); if (!c || c.length > 3 && c[3] < 0.05) { bad.push(`Text you can't see: ${short(t.text)} at ${label}`); continue; }
    const L = lumOf(...c), need = t.size >= 24 || t.size >= 18.6 && t.weight >= 700 ? 3 : 4.5; let n = 0, low = 0, worst = 99;
    for (const q of t.rects) for (let y = Math.max(0, Math.round(q.y + q.h * 0.18)); y < Math.min(info.height, q.y + q.h * 0.86); y += 2) for (let x = Math.max(0, Math.round(q.x)); x < Math.min(info.width, q.x + q.w); x += 2) {
      const i = (y * info.width + x) * 3, M = lumOf(data[i], data[i + 1], data[i + 2]), k = (Math.max(L, M) + 0.05) / (Math.min(L, M) + 0.05);
      n++; if (k < need) { low++; worst = Math.min(worst, k); }
    }
    if (n && low / n > 0.06) bad.push(`Low contrast ${worst.toFixed(1)} to 1 on ${Math.round(low / n * 100)}% of ${short(t.text)} (${t.at}) at ${label}, needs ${need}`);
  }
  return bad;
}
const overlaps = (texts, label) => {
  const bad = [], flat = texts.flatMap(t => t.rects.map(r => ({ ...r, y: r.y + r.h * 0.2, h: r.h * 0.6, t })));
  for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) { const a = flat[i], b = flat[j]; if (a.t === b.t) continue; const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (w > 3 && h > 3 && w * h > 0.12 * Math.min(a.w * a.h, b.w * b.h)) bad.push(`Text on top of text: ${short(a.t.text)} and ${short(b.t.text)} at ${label}`); }
  return bad;
};
const settle = page => page.evaluate(async () => { await document.fonts.ready; for (let y = 0; y < document.documentElement.scrollHeight; y += 900) { scrollTo({ top: y, behavior: "instant" }); await new Promise(r => setTimeout(r, 15)); } await Promise.all([...document.images].map(i => { i.loading = "eager"; i.decoding = "sync"; return Promise.race([i.decode().catch(() => 0), new Promise(r => setTimeout(r, 4000))]); })); scrollTo({ top: 0, behavior: "instant" }); });

/** 3. Look at the page in Chrome. shots: folder to keep screenshots in. */
export async function validate({ browser, root, slug, input, answer, widths = [375, 768, 1440], shots = "" }) {
  const bad = [...siteRules(root)], base = join(root, "for", slug), html = readFileSync(base + ".html", "utf8"), may = allowedFrom(input);
  bad.push(...may.bad);
  if (!/^[a-z0-9-]+-[a-z0-9]{6}$/.test(slug)) bad.push(`Address must end in 6 random characters: ${slug}`);
  for (const [re, why] of [[/localStorage|sessionStorage|document\.cookie|indexedDB/, "The page stores something in the browser"], [/WebSocket|EventSource|navigator\.send/, "The page could send something"], [/<iframe|<object|<embed/i, "The page embeds another page"]]) if (re.test(html)) bad.push(why);
  if (/<form(?![^>]*data-ask)/.test(html)) bad.push("A form that is not the demo form");
  if (/formaction=/i.test(html)) bad.push("A button that posts somewhere");
  if ((html.match(/count\.js/g) || []).length !== 1) bad.push("The /count.js script must be on the page exactly once");
  // The link card.
  const card = join(base, "preview.jpg");
  if (existsSync(card)) { const m = await sharp(card).metadata(), kb = statSync(card).size / 1024; if (m.width !== 1200 || m.height !== 630 || m.format !== "jpeg") bad.push(`Link card is ${m.width}x${m.height} ${m.format}, needs 1200x630 jpeg`); if (kb > 300) bad.push(`Link card is ${Math.round(kb)} KB. Over 300 some phones skip it`); if ((await sharp(card).stats()).entropy < 0.6) bad.push("Link card looks blank"); }
  else bad.push("Link card image is missing: preview.jpg");
  for (const f of readdirSync(base)) { const kb = statSync(join(base, f)).size / 1024; if (kb > 900) bad.push(`${f} is ${Math.round(kb)} KB, too heavy for a phone`); if (!html.includes(`/${f}`) && !/preview\.jpg|licences/.test(f)) bad.push(`${f} is not used on the page`); }

  const log = { outside: [], sent: [], missing: [], errors: [] }, open = async (o, js = true) => { const c = await browser.newContext({ viewport: { width: o, height: o < 600 ? 812 : o < 1000 ? 1024 : 900 }, reducedMotion: "reduce", javaScriptEnabled: js }); c.setDefaultTimeout(20000); await serve(c, root, log); const p = await c.newPage(); p.on("pageerror", e => log.errors.push(String(e).split("\n")[0])); await p.goto(`${ORIGIN}/for/${slug}`); return p; };

  await Promise.all([
    ...widths.map(async w => {
      const p = await open(w), at = `${w} wide`; await settle(p);
      const view = await p.evaluate(LOOK), seen = view.texts.filter(t => t.shown), real = seen.filter(t => !t.deco && !t.dock);
      if (view.width > view.W + 1) bad.push(`Page is wider than the screen at ${at}: ${view.width}`);
      for (const t of seen) { if (t.wide && !t.deco) bad.push(`Text runs off the screen at ${at}: ${short(t.text)}`); if (t.cut) bad.push(`Text is cut off at ${at}: ${short(t.text)} (inside ${t.cut})`); }
      if (w < 600) for (const t of real) { if (t.size < 13) bad.push(`Text too small on a phone, ${t.size}px: ${short(t.text)}`); if (t.tap && t.tap < 43.5) bad.push(`Too small to tap, ${Math.round(t.tap)}px: ${short(t.text)}`); }
      bad.push(...overlaps(real, at));
      const label = real.find(t => /demo by OJ Solutions/.test(t.text) && t.rects[0].y < 200);
      if (!label) bad.push(`No "demo by OJ Solutions" label a visitor can see at ${at}`);
      if (w === widths[0]) { bad.push(...checkWords([...view.texts.map(t => ({ text: t.text, where: t.at })), ...await p.evaluate(attrs)], may)); bad.push(...leaks(await p.evaluate(() => document.documentElement.textContent), may)); }
      // The screen people land on has to answer the problem in the brief.
      const hero = await p.evaluate(want => { const h = document.querySelector("[data-hero]"), a = document.querySelector(`[data-answers="${want}"]`), r = a?.getBoundingClientRect(); return { h1: document.querySelectorAll("h1").length, inHero: !!h?.querySelector("h1"), has: !!a, inside: !!h?.contains(a), top: r ? r.top / innerHeight : 0, size: r ? r.width * r.height : 0, lang: document.documentElement.lang, main: !!document.querySelector("main#main"), tel: [...document.querySelectorAll('a[href^="tel:"]')].map(x => x.getAttribute("href")), quote: !!document.querySelector("#quote [data-ask], #quote[data-ask]"), broken: [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute("src")), bare: [...document.images].filter(i => !i.hasAttribute("alt")).length, heads: [...document.querySelectorAll("h1,h2,h3")].filter(x => !x.textContent.trim()).length, naked: [...document.querySelectorAll("section")].filter(x => x.offsetHeight > 0 && !x.innerText.trim() && !x.querySelector("img")).length }; }, answer);
      if (hero.h1 !== 1 || !hero.inHero) bad.push("The page needs one h1, in the hero");
      if (["quote", "call", "photos", "reviews", "services", "area"].includes(answer)) { if (!hero.has || !hero.inside || hero.size < 100) bad.push(`The hero does not answer the problem to fix (${answer}) at ${at}`); else if (hero.top > (w < 600 ? 1.05 : 0.95)) bad.push(`The answer to the problem to fix (${answer}) is below the first screen at ${at}`); }
      if (hero.lang !== "en" || !hero.main) bad.push("Missing page language or main landmark");
      if (!hero.quote) bad.push("No quote form where the quote buttons go");
      hero.broken.forEach(s => bad.push(`Broken image: ${s}`)); if (hero.bare) bad.push("An image has no alt text"); if (hero.heads) bad.push("An empty heading"); if (hero.naked) bad.push("An empty section");
      if (may.biz.phone ? !hero.tel.length || hero.tel.some(x => digits(x).slice(-10) !== may.biz.phone.digits.slice(-10)) : hero.tel.length) bad.push(may.biz.phone ? "Tap to call is missing or dials the wrong number" : "A call link with no phone number in the input");
      const drawn = await p.screenshot({ fullPage: true }); if (shots) writeFileSync(join(shots, `${w}.png`), drawn);
      // Now the same page with the lettering taken out, to read what is behind it.
      await p.addStyleTag({ content: NOTEXT }); await p.waitForTimeout(60);
      bad.push(...await contrastOf(await p.screenshot({ fullPage: true }), real.filter(t => !t.fixed), at, drawn));
      if (w < 600) { await p.evaluate(() => document.querySelector(".dock").classList.add("on")); await p.waitForTimeout(350); const d = (await p.evaluate(LOOK)).texts.filter(t => t.dock); const was = view.texts.filter(t => t.dock); d.forEach((t, i) => { t.colour = was[i]?.colour ?? t.colour; }); if (d.some(t => t.wide)) bad.push("The buttons at the bottom of the phone run off the screen"); bad.push(...await contrastOf(await p.screenshot(), d, "phone bottom bar")); }
      await p.context().close();
    }),
    // Fill the form in and press the button.
    (async () => {
      const p = await open(375); await p.waitForTimeout(150); log.sent.length = 0;
      const f = p.locator("[data-ask]").first(); await f.scrollIntoViewIfNeeded();
      await f.locator("[type=submit]").click(); const err = await p.locator(".err[role=alert]").first().textContent();
      if (!/phone/i.test(err ?? "")) bad.push("The form lets an empty phone number through");
      await f.locator("[name=where]").fill("1 Test St"); await f.locator("[name=who]").fill("Test"); await f.locator("[name=phone]").fill("555 555 0100"); if (await f.locator(".picks input").count()) await f.locator(".picks input").first().check();
      const before = p.url(); await f.locator("[type=submit]").click(); const done = p.locator("[data-sent]").first();
      if (!await done.isVisible() || !/demo/i.test(await done.innerText()) || !/nothing was sent/i.test(await done.innerText())) bad.push("After pressing the button the form does not say it is a demo and nothing was sent");
      if (p.url().split("#")[0] !== before.split("#")[0]) bad.push("Pressing the quote button leaves the page");
      const box = await p.evaluate(() => ({ w: document.documentElement.scrollWidth })); if (box.w > 376) bad.push("The page gets too wide after the form is sent");
      if (shots) await done.screenshot({ path: join(shots, "form.png") });
      await p.context().close();
    })(),
    // With JavaScript off the words must still be there, and the form must not post.
    (async () => {
      const p = await open(375, false), h = p.locator("h1"); if (!await h.isVisible()) bad.push("With JavaScript off the headline is gone");
      if (!await p.locator("[data-ask] [type=submit]").first().isDisabled()) bad.push("With JavaScript off the form could be submitted"); await p.context().close();
    })(),
    // And with motion on, everything has to end up where it should.
    (async () => {
      const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" }); await serve(c, root, log); const p = await c.newPage(); p.on("pageerror", e => log.errors.push(String(e).split("\n")[0])); await p.goto(`${ORIGIN}/for/${slug}`); await p.waitForTimeout(2200);
      const v = await p.evaluate(LOOK), h1 = v.texts.filter(t => t.at === "h1" || t.at === "span" && t.size > 50); if (!h1.some(t => t.shown && !t.wide)) bad.push("With motion on the headline does not settle on screen"); if (v.width > v.W + 1) bad.push(`With motion on the page is ${v.width} wide`);
      await c.close();
    })(),
  ]);
  log.outside.forEach(u => bad.push(`Loads something from outside: ${u}`)); log.sent.forEach(u => bad.push(`The page sent something: ${u}`)); log.missing.forEach(u => bad.push(`Missing file: ${u}`)); log.errors.forEach(u => bad.push(`Script error: ${u}`));
  return [...new Set(bad)];
}

/** Draw the link card, and hold it to the same rules. */
export async function drawCard({ browser, root, slug, cardHtml, input, icon }) {
  const log = { outside: [], sent: [], missing: [] }, c = await browser.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" }); await serve(c, root, log);
  await c.route(`${ORIGIN}/card`, r => r.fulfill({ contentType: "text/html; charset=utf-8", body: cardHtml })); const p = await c.newPage(); await p.goto(`${ORIGIN}/card`); await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode?.().catch(() => 0))); });
  const at = "link card", { texts } = await p.evaluate(LOOK), seen = texts.filter(t => t.shown && !t.deco), bad = [...checkWords(seen.map(t => ({ text: t.text, where: at })), allowedFrom(input)), ...overlaps(seen, at)];
  for (const t of seen) if (t.rects.some(r => r.x < 8 || r.x + r.w > 1194 || r.y < 4 || r.y + r.h * 0.8 > 628)) bad.push(`Text runs off the link card: ${short(t.text)}`);
  let q = 88, jpg; const png = await p.screenshot(); do { jpg = await sharp(png).jpeg({ quality: q, mozjpeg: true }).toBuffer(); q -= 8; } while (jpg.length > 290 * 1024 && q > 40);
  await p.addStyleTag({ content: NOTEXT }); bad.push(...await contrastOf(await p.screenshot(), seen, at, png)); log.missing.forEach(u => bad.push(`Missing file on the link card: ${u}`));
  await c.close(); return { jpg, bad };
}
