// Brief, facts and photos in. One page, its files and a plain report out. Writes nothing to disk.
import { readFileSync, existsSync } from "node:fs";
import { createHash, randomInt } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";
import { readLead } from "./brief.mjs";
import { HEADLINES, ANSWERS, UI, slots, say } from "./copy.mjs";
import { coloursFrom, brandPair, FALLBACK, isGrey } from "./colour.mjs";
import { readPhotos, readLogo, mulberry } from "./photos.mjs";
import { page, parts, iconFor } from "./page.mjs";
import { motifFor, sceneFor } from "./motif.mjs";
import { DESIGNS, choose } from "./choose.mjs";

const FONT = {
  archivo: { family: "Archivo", from: "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2", as: "archivo.woff2", weight: "100 900", stretch: "62% 125%" },
  urbanist: { family: "Urbanist", from: "@fontsource-variable/urbanist/files/urbanist-latin-wght-normal.woff2", as: "urbanist.woff2", weight: "100 900" },
  rokkitt: { family: "Rokkitt", from: "@fontsource-variable/rokkitt/files/rokkitt-latin-wght-normal.woff2", as: "rokkitt.woff2", weight: "100 900" },
  figtree: { family: "Figtree", from: "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2", as: "figtree.woff2", weight: "300 900" },
  hanken: { family: "Hanken Grotesk", from: "@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2", as: "hanken.woff2", weight: "100 900" },
  kanit: { family: "Kanit", from: "@fontsource/kanit/files/kanit-latin-800-italic.woff2", as: "kanit.woff2", weight: "800", style: "italic" },
  caprasimo: { family: "Caprasimo", from: "@fontsource/caprasimo/files/caprasimo-latin-400-normal.woff2", as: "caprasimo.woff2", weight: "400" },
  young: { family: "Young Serif", from: "@fontsource/young-serif/files/young-serif-latin-400-normal.woff2", as: "young.woff2", weight: "400" },
};
const modules = fileURLToPath(new URL("../../../node_modules/", import.meta.url));

export const slugOf = name => (name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 44).replace(/-[^-]*$/, m => m.length > 1 && name.length > 44 ? "" : m).replace(/-+$/, "")) || "demo";
export const suffix = () => Array.from({ length: 6 }, () => "abcdefghijklmnopqrstuvwxyz0123456789"[randomInt(36)]).join("");

/** The headline: theirs if given, else one that fits the trade and answers the problem. Same lead, same line. */
function headlineFor(biz, v, answer, media, rand) {
  if (biz.headline) { const w = biz.headline.split(" "), cut = biz.headline.search(/[.?!,]\s/) + 1 || biz.headline.split(" ").slice(0, Math.ceil(w.length / 2)).join(" ").length; return [biz.headline.slice(0, cut).trim(), biz.headline.slice(cut).trim()].filter(Boolean); }
  const has = n => !n || n === "phone" && biz.phone || n === "town" && biz.town || n === "review" && biz.reviews.length || n === "photos" && (media.photos.length || media.pairs.length) || n.startsWith("pair:") && media.pairs[0] && new RegExp(n.slice(5), "i").test(media.pairs[0].label);
  const many = biz.trades.length > 2 ? "many" : "";
  const fit = HEADLINES.filter(h => has(h.needs) && h.say.every(s => say(s, v)));
  for (const want of [answer, "any"]) for (const kind of [many, biz.trade, "other"].filter(Boolean)) {
    const hits = fit.filter(h => h.for.includes(kind) && h.to.includes(want));
    // A line written for this very problem beats a general one.
    const best = hits.filter(h => h.to[0] === want), pool = best.length && want !== "any" ? best : hits;
    if (pool.length) return pool[Math.floor(rand() * pool.length)].say.map(s => say(s, v));
  }
  return [biz.name];
}

export async function build({ brief, facts = "", photosDir = "", factsDir = ".", design: wanted = "", slug: fixed = "" }) {
  const lead = readLead(brief, facts);
  if (lead.error) return { error: lead.error };
  const { biz, conflicts, notes, needs } = lead, files = {};
  const media = await readPhotos(photosDir, files);
  notes.push(...media.notes);
  const logoPath = biz.logo ? [resolve(factsDir, biz.logo), photosDir && join(photosDir, biz.logo)].filter(Boolean).find(p => existsSync(p)) : media.logo;
  if (biz.logo && !logoPath) notes.push(`Logo file not found: ${biz.logo}`);
  const logo = await readLogo(logoPath, files);

  // Colours: what they told us, else what is in the logo, else ours to start with.
  const { found, missed } = coloursFrom(biz.colourText);
  missed.forEach(m => notes.push(`Did not know the colour "${m}". Use a name like "navy" or a code like #14284b.`));
  const seed = parseInt(createHash("sha256").update(biz.name + biz.town).digest("hex").slice(0, 8), 16), rand = mulberry(seed);
  let pair = brandPair(found), coloursAre = "theirs";
  if (!pair.main && logo) { pair = brandPair(logo.colours.filter(c => !isGrey(c)).concat(logo.colours.filter(isGrey))); coloursAre = "from the logo"; }
  if (!pair.main) { const set = FALLBACK[biz.trade] ?? FALLBACK.other; pair = { main: set[Math.floor(rand() * set.length)], accent: "", dark: "" }; coloursAre = "ours"; }

  // The problem to fix, and what we can really answer it with.
  const can = { reviews: biz.reviews.length || biz.rating, photos: media.pairs.length || media.photos.length, area: biz.area.length || biz.areaPhrase || biz.town, call: biz.phone, services: biz.services.length > 1, nosite: biz.town || biz.services.length };
  const answer = biz.answers.find(a => !(a in can) || can[a]) ?? "any";
  if (biz.answers[0] && biz.answers[0] !== answer) needs.unshift({ photos: "The problem is that nobody can see their work, and there are no photos here to answer it. This is the one to chase.", reviews: "The problem is about reviews, and none were given. Paste two or three real ones as \"Review: ...\" lines.", call: "The problem is about the phone number, and there is none on the page." }[biz.answers[0]] ?? `The page could not answer "${biz.answers[0]}" with the facts given.`);
  const v = slots(biz), headline = headlineFor(biz, v, answer, media, rand);
  const sub = biz.intro || (biz.trade === "lights" && ["nosite", "any", "photos"].includes(answer) ? ANSWERS.lights : ANSWERS[answer]).map(l => say(l, answer === "photos" && !can.photos ? {} : v)).find(Boolean) || ANSWERS.any[0];
  const kind = biz.trades.length > 2 ? "many" : biz.trade;

  const pick = choose({ biz, media, answer, main: pair.main, seed, wanted: wanted || biz.design });
  if (pick.error) return { error: pick.error };
  const design = DESIGNS[pick.id], id = fixed || `${slugOf(biz.name)}-${suffix()}`, base = `/for/${id}`;
  const motif = logo ? null : motifFor(biz.name);
  if (motif) notes.push(`Drew a ${motif.name} from their name. Swap in their real logo when you have it.`);
  const ctx = { biz, v, motif, scene: sceneFor(biz), slug: id, base, photos: media.photos, pairs: media.pairs, logo, pair, answer, headline, sub, kind, rand, seed, files, card: [biz.name, headline.join(" ")].join(". "), coloursAre };
  ctx.p = parts(ctx);
  const made = await design.render(ctx);
  ctx.icon = iconFor(biz.name, made.icon ?? pair.main, motif);
  const fonts = made.fonts.map((f, i) => ({ ...FONT[f], preload: i === 0 }));
  for (const f of fonts) files[f.as] = readFileSync(join(modules, f.from));
  files["font-licences.txt"] = Buffer.from(fonts.map(f => `${f.family}\n\n${readFileSync(join(modules, f.from.split("/files/")[0], "LICENSE"), "utf8")}`).join("\n\n----\n\n"));
  const html = page(ctx, { ...made, fonts });
  const cardHtml = `<!doctype html><html lang="en"><meta charset="utf-8"><style>${fonts.map(f => `@font-face{font-family:"${f.family}";src:url(${base}/${f.as});font-weight:${f.weight};${f.stretch ? `font-stretch:${f.stretch};` : ""}${f.style ? `font-style:${f.style};` : ""}}`).join("")}*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative}${made.card.css}</style><body>${made.card.body}</body></html>`;
  return { slug: id, html, cardHtml, files, lead, biz, media, logo, answer, headline, sub, design: pick, coloursAre, colours: pair, conflicts, notes, needs, input: { brief, facts } };
}
