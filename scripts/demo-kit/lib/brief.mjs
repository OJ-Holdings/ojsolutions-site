// Reads the "Copy build brief" text and the optional facts file. Same format for both: one fact per line, "Label: value".
// Nothing here guesses. What it can't read, or what contradicts itself, is left out and reported.
import { SERVICES, tradeKeys, serviceKey } from "./trades.mjs";

/** Every label we know, and the ways people write it. */
const LABELS = [
  ["name", /^(business )?name$|^business$|^company$/i],
  ["town", /^(town|city|location|based in)$/i],
  ["trade", /^trades?$|^type of business$|^industry$/i],
  ["owner", /^owners?( name)?$/i],
  ["site", /^their (web)?site( now)?$|^(current )?(web)?site( now)?$/i],
  ["found", /^reviews and what we found$|^what we found$|^reviews found$/i],
  ["problem", /^the problem( to fix)?$|^problem( to fix)?$/i],
  ["said", /^what they said$|^they said$|^notes$/i],
  ["promised", /^(what )?we promised$|^promised$/i],
  ["phone", /^(phone|telephone|tel|call|phone number)$/i],
  ["email", /^e-?mail$/i],
  ["hours", /^(opening )?hours$|^open$/i],
  ["services", /^services?( offered)?$/i],
  ["area", /^service areas?$|^areas?( served)?$|^towns( served)?$/i],
  ["colours", /^(brand )?colou?rs?$/i],
  ["logo", /^logo$/i],
  ["review", /^(customer )?reviews?$|^quote from a customer$/i],
  ["rating", /^(google )?rating$/i],
  ["headline", /^headline$/i],
  ["intro", /^intro$|^subheadline$/i],
  ["about", /^about( us)?$|^story$/i],
  ["since", /^since$|^in business since$|^started$|^established$/i],
  ["fact", /^facts?$|^also true$|^good to know$/i],
  ["design", /^design$/i],
];
/** Our own notes. They steer the design and are never shown on the page. */
export const PRIVATE = ["site", "found", "problem", "said", "promised"];

const BLANK = /^(unknown|n\/?a|none( given| yet)?|not (found|sure|known|given|listed)|no idea|tbd|to ?do|\?+|-+|\.+)$/i;
const clean = s => s.replace(/[\u200b\ufeff]/g, "").replace(/\s+/g, " ").trim();
const words = s => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();

function read(text, from) {
  const lines = String(text ?? "").replace(/\r\n?/g, "\n").split("\n").map(clean);
  const out = { from, first: "", entries: [], unused: [], raw: String(text ?? "") };
  let last = null;
  for (const line of lines) {
    if (!line || /^#/.test(line) && !/^#[0-9a-f]{3,6}\b/i.test(line)) continue;
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    if (bullet) {
      if (last) out.entries.push({ key: last, value: bullet[1], from }); else out.unused.push(line);
      continue;
    }
    if (/^no (web)?site( found)?\.?$/i.test(line)) { out.entries.push({ key: "site", value: "No website found", from }); last = null; continue; }
    const split = line.match(/^([A-Za-z][A-Za-z '’&/-]{1,40}?)\s*:\s*(.*)$/);
    const key = split && LABELS.find(([, how]) => how.test(split[1].trim()))?.[0];
    if (key) { last = key; if (split[2] && !BLANK.test(split[2])) out.entries.push({ key, value: split[2], from }); continue; }
    if (!out.first && from === "brief" && !out.entries.length) { out.first = line; continue; }
    // A label on its own line with the value under it.
    if (last && !split && !out.entries.some(e => e.key === last)) { out.entries.push({ key: last, value: line, from }); continue; }
    out.unused.push(line);
  }
  return out;
}

/** "Build a website for NAME in TOWN." with any verb in front, or none of it. */
export function firstLine(line) {
  const at = line.match(/\bfor\s+(.+)$/i);
  if (!at) return {};
  // Stop at the end of the sentence, but not at "St. Paul" or "Bros. Washing".
  let rest = at[1].split(/(?<!\b(?:St|Ste|Ft|Mt|Bros|Mr|Mrs|Dr|Jr|Sr|Co|Inc|Svcs?|No|[A-Z]))[.!]\s+(?=[A-Z])/)[0].replace(/\s*[.!]\s*$/, "");
  const cut = rest.toLowerCase().lastIndexOf(" in ");
  // "Done in a Day" is a name, "in Kenosha" is a town: a town starts with a capital or a digit-free word after "the".
  const town = cut > 0 ? rest.slice(cut + 4).trim() : "";
  if (town && /^(the\s+)?[A-Z]/.test(town) && !/\b(wash|washing|clean|cleaning|llc|inc|services?|co)\b\.?$/i.test(town)) return { name: rest.slice(0, cut).replace(/[\s,;:-]+$/, ""), town };
  if (town && /^[a-z .'-]+(,\s*[a-z]{2})?$/.test(town) && !/^(a|an|my|your|one)\b/.test(town) && !/\b(wash|washing|clean|cleaning)\b/.test(town)) return { name: rest.slice(0, cut).replace(/[\s,;:-]+$/, ""), town };
  return { name: rest.trim() };
}

const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const title = s => /[A-Z]/.test(s) ? s : s.replace(/(^|[\s-])([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/, ([a-z]{2})$/i, (_, a) => ", " + a.toUpperCase());
/** "a, b and c" -> [a, b, c] */
const items = s => s.split(/\s*[,;\n•|]\s*/).map(x => clean(x).replace(/\.$/, "")).filter(Boolean);
export const list = s => s.split(/\s*[,;\n•|]\s*|\s+(?:and|&|\+)\s+(?=\S+(?:\s+\S+){0,4}$)/i).map(x => clean(x).replace(/^(and|&)\s+/i, "").replace(/\.$/, "")).filter(Boolean);

export function phoneOf(s) {
  const m = String(s).match(/(?:\+?1[\s.-]*)?\(?([2-9]\d{2})\)?[\s.-]*([2-9]\d{2})[\s.-]*(\d{4})(?!\d)/);
  return m ? { show: `(${m[1]}) ${m[2]}-${m[3]}`, href: `tel:+1${m[1]}${m[2]}${m[3]}`, digits: m[1] + m[2] + m[3] } : null;
}

function ratingsIn(text) {
  const scores = [...text.matchAll(/\b([0-5](?:\.\d)?)\s*(?:\/\s*5\b|out of 5\b|-?\s*stars?\b|★)/gi), ...text.matchAll(/\b([0-5]\.\d)\s*(?:on|from|with|across|rating|average|\()/gi), ...text.matchAll(/\brat(?:ed|ing)\D{0,8}([0-5](?:\.\d)?)\b/gi)].map(m => Number(m[1]));
  const counts = [...text.matchAll(/\b(\d[\d,]*)\s+(?:(?:five|5)[- ]star\s+)?(?:google\s+|facebook\s+|yelp\s+)?reviews?\b/gi)].map(m => Number(m[1].replace(/,/g, "")));
  const sources = [...new Set([...text.matchAll(/\b(google|facebook|yelp|nextdoor)\b/gi)].map(m => cap(m[1].toLowerCase())))];
  return { scores: [...new Set(scores)], counts: [...new Set(counts)], sources };
}

const BAD = /\b(never (showed|came|called)|no[- ]show|terrible|horrible|worst|rude|avoid|refund|damaged?|broke|scam|disappoint\w*|waste of|would not recommend|wouldn'?t recommend|do not (use|hire)|unprofessional|late again)\b/i;
/** A quote we may show: real words, in quotation marks or on a Review line, with who said it when we know. */
function reviewOf(value) {
  const m = value.match(/^["“]?(.+?)["”]?\s*(?:[-–—~]\s*([^-–—"”()]{2,40}?)\s*)?(?:\(([^)]+)\))?\s*$/);
  if (!m) return null;
  const text = clean(m[1]).replace(/["“”]/g, "").replace(/\s*[—–]\s*/g, " - ");
  return text.split(" ").length >= 3 ? { text, name: m[2] ? clean(m[2]) : "", source: m[3] ? clean(m[3]) : "" } : null;
}
const quotesIn = text => [...text.matchAll(/["“]([^"“”]{18,400})["”]\s*(?:[-–—~,]\s*([A-Z][\w.'’]*(?:\s+[A-Z][\w.'’]*){0,2}))?/g)]
  .filter(m => m[2] || /review\w*[^.]{0,40}$/i.test(text.slice(Math.max(0, m.index - 60), m.index)))
  .map(m => ({ text: clean(m[1]).replace(/\s*[—–]\s*/g, " - "), name: m[2] ? clean(m[2]).replace(/\.$/, m[2].length < 12 ? "." : "") : "", source: "" }));

const NOT = /\b(?:don'?t|doesn'?t|do not|does not|no longer|stopped|quit|never|not|won'?t|isn'?t)\s+(?:want|wants|do|does|doing|offer|offers|offering|touch|take|taking|advertis\w+|clean|cleaning|wash|washing|the|to|any|show|list|push|\s)*\s*([^.,;]+)/gi;

/** What the hero has to answer, from "The problem to fix". Order of mention, most telling pattern first. */
const PROBLEMS = [
  ["nosite", /\bno (web)?site\b|\b(facebook|instagram) (page )?only\b|\bonly (has |have )?(a |an )?(facebook|instagram)\b|(does|do)n'?t have (a|any) (web)?site|without a (web)?site/i],
  ["mobile", /\bmobile\b|\bon (a |the |your |their |his |her )?(phone|phones|cell|iphone)( screens?)?\b|\bslow\b|\bloads?\b|out ?dated|\bold site\b|\blooks old\b|\bbroken\b|\btiny\b|\bpinch\b|\bzoom\b/i],
  ["quote", /\bquotes?\b|\bestimates?\b|\bpric(e|es|ing)\b|\b(contact|request|quote) form\b|\bno form\b|\bask for (a )?(price|work)\b|\bbook(ing)? online\b|\bonline booking\b/i],
  ["photos", /\bphotos?\b|\bpictures?\b|\bbefore[- ]and[- ]afters?\b|\bbefore\/after\b|\bgallery\b|\bstock (images?|photos?)\b|\bsee (the|any|their|his|her) work\b|\bshow (the|any|their|his|her) work\b|\bportfolio\b/i],
  ["reviews", /\breviews?\b|\btestimonials?\b|\bratings?\b|\bstars?\b/i],
  ["season", /\bseason(al)?\b|\blast[- ]minute\b|\bbook(ed|s|ing)? (too )?(early|late)\b|\btoo late\b|\bbefore the rush\b|\bin (november|december)\b/i],
  ["hours", /\bafter hours\b|\bat night\b|\bevenings?\b|\bweekends?\b|\bout on (a )?jobs?\b|\bwhile (he|she|they)('s|'re| is| are)? (working|on)\b/i],
  ["area", /\bservice area\b|\bwhich towns\b|\bwhat towns\b|\bnearby\b|\bwhere (they|he|she) works?\b|\bnext town\b|\bother towns\b|\bgoogle\b|\bsearch(es|ing)?\b|\bfind (them|him|her)\b|\brank/i],
  ["services", /\bservices?\b|\bwhat (they|he|she) (actually )?(do|does|offers?)\b|\bonly (mentions|lists|shows|talks)\b|\balso (do|does)\b|\bthink (they|he|she) only\b/i],
  ["call", /\bphone number\b|\bnumber\b|\bcalls?\b|\bcalling\b|\btap\b|\bdial\b|\breach (them|him|her)\b|\bphone\b/i],
  ["trust", /\btrust\b|\blegit\b|\bscam\b|\bunprofessional\b|\bprofessional\b|\bgeneric\b|\btemplate\b|\bwho (they|he|she) (are|is)\b|\bcookie[- ]cutter\b/i],
];
export function answersFor(text) {
  // "hard to use on a phone" is about the screen, not the phone number.
  const hits = [];
  let left = text;
  for (const [key, how] of PROBLEMS) {
    const at = left.search(how);
    if (at < 0) continue;
    hits.push([key, at]);
    if (key === "mobile") left = left.replace(new RegExp(how.source, "gi"), m => " ".repeat(m.length));
  }
  return hits.sort((a, b) => a[1] - b[1]).map(h => h[0]);
}

/** Both texts in, one business out. `notes` is what the person running it should know. */
export function readLead(briefText, factsText = "", today = new Date()) {
  const brief = read(briefText, "brief"), facts = read(factsText, "facts");
  const entries = [...brief.entries, ...facts.entries];
  const all = key => entries.filter(e => e.key === key).map(e => e.value);
  const conflicts = [], notes = [], needs = [];
  /** One value, or nothing if the lines disagree. */
  const one = (key, label, extra = [], same = words) => {
    const values = [...extra, ...all(key)].filter(v => v && !BLANK.test(v));
    const kinds = new Map(values.map(v => [same(v), v]));
    if (kinds.size > 1) { conflicts.push(`${label}: ${[...kinds.values()].map(v => `"${v}"`).join(" or ")}. Left off the page.`); return ""; }
    return values[0] ?? "";
  };

  const start = firstLine(brief.first);
  let name = start.name || "";
  const otherNames = all("name").filter(n => words(n) !== words(name));
  if (!name && otherNames.length) name = otherNames.shift();
  if (otherNames.length) conflicts.push(`Name: "${name}" or ${otherNames.map(n => `"${n}"`).join(" or ")}. Used "${name}".`);
  if (!name) return { error: 'I could not find the business name. The first line should read like "Build a website for NAME in TOWN.", or add a line "Name: ..."' };
  if (!start.name && brief.first) notes.push(`Did not understand the first line: "${brief.first}"`);

  // "Kenosha" and "Kenosha, WI" agree. "Kenosha" and "Racine" do not.
  const towns = [start.town, ...all("town")].filter(Boolean).map(title);
  const town = new Set(towns.map(t => words(t.split(",")[0]))).size > 1 ? one("town", "Town", [start.town]) : towns.sort((a, b) => b.length - a.length)[0] ?? "";

  const phones = all("phone").map(v => ({ v, p: phoneOf(v) }));
  phones.filter(x => !x.p).forEach(x => notes.push(`"Phone: ${x.v}" is not a ten digit number, so it is not on the page.`));
  const kinds = new Map(phones.filter(x => x.p).map(x => [x.p.digits, x.p]));
  if (kinds.size > 1) conflicts.push(`Phone: ${[...kinds.values()].map(p => p.show).join(" or ")}. Left off the page.`);
  const phone = kinds.size === 1 ? [...kinds.values()][0] : null;

  const email = one("email", "Email", [], s => s.toLowerCase());
  const goodEmail = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) ? email : "";
  if (email && !goodEmail) notes.push(`"Email: ${email}" does not look like an email address, so it is not on the page.`);

  // Services: what they gave us, less what they told us they don't do.
  const said = all("said");
  const refused = new Set();
  const refuse = text => text.split(/\s*(?:,|\/|\band\b|\bor\b)\s*/).forEach(t => { const key = serviceKey(t); if (key) refused.add(key); });
  for (const line of said) {
    for (const m of line.matchAll(NOT)) refuse(m[1]);
    // "No house washing", but not "No roof photos on the site".
    const no = line.match(/^no\s+((?:\S+\s+){0,2}\S+?)(?=[,.;]|$)/i);
    if (no && !/photo|picture|review|website|site|page/i.test(no[1])) refuse(no[1]);
  }
  const tradeText = all("trade").join(", ");
  const listed = all("services").flatMap(items), fromTrade = all("trade").flatMap(v => list(v.replace(/\s*\/\s*/g, ", ")));
  const seen = new Set();
  const services = (listed.length ? listed : fromTrade).map(s => ({ name: cap(s), key: serviceKey(s) })).filter(s => {
    const id = words(s.name);
    if (seen.has(id)) return false;
    seen.add(id);
    if (s.key && (refused.has(s.key) || refused.has("windows") && ["skylights", "inside", "storefront"].includes(s.key))) { conflicts.push(`Services: "${s.name}" is listed, but in "What they said" they don't do it. Left off the page.`); return false; }
    return true;
  });
  const trades = [...new Set([...tradeKeys(tradeText), ...listed.flatMap(tradeKeys), ...(tradeText || listed.length ? [] : tradeKeys(name))])].filter(t => !refused.has(t));
  const mainOf = tradeKeys(tradeText)[0], mains = listed.flatMap(tradeKeys);
  if (mainOf && mains.length && !mains.includes(mainOf)) conflicts.push(`Trade: the brief says "${tradeText}", but the services listed don't include it. The page goes by the services.`);
  const trade = (mainOf && mains.length && !mains.includes(mainOf) ? mains[0] : trades[0]) ?? "other";

  // Service area: towns when it is a list of towns, a sentence when it is one.
  const areaText = all("area").join(", ");
  const areaList = list(areaText), isTowns = areaList.length > 0 && areaList.every(a => a.split(" ").length <= 4 && !/\d|\b(within|miles?|around|surrounding|all of)\b/i.test(a));
  const area = isTowns ? [...new Set(areaList)] : [], areaPhrase = !isTowns && areaText ? areaText.replace(/\.$/, "") : "";

  let hours = one("hours", "Hours", [], s => words(s).replace(/\bto\b|\bam\b|\bpm\b/g, "").replace(/ +/g, " "));
  if (/24\s*\/\s*7|24 hours|always open/i.test(hours) && /closed/i.test(hours)) { conflicts.push(`Hours: "${hours}" says both open all day and closed. Left off the page.`); hours = ""; }

  // Rating: only when every mention agrees, and only when it helps them.
  const ratingText = [...all("rating").map(r => /star|\/|out of/i.test(r) ? r : r.replace(/^([0-5](?:\.\d)?)\b/, "$1 stars")), ...all("found")].join("\n");
  const r = ratingsIn(ratingText);
  let rating = null;
  if (r.scores.length > 1 || r.counts.length > 1 && r.scores.length) conflicts.push(`Rating: ${[...r.scores.map(s => s + " stars"), ...r.counts.map(c => c + " reviews")].join(", ")} do not agree. Left off the page.`);
  else if (r.scores.length && r.scores[0] >= 4 && r.counts[0] !== 0) rating = { score: r.scores[0].toFixed(1), count: r.counts[0] ?? 0, source: r.sources.length === 1 ? r.sources[0] : "" };
  else if (r.scores.length && r.scores[0] < 4) notes.push(`Their rating is ${r.scores[0]}, so it is not on the page.`);

  const reviews = [];
  for (const q of [...all("review").map(reviewOf), ...all("found").flatMap(quotesIn)].filter(Boolean)) {
    if (BAD.test(q.text)) { notes.push(`Left out a review that reads badly for them: "${q.text.slice(0, 60)}..."`); continue; }
    if (!reviews.some(x => words(x.text) === words(q.text))) reviews.push(q);
  }

  const since = (one("since", "In business since").match(/\b(19|20)\d{2}\b/) ?? [""])[0];
  const years = [...said, ...all("about"), ...all("found")].join(" ").match(/\b(\d{1,2})\s*(?:\+\s*)?years?\b/i);
  const sinceClash = since && years && Math.abs(today.getFullYear() - Number(since) - Number(years[1])) > 2;
  if (sinceClash) conflicts.push(`Since: ${since} does not fit "${years[0]}" in the notes. Left off the page.`);

  const owner = one("owner", "Owner").replace(/\s*\(.*$/, "").replace(/,\s*(owner|founder|since|who|he|she|they|runs|age)\b.*$/i, "");
  const problem = all("problem").join(" ");
  const site = all("site").find(s => !/^no website/i.test(s)) ?? "";
  const noSite = all("site").some(s => /^no website/i.test(s));
  if (site && noSite) conflicts.push(`Site: one line gives ${site}, another says no website was found. It does not change the page.`);
  const answers = answersFor(problem);
  if (noSite && !answers.includes("nosite")) answers.push("nosite");

  const colourText = all("colours").join(", ");
  const biz = {
    name, town: town.split(",")[0].trim(), place: town, trade, trades, tradeLabel: fromTrade.filter(t => !refused.has(serviceKey(t))).map((t, i) => i ? t.toLowerCase() === t ? t : t[0].toLowerCase() + t.slice(1) : cap(t)).join(", ").replace(/, ([^,]*)$/, " and $1"),
    owner: BLANK.test(owner) ? "" : owner, phone, email: goodEmail,
    hours: hours ? hours.split(/\s*;\s*|\s*[,.]\s*(?=(?:mon|tue|wed|thu|fri|sat|sun|closed|weekend|weekday)\w*)/i).filter(Boolean).map(cap) : [],
    services, area, areaPhrase, rating, reviews, since: sinceClash ? "" : since,
    headline: one("headline", "Headline"), intro: one("intro", "Intro"), about: all("about").join(" "), facts: all("fact").map(f => cap(f.replace(/\.$/, ""))),
    colourText, logo: one("logo", "Logo", [], s => s.toLowerCase()), design: one("design", "Design").toLowerCase(), answers, noSite, site,
    problem, promised: all("promised"), said, found: all("found"),
  };
  // Only a name to go on, and the name says the trade: "Tidewrack Power Wash" washes things.
  if (!biz.tradeLabel && !services.length && /wash|clean/i.test(name)) biz.tradeLabel = { pressure: "Pressure washing", windows: "Window cleaning", gutters: "Gutter cleaning", roof: "Roof cleaning" }[trade] ?? "";
  // A name too long for the top of a phone goes by its first half there: "Three Brothers and a Ladder".
  const first = name.split(/\s+(?=(?:window|gutter|pressure|power|exterior|soft|house|roof|holiday|christmas|cleaning|washing)\b)/i)[0];
  biz.short = name.length > 34 && first.split(" ").length > 1 && first.length >= 8 ? first : name;
  // Dashes the house style doesn't allow, in anything we show as copy.
  for (const k of ["headline", "intro", "about"]) biz[k] = biz[k].replace(/\s*[—–]\s*/g, ", ");
  biz.facts = biz.facts.map(f => f.replace(/\s*[—–]\s*/g, ", "));
  biz.hours = biz.hours.map(h => h.replace(/\s*[—–]\s*/g, " to "));
  for (const line of [...brief.unused, ...facts.unused]) notes.push(`Did not use this line: "${line.length > 90 ? line.slice(0, 90) + "..." : line}"`);
  const inNotes = [...said, ...all("found")].join(" ");
  if (!phone && !kinds.size && phoneOf(inNotes)) needs.push('There is a phone number in the notes. If it is their public one, add it as "Phone: ..."');
  const heard = Object.entries(SERVICES).filter(([key, s]) => !refused.has(key) && !services.some(x => x.key === key) && s.is.test(said.join(" "))).map(([, s]) => s.label.toLowerCase());
  if (heard.length) needs.push(`They mentioned ${heard.join(", ")}. If they sell it, add it to "Services: ..."`);
  return { biz, conflicts, notes, needs, raw: { brief: brief.raw, facts: facts.raw } };
}
