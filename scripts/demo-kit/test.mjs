// npm run demo:test            build the eight made-up businesses, put each through the gate, then prove the gate fails when it should.
//   --shots <folder>           keep screenshots of every page there
//   --photos <folder>          photos to use for the first sample (it has none of its own: this repo is public)
import { chromium } from "playwright-core";
import { mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync, rmSync, unlinkSync, cpSync, mkdirSync } from "node:fs";
import { tmpdir, availableParallelism } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { stage } from "./lib/stage.mjs";
import { validate, CLAIMS } from "./lib/validate.mjs";
import { allLines } from "./lib/copy.mjs";
import { DESIGNS } from "./lib/choose.mjs";

const arg = n => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : ""; }, only = arg("only").split(",").filter(Boolean), shots = arg("shots"), photos = arg("photos"), every = process.argv.includes("--every");
const here = fileURLToPath(new URL("./samples/", import.meta.url)), tmp = mkdtempSync(join(tmpdir(), "demo-kit-")), started = Date.now(); let failed = 0;
const read = f => existsSync(f) ? readFileSync(f, "utf8") : "";
const names = readdirSync(here).filter(f => f.endsWith(".brief.txt")).map(f => f.replace(".brief.txt", "")).filter(n => !only.length || only.some(o => n.startsWith(o.split(":")[0])));
const jobs = names.flatMap(n => { const picks = only.filter(o => n.startsWith(o.split(":")[0]) && o.includes(":")).map(o => o.split(":")[1]); return (every ? Object.keys(DESIGNS) : picks.length ? picks : [""]).map(design => ({ n, design, id: n + (design ? "-" + design : "") })); });

/** A few at a time, each worker with its own Chrome: enough to be quick, not enough to swamp the computer. */
const chromes = await Promise.all(Array.from({ length: Math.max(2, Math.min(5, Math.floor(availableParallelism() / 3))) }, () => chromium.launch({ channel: "chrome" })));
async function pool(list, work) { const left = [...list], out = []; await Promise.all(chromes.map(async browser => { while (left.length) { const x = left.shift(); out.push(await work(x, browser)); } })); return out; }

const built = await pool(jobs, async ({ n, design, id }, browser) => {
  const root = join(tmp, id), usePhotos = photos && (/^1-/.test(n) || design === "album") ? photos : "", r = await stage({ browser, root, brief: read(join(here, n + ".brief.txt")), facts: read(join(here, n + ".facts.txt")), photosDir: usePhotos, design, shots: shots && join(shots, id) });
  if (r.error) { if (/There is no|needs/.test(r.error) && every) return null; console.log(`FAIL ${id}: ${r.error}`); failed++; return null; }
  if (shots) cpSync(join(r.dir, "preview.jpg"), join(shots, id, "card.jpg"));
  console.log(`${r.bad.length ? "FAIL" : "pass"} ${id} | ${r.made.design.id} (${r.made.design.why}) | answers: ${r.made.answer} | ${r.made.headline.join(" ")}${r.bad.map(b => "\n       - " + b).join("")}`);
  if (r.bad.length) failed++;
  return { ...r, root, id, n };
});
if (shots) writeFileSync(join(shots, "built.json"), JSON.stringify(built.filter(Boolean).map(b => ({ id: b.id, name: b.made.biz.name, design: b.made.design, answer: b.made.answer, headline: b.made.headline, conflicts: b.made.conflicts, notes: b.made.notes, needs: b.made.needs, bad: b.bad })), null, 1));

// The gate has to say no. Take a page that passed, break one thing, and check it is caught for that reason.
const good = built.find(b => b && !b.bad.length && b.made.biz.phone && b.made.biz.problem);
if (good && !only.length && !every) {
  const swap = (a, b) => h => { const out = h.replace(a, b); if (out === h) throw Error(`Nothing to break: ${a}`); return out; };
  const breaks = [
    ["an invented claim", swap("</h1>", "</h1><p>Licensed and insured since 1998</p>"), /Not in the input/],
    ["an invented review", swap("</main>", "<blockquote><p>Best crew in town, five stars!</p><footer>Karen</footer></blockquote></main>"), /Not in the input/],
    ["a changed phone number", swap(/href="tel:[^"]+"/, 'href="tel:+19995550199"'), /dials the wrong number/],
    ["an invented fact in alt text", swap("</main>", '<svg role="img" aria-label="Award winning crew" width="9" height="9"></svg></main>'), /Not in the input/],
    ["a private note on the page", h => h.replace("</main>", `<p>${good.made.biz.problem}</p></main>`), /Private note/],
    ["no demo label", h => h.replace(/demo by OJ Solutions/g, "page"), /verify-site rule.*must say it is an OJ Solutions demo/],
    ["a hidden demo label", swap("</style>", ".demo-strip,.credit{display:none!important}</style>"), /label a visitor can see/],
    ["a broken image", swap("</main>", `<img src="/for/${good.made.slug}/gone.webp" alt="" width="20" height="20"></main>`), /Broken image/],
    ["text wider than a phone", swap("</style>", "h1 span{white-space:nowrap;font-size:120px!important}</style>"), /runs off the screen|wider than the screen/],
    ["pale text on a pale page", swap("</style>", ".sub,.where{color:#ccc!important;background:#fff!important}</style>"), /Low contrast/],
    ["text on top of text", swap("</style>", ".sub{margin-top:-90px!important}</style>"), /Text on top of text/],
    ["art on top of the words", swap("</style>", ".sub{position:relative}.sub::after{content:'';position:absolute;inset:0 0 0 45%;background:#123}</style>"), /covers part of/],
    ["a form that posts", swap("<form ", '<form action="/send" '), /verify-site rule.*must not send/],
    ["a page that phones home", swap("</body>", "<script>fetch('/x',{method:'POST'})</script></body>"), /must not send|sent something/],
    ["no noindex", swap(/<meta name="robots"[^>]+>/, ""), /must be noindex/],
    ["the counter twice", swap("</head>", '<script src="/count.js" defer></script></head>'), /exactly once/],
    ["something from another site", swap("</head>", '<link rel="stylesheet" href="https://fonts.example.com/a.css"></head>'), /from outside/],
    ["an em dash", swap("</main>", "<p>Clean \u2014 fast</p></main>"), /House style/],
    ["no link card", h => h, /og:image that exists/, dir => unlinkSync(join(dir, "preview.jpg"))],
  ];
  const results = await pool(breaks, async ([what, change, want, also], browser) => {
    const root = join(tmp, "break-" + what.replace(/\W+/g, "-")), dir = join(root, "for", good.made.slug); mkdirSync(join(root, "for"), { recursive: true }); cpSync(good.dir, dir, { recursive: true }); writeFileSync(join(root, "sitemap-0.xml"), "<urlset></urlset>"); writeFileSync(dir + ".html", change(good.made.html)); also?.(dir);
    const bad = await validate({ browser, root, slug: good.made.slug, input: good.input, answer: good.made.answer, widths: [375] }), hit = bad.some(b => want.test(b));
    if (!hit) console.log(`FAIL the gate let through ${what}. It said: ${bad.join("; ") || "nothing"}`); return hit;
  });
  const caught = results.filter(Boolean).length; failed += results.length - caught; console.log(`${caught === results.length ? "pass" : "FAIL"} the gate caught ${caught} of ${results.length} deliberate mistakes`);
}
// Every approved line, used today or not: no claim the business never made, no long dashes. "Since" only prints a year we were given.
const risky = allLines().filter(x => x !== "Since {since}" && x.replace(/\{[^}]*\}/g, "").match(CLAIMS) || /[\u2013\u2014]/.test(x)); if (risky.length) { failed++; console.log(`FAIL approved lines that make a claim: ${risky.join(" / ")}`); }
await Promise.all(chromes.map(b => b.close())); rmSync(tmp, { recursive: true, force: true });
console.log(`${failed ? failed + " FAILED" : "All passed"} in ${Math.round((Date.now() - started) / 1000)}s`); process.exitCode = failed ? 1 : 0;
