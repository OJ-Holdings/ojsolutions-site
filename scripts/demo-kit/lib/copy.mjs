// Every line a demo can say. The validator reads this same file, so words that are not in here and not in the
// lead's own facts fail the check. {slots} are filled from the facts; a line whose slot is empty is not used.
// Rules: plain, short, no claims about the business (free, insured, best, same day, years), no em dashes.

/** Hero headlines. `for`: which trades. `to`: which problem it answers ("any" fits all). Two parts, so a design can break or colour them. */
export const HEADLINES = [
  // Pressure washing
  { for: ["pressure"], to: ["photos"], say: ["Same driveway,", "just clean."], needs: "pair:driveway" },
  { for: ["pressure"], to: ["photos"], say: ["See what was", "under the dirt."], needs: "photos" },
  { for: ["pressure"], to: ["quote"], say: ["Point at the dirt.", "We'll price it."] },
  { for: ["pressure"], to: ["call"], say: ["See dirt?", "Here's the number."], needs: "phone" },
  { for: ["pressure"], to: ["area"], say: ["Dirt gets around.", "So do we."] },
  { for: ["pressure"], to: ["services"], say: ["If it lives outside,", "it needs a wash."] },
  { for: ["pressure"], to: ["any", "nosite", "mobile"], say: ["Your driveway", "used to be lighter."] },
  { for: ["pressure"], to: ["any", "nosite", "trust"], say: ["That dark patch", "isn't shade."] },
  { for: ["pressure"], to: ["any", "mobile", "season", "hours"], say: ["The rain", "won't do it."] },
  // Window cleaning
  { for: ["windows"], to: ["photos"], say: ["Same window.", "Now look."], needs: "photos" },
  { for: ["windows"], to: ["quote"], say: ["Count your windows.", "Leave the rest to us."] },
  { for: ["windows"], to: ["call"], say: ["Can't see out?", "Call us."], needs: "phone" },
  { for: ["windows"], to: ["area"], say: ["Clear glass", "for {town}."], needs: "town" },
  { for: ["windows"], to: ["any", "nosite", "mobile", "quote"], say: ["You paid", "for the view."] },
  { for: ["windows"], to: ["any", "trust", "services", "hours"], say: ["Look through it,", "not at it."] },
  { for: ["windows"], to: ["any", "season", "mobile"], say: ["The sun shows", "everything."] },
  // Gutters
  { for: ["gutters"], to: ["call"], say: ["Put the ladder back.", "Call us."], needs: "phone" },
  { for: ["gutters"], to: ["quote"], say: ["Get a gutter price", "without the ladder."] },
  { for: ["gutters", "roof"], to: ["area"], say: ["It rains", "on the whole street."] },
  { for: ["gutters"], to: ["any", "season", "nosite", "services"], say: ["You'll think of your gutters", "when it rains."] },
  { for: ["gutters"], to: ["any", "mobile", "trust", "hours"], say: ["Water belongs", "in the gutter."] },
  // Roofs
  { for: ["roof"], to: ["any", "nosite", "photos", "trust"], say: ["Those black streaks", "aren't shadows."] },
  { for: ["roof"], to: ["any", "mobile", "quote", "services", "hours"], say: ["When did you last", "look at your roof?"] },
  { for: ["roof"], to: ["call"], say: ["Seen your roof lately?", "Call us."], needs: "phone" },
  // Holiday lighting
  { for: ["lights"], to: ["any", "nosite", "photos", "trust"], say: ["Be the house", "people slow down for."] },
  { for: ["lights"], to: ["any", "services", "mobile"], say: ["You pick the colors.", "We climb the ladder."] },
  { for: ["lights"], to: ["quote", "season", "hours"], say: ["Everyone asks in December.", "Ask now."] },
  { for: ["lights"], to: ["call"], say: ["Call before", "the neighbors do."], needs: "phone" },
  { for: ["lights"], to: ["area"], say: ["Lights on", "in {town}."], needs: "town" },
  // Anything else, or more than one trade
  { for: ["many"], to: ["any", "services", "nosite"], say: ["Everything your", "garden hose can't do."] },
  { for: ["other", "many"], to: ["any", "quote", "mobile", "services", "nosite", "trust", "hours", "season"], say: ["Tell us what", "needs doing."] },
  { for: ["other", "many"], to: ["call"], say: ["Got a job?", "Here's the number."], needs: "phone" },
  { for: ["other", "many"], to: ["photos"], say: ["Look at the work,", "then call."], needs: "photos" },
  { for: ["other", "many"], to: ["area"], say: ["Working in", "{town}."], needs: "town" },
  // Used when a customer's words are the answer: the review carries the hero, the headline points at it.
  { for: ["pressure", "windows", "gutters", "roof", "lights", "other", "many"], to: ["reviews"], say: ["Ask the people", "we've worked for."], needs: "review" },
];

/** The line under the headline. This is the direct answer to "The problem to fix". First one whose slots are all there wins. */
export const ANSWERS = {
  quote: ["Pick the job, say where, leave a number. {first} gets back to you with a price.", "Pick the job, say where, leave a number. We'll get back to you with a price."],
  call: ["Tap the number and ask for {first}.", "Tap the number and tell us what you've got."],
  photos: ["Look at the jobs first, then ask us for a price.", "Tell us what needs doing and where. We'll get back to you with a price."],
  reviews: ["Read what they wrote, then ask us for a price."],
  services: ["Here's all of it on one page. Tap the one you need.", "Tell us what needs doing and where. We'll get back to you with a price."],
  area: ["{?towns}If you see your town, send us the job. If you don't, ask anyway.", "We work {areaPhrase}.", "We work in {town}. Send us your street and what needs doing."],
  nosite: ["What we do, where we work and how to reach us, all right here.", "Tell us what needs doing and where. We'll get back to you with a price."],
  mobile: ["It's all on this one page. Tap what you need and leave a number."],
  season: ["Ask now and pick your day before the rush."],
  hours: ["Think of it at ten at night? Send it then. The form is always open."],
  trust: ["{first} runs {name}. Here's what we do and how to reach us.", "Here's what we do, where we work and how to reach us."],
  any: ["Tell us what needs doing and where. We'll get back to you with a price."],
};

/** What each kind of service is for, said from the customer's side. Never how this business does it. */
export const SERVICE_LINES = {
  house: ["For siding that's gone green or gray.", "For the side of the house the sun never hits."],
  driveway: ["For concrete that's gone dark.", "For tire marks, moss and old dirt."],
  deck: ["For boards and stone that are slick or gray.", "Before the chairs come back out."],
  fence: ["For wood and vinyl that's turned green.", "For the side you see and the side they see."],
  graffiti: ["For walls somebody else signed."],
  rust: ["For the orange marks that won't scrub off.", "For spots a broom won't shift."],
  roof: ["For black streaks and moss on the shingles.", "For the part of the house you can't see from the porch."],
  solar: ["For panels with a coat of dust and pollen."],
  screens: ["For screens that hold on to the dust.", "Clean glass behind a dusty screen still looks dusty."],
  hardwater: ["For the white spots the sprinkler left."],
  windows: ["For glass with a season of weather on it.", "For rain spots, pollen and fingerprints."],
  guards: ["For gutters under trees that never stop dropping."],
  brighten: ["For the dark stripes on the front of the gutter."],
  downspout: ["For gutters that look clear but still back up.", "Where the water goes when the gutter is clear."],
  gutters: ["For leaves, seeds and whatever else landed up there.", "For water that comes over the front edge."],
  lights: ["For the roofline, the peaks and the porch.", "For the part of the house the street sees."],
  takedown: ["For the ladder day nobody wants in January."],
  storage: ["For the boxes that take over the garage."],
  garland: ["For doors, railings and lamp posts."],
  trees: ["For the tree out front that deserves it."],
  pressure: ["For concrete, brick, siding and wood that's gone dark."],
  snow: ["For the morning you need the driveway."],
  commercial: ["For storefronts, offices and rentals."],
};

/** General truths about the trade. Not about this business. Fills out a page when we know little. */
export const WORTH_KNOWING = {
  pressure: [["Shade keeps it damp", "Concrete and siding on the shady side dry slowest. That's where the green starts."], ["A broom only moves it", "Concrete is full of tiny holes. Dirt sits down in them, and sweeping goes over the top."], ["Look when it's wet", "After rain, dirty concrete looks darker and patchy. That's the easiest time to spot it."]],
  windows: [["Rain isn't the problem", "The dust already on the glass is. Rain just rearranges it."], ["Check at sundown", "Low sun shows every streak and spot. Noon hides them."], ["Don't forget the screens", "A dusty screen drops its dust on the glass the first time it rains."]],
  gutters: [["Look for the stripe", "Dirt lines down the front of a gutter mean water has been going over the edge."], ["One clog backs up the lot", "A single blocked downspout can fill the whole run."], ["Spring fills them too", "Seeds and blossom come down long before the leaves do."]],
  roof: [["The streaks are alive", "Black streaks on shingles are usually algae. It likes the shady side."], ["Moss holds water", "It works like a wet sponge on the shingles."], ["Look from across the street", "You can see most of a roof from there, no ladder needed."]],
  lights: [["Start with the roofline", "It's the line everyone sees from the street. Trees and bushes come after."], ["Pick the color first", "Warm white or color changes everything else."], ["Know your outlets", "Take a look at where the outside ones are before you ask for a price."]],
  other: [],
};

export const UI = {
  strip: "Website demo by OJ Solutions. Not a live site yet.",
  credit: "Website demo by OJ Solutions",
  creditMore: "Quote requests here are not sent.",
  skip: "Skip to content",
  call: "Call", callName: "Call {name}", callNumber: "Call {phone}", callUs: "Call us", orCall: "Or call",
  quote: "Get a quote", quoteFor: "Get a quote for this", email: "Email", menu: "Menu",
  nav: { services: "Services", work: "Our work", area: "Where we work", reviews: "Reviews", quote: "Get a quote" },
  services: { pressure: "What we wash", windows: "What we clean", gutters: "What we do up there", roof: "What we do up there", lights: "What we light up", other: "What we do", many: "What we do" },
  servicesNote: "Tap one to start a quote.",
  work: "Our work", workPair: "Before and after", drag: "Drag to compare", before: "Before", after: "After",
  area: "Where we work", areaAsk: "Not sure if you're in range? Send your address and ask.",
  hours: "Hours", contact: "Reach us", owner: "Owner", since: "Since {since}",
  reviews: "What customers wrote", reviewBy: "{reviewer}", onSource: "on {source}", customer: "Customer review",
  ratingOn: "{score} on {source}", ratingFrom: "{score} from {count} {source} reviews", ratingPlain: "{score} from {count} reviews", stars: "{score} out of 5",
  about: "Who you'll be dealing with", facts: "Good to know",
  worth: { pressure: "Before you wash it", windows: "Before you clean them", gutters: "Before it rains", roof: "Before you climb up", lights: "Before you decorate", other: "" },
  form: {
    title: { pressure: "What needs washing?", windows: "What needs cleaning?", gutters: "What needs clearing?", roof: "What needs cleaning?", lights: "What do you want lit?", other: "What needs doing?", many: "What needs doing?" },
    pick: "Pick what you need", else: "Something else", where: "Where is it?", whereHint: "Street and town", name: "Your name", phone: "Your phone", more: "Anything we should know?",
    send: "Get my quote", missing: "Add a phone number so we can get back to you.", noscript: "This demo form needs JavaScript.",
    done: "This is a demo, so nothing was sent.", would: "On the live site, {name} would get this right away:", again: "Start over",
    sum: { what: "Job", where: "Where", who: "Name", phone: "Phone", more: "Note" }, blank: "Not filled in",
  },
  tryWash: "Go on, wash it.", washAgain: "Get it dirty again", tryWipe: "Wipe the glass", lightsOn: "Lights on", lightsOff: "Lights off", lightsPick: "Try a color", warm: "Warm white", multi: "Every color", ours: "Our colors",
  top: "Back to top", photoAlt: "{label}, photo from {name}", photoPlain: "Job photo from {name}", beforeAlt: "{label} before", afterAlt: "{label} after", beforePlain: "Before the job", afterPlain: "After the job", logoAlt: "{name} logo",
  meta: "A private website demo by OJ Solutions for {name}.", title: "{name} | Website demo", card: "Website demo",
  windowsCount: "How many windows?", fewer: "One fewer", moreOne: "One more", addCount: "Add {n} to my quote", countLine: "About {n} windows",
};

/** Slots: every value here comes from the lead. */
export function slots(biz) {
  const first = biz.owner && !/[,&]|\band\b/i.test(biz.owner) ? biz.owner.split(" ")[0] : "";
  const near = biz.area.slice(0, 4), more = biz.area.length > 4;
  return {
    name: biz.name, town: biz.town, place: biz.place, first, owner: biz.owner, phone: biz.phone?.show ?? "", since: biz.since, areaPhrase: biz.areaPhrase,
    towns: near.length > 1 ? near.slice(0, -1).join(", ") + (more ? ", " : " and ") + near.at(-1) + (more ? " and more" : "") : "",
    trade: biz.tradeLabel, score: biz.rating?.score ?? "", count: biz.rating?.count ? String(biz.rating.count) : "", source: biz.rating?.source ?? "",
  };
}
/** A line with its slots filled, or "" if one is empty. */
export function say(line, values) {
  let ok = true;
  // {?slot} says "only use this line if we have it" and prints nothing.
  const out = String(line).replace(/\{\?(\w+)\}/g, (_, k) => { if (!values[k]) ok = false; return ""; }).replace(/\{(\w+)\}/g, (_, k) => { const v = values[k]; if (v === undefined || v === "") ok = false; return v ?? ""; });
  return ok ? out : "";
}
/** All lines, for the validator. */
export function allLines() {
  const out = [];
  const walk = v => { if (typeof v === "string") out.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") Object.values(v).forEach(walk); };
  HEADLINES.forEach(h => out.push(...h.say, h.say.join(" ")));
  [ANSWERS, SERVICE_LINES, WORTH_KNOWING, UI].forEach(walk);
  return [...new Set(out.filter(Boolean))];
}
