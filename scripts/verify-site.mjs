// Build-output smoke checks for the standalone OJ Solutions website.
// Run after `npm run build`; no external service or customer data is required.
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
// The demo line can be switched off in src/config.ts (PHONE = ""); then no page may link it.
const lineOn = /export const PHONE: string = "[^"]+";/.test(readFileSync(fileURLToPath(new URL("../src/config.ts", import.meta.url)), "utf8"));
const demoLine = (page, message) => lineOn ? assert.match(page, /tel:\+12629240951/, message) : assert.doesNotMatch(page, /href="tel:|401-0826/, "Demo line is off but still shown");
const routes = [
  "index", "book", "services", "demo", "about", "ai-receptionist",
  "websites", "commercials", "calls-and-data",
  "ai-receptionist-for-pressure-washing", "ai-receptionist-for-hvac",
  "ai-receptionist-for-plumbing", "ai-receptionist-for-landscaping",
  "ai-receptionist-for-roofing", "ai-receptionist-for-auto-detailing",
];
const html = (path) => {
  const filename = join(root, path === "index" ? "index.html" : path + ".html");
  assert.ok(existsSync(filename), "Missing generated page: " + filename);
  const contents = readFileSync(filename, "utf8");
  assert.match(contents, /<title[^>]*>[^<]+<\/title>/i, path + " has no document title");
  assert.match(contents, /<main[^>]*\bid=["']main["']/i, path + " lacks a main landmark");
  return contents;
};
for (const path of routes) html(path);

const home = html("index");
assert.match(home, /We run[\s\S]{0,80}the front office\./, "Missing front-office opener");
assert.equal((home.match(/data-desk/g) || []).length, 3, "Opener must show three desks");
assert.match(home, /Big Shoulders Display/, "Display face not loaded");
assert.match(home, /Public Sans/, "Body face not loaded");
assert.doesNotMatch(home, /Inter Tight|Instrument Serif|JetBrains Mono|"Inter"/, "Old faces still shipped");
demoLine(home, "Missing live demo call link");
assert.match(home, /id=["']proof["'][\s\S]*?We run a service business too\./, "Missing operator proof section");
assert.match(home, /id=["']proof["'][\s\S]*?21 Google reviews[\s\S]*?Google review of OJ Exterior Care/, "Proof must attribute reviews to OJ Exterior Care");
assert.match(home, /href=["']\/services["']/, "Full services link missing");
assert.ok(existsSync(new URL("../src/data/trade-calls.js", import.meta.url)), "Shared trade data missing");
assert.match(home, /id=["']proof["']/, "Operator proof and commercial section missing");
assert.match(home, /data-featured-video/, "Commercial preview video missing");
assert.match(home, /data-play-sound/, "User-initiated audio control missing");
assert.match(home, /OJ Exterior Care/, "Operator proof attribution missing");
assert.match(home, /"Jacob Prahl"/, "Verified founder name missing from structured data");
assert.match(home, /"Oscar Johnston"/, "Verified founder name missing from structured data");
assert.match(home, /id=["']services["'][\s\S]*?data-service-ticket[\s\S]*?data-service-ticket[\s\S]*?data-service-ticket/, "Three service tickets missing");
assert.match(home, /id=["']pricing["'][\s\S]*?data-estimate-sheet/, "Pricing estimate sheet missing");
const requestForm = home.match(/<form\b[^>]*data-request-form[\s\S]*?<\/form>/)?.[0] ?? "";
assert.ok(requestForm, "Homepage request form missing");
for (const name of ["name", "email", "phone", "business", "trade", "date", "time"]) {
  const id = requestForm.match(new RegExp('<(?:input|select)\\b[^>]*name="' + name + '"[^>]*id="([^"]+)"|<(?:input|select)\\b[^>]*id="([^"]+)"[^>]*name="' + name + '"'));
  assert.ok(id, "Request form field missing: " + name);
  assert.match(requestForm, new RegExp('<label[^>]*for="' + (id[1] || id[2]) + '"'), "Request form field has no label: " + name);
}
assert.match(requestForm, /type="tel"[^>]*autocomplete="tel"|autocomplete="tel"[^>]*type="tel"/, "Phone field must be type tel");
assert.match(requestForm, /role="alert"/, "Request form needs an alert region");
demoLine(requestForm, "Request form needs the phone fallback");
assert.match(requestForm, /oj-solutions-consultations/, "Request form must post to the booking function");


// One published price source (src/data/pricing.ts): one AI Receptionist plan,
// no Starter or Pro tiers, and never the old $797/$2,000 offer.
const pricingSource = readFileSync(new URL("../src/data/pricing.ts", import.meta.url), "utf8");
const price = (pattern, label) => {
  const found = pricingSource.match(pattern);
  assert.ok(found, "Could not read " + label + " from src/data/pricing.ts");
  return "$" + Number(found[1]).toLocaleString("en-US");
};
const receptionistMonthly = price(/receptionist:\s*\{[\s\S]*?monthly:\s*(\d+)/, "the receptionist monthly price");
const receptionistSetup = price(/receptionist:\s*\{[\s\S]*?setup:\s*(\d+)/, "the receptionist setup price");
const websiteBuild = price(/website:\s*\{[\s\S]*?build:\s*\{[\s\S]*?price:\s*(\d+)/, "the website build price");
const videoSingle = price(/video:\s*\{[\s\S]*?single:\s*(\d+)/, "the single video ad price");
const aiLanding = html("ai-receptionist");
assert.match(aiLanding, /data-call-demo/, "Animated phone demo was removed");
assert.match(aiLanding, /id=["']dl-tsel["']/, "Trade picker missing from the story");
assert.match(aiLanding, /Example calls\./, "Story example label missing");
assert.equal((aiLanding.match(/<h1\b/g) || []).length, 1, "Receptionist page must have one h1");
for (const [path, page] of [["homepage", home], ["receptionist", aiLanding]]) {
  assert.ok(page.includes(receptionistMonthly), path + " missing the AI Receptionist price " + receptionistMonthly);
  assert.ok(page.includes(receptionistSetup) && /setup/i.test(page), path + " missing the AI Receptionist setup price " + receptionistSetup);
  assert.doesNotMatch(page, /\bStarter\b|>\s*Pro\s*<|\bPro (plan|tier)\b|\$597\b/i, path + " shows the withdrawn Starter/Pro tiers");
  assert.doesNotMatch(page, /\$797\b|\$2,000\b/, path + " displays withdrawn prices");
}
for (const amount of [websiteBuild, videoSingle]) {
  assert.ok(home.includes(amount), "Homepage pricing missing " + amount);
}
assert.match(home, /Google reviews of OJ Exterior Care/i,
  "Founder-company reviews must be explicitly attributed to the separate exterior-care business");

// The real demo call plays in the flat player on the receptionist page.
assert.match(aiLanding, /data-player\b/, "Demo call player missing");
assert.match(aiLanding, /\/audio\/demo-call\.mp3/, "Demo call player is not wired to the recording");
assert.ok(existsSync(join(root, "audio", "demo-call.mp3")), "Demo call recording missing from the build");

// Service pages: pricing as estimate tickets, the request form at the end.
for (const path of ["ai-receptionist", "websites", "commercials"]) {
  const page = html(path);
  assert.match(page, /data-estimate-sheet/, path + " pricing is not an estimate ticket");
  assert.match(page, /<form\b[^>]*data-request-form/, path + " is missing the request form");
}
assert.equal((html("packages").match(/data-estimate-sheet/g) || []).length, 3, "Packages should show three estimate tickets");
assert.match(html("about"), /Jacob Prahl[\s\S]*Oscar Johnston/, "About must name both founders");

const book = html("book");
assert.match(book, /id=["']consultation-form["']/);
assert.match(book, /id=["']booking-sms-consent["'][^>]*type=["']checkbox["']|type=["']checkbox["'][^>]*id=["']booking-sms-consent["']/);
const smsCheckbox = book.match(/<input\b[^>]*id=["']booking-sms-consent["'][^>]*>/i)?.[0] ?? "";
assert.ok(smsCheckbox, "Missing optional SMS checkbox");
assert.doesNotMatch(smsCheckbox, /\bchecked(?:[=>\s]|$)/i, "SMS consent must default unchecked");
assert.match(book, /We(?:'|&#39;|&apos;)ll text or email you to confirm your time\./, "Booking confirmation line missing");
assert.match(book, /oj-solutions-consultations/, "Booking form missing Supabase intake endpoint");
assert.match(book, /smsConsent/, "Booking form is not transmitting consent choice");

const services = html("services");
assert.match(services, /AI Receptionist/);
assert.match(services, /Websites/);
assert.match(services, /Video Ads/);

// Video ads: the editing-suite page, and we don't film.
const commercials = html("commercials");
assert.equal((commercials.match(/data-hook-pick/g) ?? []).length, 3, "The three ad openings are missing");
const samples = [...commercials.matchAll(/href="(\/media\/ads\/[^"]+\.mp4)"[^>]*data-ad=/g)].map((m) => m[1]);
assert.equal(samples.length, 9, "The nine sample ads are missing");
for (const src of samples) for (const file of [src, src.replace(".mp4", "-loop.mp4"), src.replace(".mp4", ".webp")]) {
  assert.ok(existsSync(join(root, file)), `Sample ad file missing: ${file}`);
}
assert.doesNotMatch(commercials, /OJ_Solutions_Commercial_v2/, "The full-size commercial files are too heavy for this page");
assert.match(commercials, /Got clips\? (?:<span[^>]*>)?Let(?:'|&#39;|&apos;)s make an ad\./, "Video ads final call to action missing");
assert.doesNotMatch(commercials, /\bwe film\b|plan, film|shot list|on camera/i, "Video ads copy implies we film on location");

// First-party measurement hooks have a stable privacy-safe event contract.
for (const event of ["demo_call_tap","book_request_submit","demo_audio_play","demo_audio_complete","commercial_play","pricing_view","faq_open","trade_page_view"]) {
  // Page-inline hooks compile with the shared layout, while booked submissions
  // compile into a script asset and are validated separately in source below.
  if (event !== "book_request_submit") assert.ok(home.includes('"' + event + '"'),
    "Missing conversion event hook: " + event);
}
const baseSource = readFileSync(new URL("../src/pages/book.astro", import.meta.url), "utf8");
assert.match(baseSource, /ojTrack\?\.\("book_request_submit"/, "Successful form submissions must emit book_request_submit.");

// The work-order pieces render filled without JavaScript, and their
// preview page stays out of search.
const world = html("preview/world");
assert.match(world, /data-ticket[\s\S]*?data-field[\s\S]*?data-stamp/, "Ticket primitive missing parts");
assert.match(world, /data-estimate-sheet[\s\S]*?data-estimate-line/, "Estimate sheet missing lines");
assert.match(world, /name="robots" content="noindex"/, "Preview page must not be indexed");
assert.doesNotMatch(readFileSync(join(root, "sitemap-0.xml"), "utf8"), /\/preview\//, "Preview page is in the sitemap");

const demo = html("demo");
assert.match(demo, /Example conversation/);
demoLine(demo, "Demo page needs the demo line");

// Every trade page: real length, the four example calls, FAQ and breadcrumb
// schema, and the request form with its trade picked.
const tradePages = readdirSync(root).filter((f) => /^ai-receptionist-for-.+\.html$/.test(f)).map((f) => f.slice(0, -5));
assert.equal(tradePages.length, 11, "Expected 11 trade pages");
for (const path of tradePages) {
  const page = html(path);
  assert.match(page, /Example call\./, path + " lacks the example-call label");
  for (const type of ["Service", "FAQPage", "BreadcrumbList"]) assert.match(page, new RegExp('"@type":"' + type + '"'), path + " is missing " + type + " schema");
  const callSection = page.match(/aria-labelledby="calls-title"[\s\S]*?<\/section>/)?.[0] || "";
  assert.equal((callSection.match(/\sdata-ticket[\s>]/g) || []).length, 4, path + " should show four example-call tickets");
  assert.match(page, /id="request-trade"[\s\S]*?<option value="[^"]+" selected[\s>]/, path + " request form should preselect the trade");
  const main = page.match(/<main[\s\S]*<\/main>/)[0].replace(/<(script|style)[\s\S]*?<\/>/g, "").replace(/<[^>]+>/g, " ");
  assert.ok(main.split(/\s+/).filter(Boolean).length >= 500, path + " has under 500 words");
}

// Google Analytics loads only when GA4_ID is set, and then once per page.
const ga4Set = /GA4_ID: string = "\s*G-/.test(readFileSync(new URL("../src/config.ts", import.meta.url), "utf8"));
assert.equal((home.match(/googletagmanager\.com\/gtag\/js/g) || []).length, ga4Set ? 1 : 0, "GA4 loader count is wrong for GA4_ID");

// Files for AI assistants, built from pricing.ts.
for (const file of ["llms.txt", "pricing.md"]) {
  assert.ok(existsSync(join(root, file)), file + " missing");
  assert.match(readFileSync(join(root, file), "utf8"), /\$297\/month/, file + " lacks the receptionist price");
}
// No page counts or announces clients, and examples are labelled "Example",
// not "made up" or "fictional" (the legal pages keep their exact wording).
for (const file of readdirSync(root).filter((f) => f.endsWith(".html"))) {
  const page = readFileSync(join(root, file), "utf8");
  assert.doesNotMatch(page, /founding|spots? open|first (3|three) clients/i, file + " announces a client count");
  if (!/^(calls-and-data|privacy|terms)\.html$/.test(file)) {
    assert.doesNotMatch(page, /made.?up|fictional/i, file + " uses the old example disclaimer");
  }
}
// Work wall: ten jobs, every showcase build tagged. Showcase pages say the
// business is not real, stay noindex and out of the sitemap, and never send.
const wall = home.match(/<section[^>]*id="work"[\s\S]*?<\/section>/)?.[0] ?? "";
assert.equal((wall.match(/class="wall-card"/g) || []).length, 4, "Work wall should show our own 4 jobs");
const grid = home.match(/<section[^>]*id="showcase"[\s\S]*?<\/section>/)?.[0] ?? "";
assert.equal((grid.match(/data-sg-card=/g) || []).length, 6, "Showcase grid should show 6 builds");
assert.equal((grid.match(/>Showcase build</g) || []).length, 6, "Every showcase card needs its Showcase build tag");
assert.ok(home.indexOf('id="showcase"') < home.indexOf('id="services"'), "Showcase grid belongs above the services");
assert.doesNotMatch(readFileSync(join(root, "sitemap-0.xml"), "utf8"), /\/showcase\//, "Showcase builds must stay out of the sitemap");
const showcasePages = readdirSync(join(root, "showcase"));
assert.equal(showcasePages.length, 6, "Expected six showcase builds");
for (const file of showcasePages) {
  const page = readFileSync(join(root, "showcase", file), "utf8");
  assert.match(page, /<meta name="robots" content="noindex"/, file + " showcase must be noindex");
  assert.match(page, /is not a real business/, file + " showcase must say the business is not real");
  assert.doesNotMatch(page, /href="tel:/, file + " showcase must not link a phone number");
  assert.doesNotMatch(page, /<form[^>]*\saction=/, file + " showcase form must not post anywhere");
  assert.match(page, /<button[^>]*type="submit"[^>]*disabled/, file + " showcase submit button must be disabled");
}
// Our own visit counter (public/count.js, checked by verify-count.mjs) is on every page once, and nothing else counts.
// Not on the 404 page, and not on the unlisted /preview pages.
const pages = readdirSync(root, { recursive: true }).map(String).filter(f => f.endsWith(".html") && f !== "404.html" && !/^preview[\\/]/.test(f));
for (const file of pages) assert.equal((readFileSync(join(root, file), "utf8").match(/<script src="\/count\.js" defer/g) || []).length, 1, file + " needs the visit counter, once");
assert.doesNotMatch(readFileSync(join(root, "404.html"), "utf8"), /count\.js/, "A mistyped address is not a visit");
assert.match(readFileSync(join(root, "privacy.html"), "utf8"), /count visits to our pages and demos ourselves, without cookies/, "The privacy page must say we count visits");
assert.match(readFileSync(join(root, "privacy.html"), "utf8"), /what was looked at\s+and pressed in that visit/, "The privacy page must say what a personal link shows us");
// Private client previews (/for/<client>-<random>): a redesign of a real
// prospect's site, reached only by the link we send them. They stay noindex,
// out of the sitemap, say they are an OJ Solutions demo, and send nothing
// themselves: only the counter above may.
assert.doesNotMatch(readFileSync(join(root, "sitemap-0.xml"), "utf8"), /\/for\//, "Client previews must stay out of the sitemap");
for (const file of readdirSync(join(root, "for")).filter((f) => f.endsWith(".html"))) {
  const page = readFileSync(join(root, "for", file), "utf8");
  assert.match(file, /-[a-z0-9]{6}\.html$/, file + " client preview needs a random suffix");
  assert.match(page, /<meta name="robots" content="noindex/, file + " client preview must be noindex");
  assert.match(page, /demo by OJ Solutions/, file + " client preview must say it is an OJ Solutions demo");
  // We send these links by text and DM, so they need a preview card, not a gray link.
  const ogImage = page.match(/<meta property="og:image" content="https:\/\/ojsolutions\.org(\/for\/[^"]+)"/)?.[1];
  assert.ok(ogImage && existsSync(join(root, ogImage)), file + " client preview needs an og:image that exists");
  assert.match(page, /<meta property="og:title"/, file + " client preview needs an og:title");
  assert.doesNotMatch(page, /<form[^>]*\saction=|fetch\(|sendBeacon|XMLHttpRequest/, file + " client preview must not send anything");
}
// /hiring carries the site's one results promise, and no other page may. Its demo job line and sample ad
// show only when they are set in src/config.ts, and both of its forms say the request is about hiring.
const configSource = readFileSync(new URL("../src/config.ts", import.meta.url), "utf8");
const configValue = (name) => configSource.match(new RegExp("export const " + name + ': string = "([^"]*)"'))?.[1];
const hiring = html("hiring");
for (const [pattern, label] of [[/hiring:\s*\{[^}]*?setup:\s*(\d+)/, "the hiring setup price"], [/hiring:\s*\{[^}]*?monthly:\s*(\d+)/, "the hiring monthly price"]])
  assert.ok(hiring.includes(price(pattern, label)), "/hiring is missing " + label);
const promiseDays = pricingSource.match(/hiring:\s*\{[^}]*?promiseDays:\s*(\d+)/)?.[1];
assert.ok(promiseDays && hiring.includes("within " + promiseDays + " days of your ads going live"), "/hiring must state the setup-back promise");
assert.ok(hiring.split("if your ads run all " + promiseDays + " days at the budget we agreed").length > 2, "/hiring must give the promise's conditions under the price and in the questions");
assert.match(hiring, /Example call, not a real applicant\./, "/hiring example call needs its label");
const jobLine = configValue("HIRING_DEMO_LINE"), jobAd = configValue("HIRING_VIDEO_SRC");
assert.ok(jobLine !== undefined && jobAd !== undefined, "The two /hiring settings are missing from src/config.ts");
assert.equal(/demo line and play a tech/.test(hiring), Boolean(jobLine), "The demo job line must show only when it is set");
if (jobLine) assert.ok(hiring.includes('href="tel:+1' + jobLine.replace(/\D/g, "") + '"'), "The demo job line is not a phone link");
assert.equal(/<video\b/.test(hiring), Boolean(jobAd), "The sample hiring ad must show only when it is set");
assert.equal(/example hiring ad/.test(hiring), Boolean(jobAd), "/hiring may offer an example ad only when there is one");
assert.match(hiring, /Caller<\/p>\s*<p[^>]*>Thursday/, "The example caller must pick the time that gets booked");
assert.doesNotMatch(hiring, /See packages and every price/, "Hiring is not on /packages, so /hiring must not send people there for its price");
assert.match(hiring, /<option value="Tech hiring" selected/, "The form on /hiring must say the request is about hiring");
assert.match(html("reviews"), /<option value="Reviews" selected/, "The form on a smaller service page must name that service");
assert.match(book, /<option value="Tech hiring"/, "/book cannot be asked about hiring");
assert.match(baseSource, /\bhiring: "Tech hiring"/, "/book?service=hiring does not pick Tech hiring");
for (const file of ["llms.txt", "pricing.md", ...pages.filter((f) => f !== "hiring.html" && !/^for[\\/]/.test(f))])
  assert.doesNotMatch(readFileSync(join(root, file), "utf8"), /qualified interview|setup fee comes back/i, file + " repeats the promise that belongs on /hiring only");
const output = routes.map(p => html(p)).join("\n");
assert.doesNotMatch(output, /SUPABASE_SERVICE_ROLE_KEY/, "Possible secret name accidentally exposed");
assert.doesNotMatch(output, /PLACEHOLDER:/, "A placeholder has reached a built page");

console.log("OJ Solutions static route and booking checks passed (" + routes.length + " pages).");
