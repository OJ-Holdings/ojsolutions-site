// Checks the visit counter (public/count.js) in a real Chrome, on the built site. Nothing reaches the internet:
// ojsolutions.org is answered from dist/, and what the counter would send is caught here.
// Run after `npm run build`: node scripts/verify-count.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { webcrypto } from "node:crypto";
import { chromium } from "playwright-core";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const SITE = "https://ojsolutions.org", LOCKED = "/for/review-neduv0", OPEN = "/for/the-bright-side-u12x9y";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const DESKTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36";
const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1";

// A locked demo of our own, sealed the same way, so the check never needs a real link's key.
const raw = webcrypto.getRandomValues(new Uint8Array(32)), iv = webcrypto.getRandomValues(new Uint8Array(12)), KEY = Buffer.from(raw).toString("base64url");
const aes = await webcrypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
const inside = '<!doctype html><title>Sample</title><body><a id="call" href="tel:+15555550100">Call us</a><a id="ours" href="https://ojsolutions.org/privacy">Ours</a><a id="away" href="https://away.example.com/">Away</a><div style="height:4000px"></div><p>End</p></body>';
const sealed = Buffer.concat([iv, Buffer.from(await webcrypto.subtle.encrypt({ name: "AES-GCM", iv }, aes, gzipSync(inside)))]).toString("base64");

const browser = await chromium.launch({ channel: "chrome", args: ["--disable-blink-features=AutomationControlled",
  // What a page sends as it closes can slip past the catch below. It must never reach the real database.
  "--host-resolver-rules=MAP *.supabase.co 127.0.0.1:9"] });
const wait = (page, ms) => page.waitForTimeout(ms);

/** One visitor. `sent` is every page view the counter sent, in order. */
async function visitor({ agent = DESKTOP, host = SITE, before, webdriver } = {}) {
  const context = await browser.newContext({ userAgent: agent, viewport: { width: 1200, height: 800 } }), sent = [], calls = [], errors = [];
  if (before) await context.addInitScript(before);
  if (webdriver) await context.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => true }));
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    // The booking forms ask for their open times (src/scripts/request.ts). That is not a visit.
    if (url.pathname.endsWith("/oj-solutions-consultations")) return route.fulfill({ json: { times: null }, headers: { "access-control-allow-origin": SITE } });
    if (url.hostname.endsWith("supabase.co")) {
      calls.push(route.request());
      sent.push(JSON.parse(route.request().postData()));
      return route.fulfill({ status: 204, headers: { "access-control-allow-origin": SITE, "set-cookie": "__test=1; Secure; SameSite=None; Path=/" } });
    }
    if (url.origin !== host) return route.abort();
    if (url.pathname === LOCKED + "/content.js") return route.fulfill({ contentType: "text/javascript", body: `window.sealedPreview=["${sealed}"]` });
    const at = [url.pathname, url.pathname + ".html", join(url.pathname, "index.html")].map(p => join(dist, decodeURIComponent(p))).find(p => existsSync(p) && statSync(p).isFile());
    return at ? route.fulfill({ contentType: TYPES[extname(at)] ?? "application/octet-stream", body: readFileSync(at) }) : route.fulfill({ status: 404, body: "" });
  });
  const page = await context.newPage();
  page.on("pageerror", e => errors.push(String(e)));
  const go = path => page.goto(host + path, { waitUntil: "load" });
  /** What a tab does when somebody leaves it: the last word on that page. */
  const leave = async () => { await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }); await wait(page, 150); };
  const back = () => page.evaluate(() => { delete document.visibilityState; document.dispatchEvent(new Event("visibilitychange")); });
  return { context, page, sent, calls, errors, go, leave, back };
}
const ids = sent => new Set(sent.map(s => s.i)).size;

const checks = {
  "counts after 2 seconds in view and not before, with no cookie and no address": async () => {
    const v = await visitor();
    // The page's own clock, so a busy computer does not change the answer.
    await v.context.clock.install({ time: 0 });
    await v.context.clock.pauseAt(1000);
    await v.go("/websites?src=ig&name=secret");
    await v.context.clock.runFor(1900);
    await new Promise(done => setTimeout(done, 300));
    assert.equal(v.sent.length, 0, "too early");
    await v.context.clock.runFor(200);
    await new Promise(done => setTimeout(done, 500));
    assert.equal(v.sent.length, 1);
    const [s] = v.sent;
    assert.deepEqual([s.s, s.p, s.f, s.m, s.a], ["solutions", "/websites", "ig", false, []]);
    assert.match(s.i, /^[0-9a-f-]{36}$/); assert.match(s.v, /^[0-9a-f-]{36}$/);
    assert.ok(s.t >= 2 && s.d > 0 && s.d <= 100);
    assert.ok(!JSON.stringify(v.sent).includes("secret"), "the query is not sent");
    assert.deepEqual(Object.keys(s).sort(), ["a", "c", "d", "f", "i", "m", "p", "s", "t", "v"]);
    assert.deepEqual(await v.context.cookies(), [], "no cookie, not even one the database offers");
    assert.equal(v.calls[0].headers()["content-type"]?.split(";")[0], "text/plain", "or the browser would ask first");
    assert.match(v.page.url(), /\?src=ig&name=secret$/, "other parts of the address stay");
  },
  "a hidden tab shown again is one view that got longer; the next page is the same visit": async () => {
    const v = await visitor({ agent: PHONE });
    await v.go("/");
    await wait(v.page, 2400);
    await v.leave();
    const had = v.sent.length;
    await wait(v.page, 1500);
    await v.back();
    await wait(v.page, 1300);
    await v.leave();
    assert.equal(ids(v.sent), 1);
    assert.ok(v.sent.length > had && v.sent.at(-1).t > v.sent[0].t && v.sent.at(-1).t <= 5, "time hidden is not time in view");
    assert.equal(v.sent[0].m, true);
    await v.go("/book");
    await wait(v.page, 2400);
    assert.equal(ids(v.sent), 2); assert.equal(new Set(v.sent.map(s => s.v)).size, 1);
    // Back brings the page as they left it, or loads it again. Either way it is the same visit.
    await v.page.goBack(); await wait(v.page, 2400);
    assert.equal(new Set(v.sent.map(s => s.v)).size, 1);
  },
  "a lead's own link names every page of the visit, and leaves the address bar": async () => {
    const v = await visitor();
    await v.go("/showcase/plumbing?to=a1b2c3d4&biz=x");
    assert.equal(new URL(v.page.url()).search, "?biz=x");
    await wait(v.page, 2400);
    await v.page.locator('a[href="#quote"]', { hasText: /quote/i }).first().click();
    await v.page.locator('a[href="#quote"]', { hasText: /^Call/ }).first().click();
    await v.leave();
    assert.equal(v.sent[0].c, "a1b2c3d4");
    assert.deepEqual([...v.sent.at(-1).a].sort(), ["in_demo_call", "in_demo_quote"]);
    await v.back();
    // Sent as the page closes, so it is written down on the page instead of caught on the way out.
    await v.page.evaluate(() => { const real = window.fetch; window.fetch = (u, o) => { localStorage.setItem("closing", o.body); return real(u, o); }; });
    await v.page.locator(".sc-note a").click();
    await v.page.waitForURL(SITE + "/#showcase");
    assert.ok(JSON.parse(await v.page.evaluate(() => localStorage.getItem("closing"))).a.includes("in_demo_back"));
    await wait(v.page, 2400);
    assert.deepEqual([v.sent.at(-1).p, v.sent.at(-1).c], ["/", "a1b2c3d4"]);
  },
  "a locked demo counts once it opens, keeps its key to itself, and counts what happens inside": async () => {
    const shut = await visitor();
    await shut.go(LOCKED);
    await wait(shut.page, 2600);
    await shut.leave();
    assert.equal(shut.sent.length, 0, "a locked page is not a look at the demo");
    const v = await visitor();
    await v.go(`${LOCKED}?to=a1b2c3d4#${KEY}`);
    assert.equal(v.page.url(), `${SITE}${LOCKED}#${KEY}`);
    const frame = v.page.frameLocator("iframe");
    await frame.locator("#call").waitFor();
    await wait(v.page, 2500);
    assert.equal(v.sent.length, 1);
    assert.ok(v.sent[0].d < 50);
    await frame.locator("#call").evaluate(a => { a.addEventListener("click", e => e.preventDefault()); a.click(); window.scrollTo(0, 99999); });
    await wait(v.page, 200);
    await v.leave();
    const last = v.sent.at(-1);
    assert.deepEqual([last.p, last.c, last.a, last.d], [LOCKED, "a1b2c3d4", ["in_demo_call"], 100]);
    assert.ok(!v.calls.some(c => (c.url() + c.postData() + JSON.stringify(c.headers())).includes(KEY)), "the key is never sent");
    assert.deepEqual(v.errors, []);
  },
  "a link pressed inside a locked demo does not stop its time or count it twice": async () => {
    for (const link of ["#ours", "#away"]) {
      const v = await visitor();
      await v.go(`${LOCKED}#${KEY}`);
      const from = Date.now();
      await v.page.frameLocator("iframe").locator(link).click();
      await wait(v.page, 5000);
      await v.leave();
      const real = (Date.now() - from) / 1000, { t } = v.sent.at(-1);
      assert.ok(t >= 4 && t <= real + 2, `${link}: ${t} s counted of ${real} s`);
      assert.deepEqual([v.errors, ids(v.sent)], [[], 1]);
    }
  },
  "our own buttons: Book, a tap to call, and an opened demo that is open to all": async () => {
    const v = await visitor();
    await v.go("/");
    await wait(v.page, 2300);
    await v.page.evaluate(() => { document.addEventListener("click", e => e.preventDefault()); document.querySelector("a[data-book]").click(); });
    await v.leave();
    assert.ok(v.sent.at(-1).a.includes("consultation_booking_click"));
    const d = await visitor();
    await d.go(OPEN);
    await wait(d.page, 2300);
    await d.page.evaluate(() => { document.addEventListener("click", e => e.preventDefault()); document.querySelector('a[href^="tel:"]').click(); });
    await d.leave();
    assert.deepEqual([d.sent.at(-1).p, d.sent.at(-1).a], [OPEN, ["in_demo_call"]], "their phone number is not our own call button");
  },
  "browser storage switched off: the page works and still counts": async () => {
    const v = await visitor({ before: () => { for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { get() { throw new DOMException("no", "SecurityError"); } }); } });
    await v.go("/showcase/roofing?to=a1b2c3d4");
    await wait(v.page, 2400);
    assert.deepEqual([v.sent.length, v.sent[0]?.c], [1, "a1b2c3d4"]);
    assert.deepEqual(v.errors.filter(e => !/SecurityError/.test(e) || /count/.test(e)), []);
    const us = await visitor({ before: () => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("no", "SecurityError"); } }) });
    await us.go("/showcase/roofing?us=1");
    await wait(us.page, 2400);
    assert.equal(us.sent.length, 0, "one of us, for this page at least");
  },
  "after ?us=1 this browser is never counted again": async () => {
    const v = await visitor();
    await v.go("/?us=1");
    assert.equal(v.page.url(), SITE + "/");
    await wait(v.page, 2300); await v.leave();
    await v.go("/showcase/hvac?to=a1b2c3d4");
    await wait(v.page, 2300); await v.leave();
    assert.equal(v.sent.length, 0);
  },
};
const silent = (name, how, path = "/showcase/hvac?to=a1b2c3d4") => { checks[name] = async () => {
  const v = await visitor(how);
  await v.go(path);
  await wait(v.page, 2400); await v.leave();
  assert.equal(v.sent.length, 0);
}; };
silent("never counts: somebody who asked not to be tracked", { before: () => Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true, configurable: true }) });
silent("never counts: a browser that is driven by a program", { webdriver: true });
silent("never counts: a robot that says so", { agent: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" });
silent("never counts: a copy of the site on another address", { host: "https://preview-site.vercel.app" });
checks["never counts: a demo shown inside our homepage"] = async () => {
  const v = await visitor();
  await v.go("/?us=0");
  await v.page.evaluate(() => { const f = document.createElement("iframe"); f.src = "/showcase/hvac"; f.style.cssText = "position:fixed;inset:0;width:800px;height:600px"; document.body.append(f); });
  await wait(v.page, 2800); await v.leave();
  assert.deepEqual([...new Set(v.sent.map(s => s.p))], ["/"]);
};

assert.ok(existsSync(join(dist, "count.js")), "count.js is not in the build");
assert.ok(gzipSync(readFileSync(join(dist, "count.js"))).length < 3072, "count.js must stay under 3 KB to download");
const only = process.argv[2];
let bad = 0;
await Promise.all(Object.entries(checks).filter(([name]) => !only || name.includes(only)).map(async ([name, run]) => {
  try { await run(); console.log("ok   " + name); } catch (error) { bad += 1; console.error("FAIL " + name + "\n     " + String(error.message).split("\n").slice(0, 12).join("\n     ")); }
}));
await browser.close();
if (bad) process.exit(1);
console.log("Visit counter checks passed.");
