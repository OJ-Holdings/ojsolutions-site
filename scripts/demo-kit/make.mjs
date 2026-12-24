// Copy a lead's build brief in the workspace, then run:  node scripts/demo-kit/make.mjs
// See README.md next to this file.
import { chromium } from "playwright-core";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stage } from "./lib/stage.mjs";
import { DESIGNS } from "./lib/choose.mjs";
import { stillNeeded, promises } from "./lib/needs.mjs";

const REPO = fileURLToPath(new URL("../../", import.meta.url)), FLAGS = ["brief", "facts", "photos", "design", "replace", "out"], opt = {};
const stop = (...lines) => { console.error("\n" + lines.join("\n") + "\n"); process.exit(1); };
const HELP = `Make a private demo website from a lead's build brief.

  1. Press "Copy build brief" on the lead.
  2. node scripts/demo-kit/make.mjs

Extras:
  --facts <file>     phone, hours, services and so on, one per line (see samples/)
  --photos <folder>  their own photos, and logo.png if you have it
  --design <name>    ${Object.keys(DESIGNS).join(", ")}
  --replace <page>   rebuild a demo this kit made, at the same address
  --brief <file>     read the brief from a file, or - for piped text, not the clipboard`;
for (let i = 2; i < process.argv.length; i++) {
  const [flag, inline] = process.argv[i].split(/=(.*)/s), name = flag.replace(/^--?/, "");
  if (["help", "h"].includes(name)) { console.log(HELP); process.exit(0); }
  if (!flag.startsWith("--") || !FLAGS.includes(name)) stop(`I don't know "${process.argv[i]}".`, "", HELP);
  opt[name] = inline ?? process.argv[++i]; if (!opt[name]) stop(`--${name} needs something after it.`);
}

/** This repo is public. A brief holds private notes, so it must never sit where git would pick it up. */
function keepOut(path, what) {
  const inside = relative(REPO, resolve(path)); if (inside.startsWith("..") || /^[a-z]:/i.test(inside)) return;
  if (/^scripts[\\/]demo-kit[\\/]samples/.test(inside)) return;
  if (spawnSync("git", ["check-ignore", "-q", resolve(path)], { cwd: REPO }).status !== 0) stop(`The ${what} is inside this repo, and the repo is public: ${inside}`, "Move it to scripts/demo-kit/leads/, which git ignores, or anywhere outside the repo.");
}
const file = (path, what) => { if (!existsSync(path) || !statSync(path).isFile()) stop(`I can't find the ${what}: ${path}`); keepOut(path, what); return readFileSync(path, "utf8"); };
function clipboard() {
  try { return process.platform === "win32" ? execFileSync("powershell", ["-NoProfile", "-Command", "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Clipboard -Raw"], { encoding: "utf8" }) : execFileSync(process.platform === "darwin" ? "pbpaste" : "xclip", process.platform === "darwin" ? [] : ["-o", "-selection", "clipboard"], { encoding: "utf8" }); }
  catch { return ""; }
}
const brief = opt.brief === "-" ? readFileSync(0, "utf8") : opt.brief ? file(opt.brief, "brief") : clipboard();
if (!brief.trim()) stop("There is no brief on the clipboard.", 'Press "Copy build brief" on the lead and run this again, or use --brief <file>.');
const facts = opt.facts ? file(opt.facts, "facts file") : "";
if (opt.photos) { if (!existsSync(opt.photos) || !statSync(opt.photos).isDirectory()) stop(`I can't find the photo folder: ${opt.photos}`); keepOut(opt.photos, "photo folder"); }

const out = resolve(opt.out ?? join(REPO, "public/for")); let slug = "";
if (opt.replace) {
  slug = opt.replace.replace(/^.*[\\/]/, "").replace(/\.html$/, ""); const old = join(out, slug + ".html");
  if (!existsSync(old)) stop(`There is no demo called ${slug} to replace.`);
  if (!/<meta name="generator" content="OJ demo kit">/.test(readFileSync(old, "utf8"))) stop(`${slug} was made by hand, not by this kit, so I won't touch it.`);
}

const tmp = mkdtempSync(join(tmpdir(), "oj-demo-")), shots = join(tmp, "pictures");
const browser = await chromium.launch({ channel: "chrome" }).catch(() => stop("I need Google Chrome installed to check the page."));
const r = await stage({ browser, root: tmp, shots, brief, facts, photosDir: opt.photos ? resolve(opt.photos) : "", factsDir: opt.facts ? dirname(resolve(opt.facts)) : ".", design: (opt.design ?? "").toLowerCase(), slug }).catch(e => ({ error: e.stack })).finally(() => browser.close());
if (r.error) stop(r.error);
const { made, bad } = r, say = (title, list) => list.length && console.log(`\n${title}\n${list.map(x => "  - " + x).join("\n")}`);

console.log(`\n${made.biz.name}\n  Design: ${made.design.id} (${made.design.why})${made.design.others.length ? `. Would also suit: ${made.design.others.join(", ")}` : ""}\n  Colours: ${[made.colours.main, made.colours.accent].filter(Boolean).join(", ")} (${made.coloursAre})\n  Top of the page: "${made.headline.join(" ")}"${made.biz.problem ? `, built to fix: ${made.biz.problem}` : ""}`);
say("The facts disagree. These were left off or decided for you, so ask the owner:", made.conflicts);
say("Worth knowing:", made.notes);
say("What we promised them:", promises(made).map(p => `${p.what}: ${p.state}`));
say("Still needed:", stillNeeded(made));
if (bad.length) { say(`NOT ACCEPTED. ${bad.length} problem${bad.length > 1 ? "s" : ""}, and nothing was saved to the site:`, bad); stop(`Pictures of the page: ${shots}`); }

if (opt.replace) rmSync(join(out, slug), { recursive: true, force: true });
cpSync(r.dir, join(out, made.slug), { recursive: true }); cpSync(r.dir + ".html", join(out, made.slug + ".html"));
for (const f of readdirSync(tmp)) if (f !== "pictures") rmSync(join(tmp, f), { recursive: true, force: true });
console.log(`\nPassed every check.\n  Page:      ${join(out, made.slug + ".html")}\n  Pictures:  ${shots}\n  See it:    npm run dev, then http://localhost:4321/for/${made.slug}.html\n  Live link: https://ojsolutions.org/for/${made.slug}  (once it is merged)\n  Look at it on your phone before you send it. This repo is public, so the page is too once you push it.\n`);
