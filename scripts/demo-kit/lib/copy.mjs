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
  { for: ["windows"], to: ["quote"], say: ["How many windows?", "We'll price it."] },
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
  quote: ["Pick the job, say where, leave your phone number. {first} gets back to you with a price.", "Pick the job, say where, leave your phone number. We'll get back to you with a price."],
  call: ["Call and ask for {first}.", "Call and tell us what you've got."],
  photos: ["Tell us what you've got and we'll get you a price."],
  reviews: ["Their words, not ours. Ask us for a price when you're ready."],
  services: ["Tap the one you need and we'll get you a price.", "Tell us what needs doing and where. We'll get back to you with a price."],
  area: ["{?towns}Find your town, then ask us for a price. Not on the list? Ask anyway.", "We work {areaPhrase}.", "We work in {town}. Send us your street and what needs doing."],
  nosite: ["{?town}Tell us the street and what needs doing. We'll get back to you with a price.", "Tell us what needs doing and where. We'll get back to you with a price."],
  lights: ["Tell us your street and what you want lit. We'll get back to you with a price."],
  mobile: ["Pick what you need, leave your number, and we'll call you back."],
  season: ["Ask now and pick your day before the rush."],
  hours: ["Think of it at ten at night? Send it then. The form is always open."],
  trust: ["{first} runs {name}. Ask anything you want before you book.", "Ask us anything you want before you book."],
  any: ["Tell us what needs doing and where. We'll get back to you with a price."],
};

/** What each service gets rid of. True of the trade, never how this business does it or what it promises, because we don't know. */
export const SERVICE_LINES = {
  house: ["Green, cobwebs and dust, washed off the outside walls.", "Algae off the shady side, dust off the sunny one.", "Get the siding back to the color you picked."],
  driveway: ["Tire marks, moss and dark patches, washed out.", "Gum, leaf stains and slick spots off the concrete.", "Get the concrete back to one color.", "For the dirt a broom and hose leave behind."],
  pool: ["Slick spots and sunscreen stains off the deck.", "Get the green out of the corners."],
  pavers: ["Moss and weeds out from between the stones.", "Get the color back in the stones."],
  deck: ["Gray, slick boards, cleaned up.", "Green and old leaf stains off the boards.", "Get the winter off it."],
  patio: ["Green and leaf stains off the stone.", "Slick spots and moss off the stone."],
  fence: ["Green off the vinyl, gray off the wood.", "Algae and sprinkler stains off the panels."],
  graffiti: ["Paint somebody else put there, taken off."],
  rust: ["Orange marks that won't scrub off by hand."],
  roof: ["Black streaks and moss off the shingles.", "Takes off the dark stripes you see from the street.", "Moss off the edges and the shady side."],
  solar: ["Dust, pollen and bird mess off the panels."],
  screens: ["Dust out of the mesh, dirt out of the tracks.", "Pollen washed out of the mesh."],
  hardwater: ["White sprinkler spots, worked off the glass."],
  skylights: ["Pollen and bird mess off the glass overhead."],
  inside: ["Fingerprints, dog noses and cooking film off the glass.", "Little handprints and smudges off the glass."],
  storefront: ["Handprints and street dust off the front glass.", "Clean glass before the first customer."],
  windows: ["Rain spots, pollen and road dust off the glass.", "Dried-on bugs and sprinkler spots off the glass.", "Gets rid of the haze you see when the sun is low.", "Cobwebs out of the corners, dirt off the glass."],
  guards: ["Covers that keep leaves out of the gutter."],
  brighten: ["Dark stripes off the front of the gutter."],
  downspout: ["Clears the pipe so water gets to the ground.", "Gets the clog out so the gutter can drain."],
  gutters: ["Leaves, seeds and shingle grit, cleared out.", "So the rain goes down the spout, not over the edge.", "Wet leaves and little trees, pulled out.", "Leaves out before the next hard rain."],
  lights: ["Along the roofline, where the whole street sees them.", "Peaks, eaves and the front porch."],
  takedown: ["So you're not on a ladder in January."],
  storage: ["So the boxes don't take over your garage."],
  garland: ["On doors, railings and lamp posts."],
  trees: ["Lights in the trees and bushes out front."],
  pressure: ["Concrete, brick, siding and wood, washed."],
  snow: ["So you can get out of the driveway."],
  commercial: ["For storefronts, offices and rentals."],
};

/** General truths about the trade. Not about this business. Fills out a page when we know little. */
export const WORTH_KNOWING = {
  pressure: [["Shade keeps it damp", "Concrete and siding on the shady side dry slowest. That's where the green starts."], ["A broom only moves it", "Concrete is full of tiny holes. Dirt sits down in them, and sweeping goes over the top."], ["Look when it's wet", "After rain, dirty concrete looks darker and patchy. That's the easiest time to spot it."]],
  windows: [["Wipe a finger across it", "If the outside glass feels gritty, that's dust and pollen, not old glass."], ["Check at sundown", "Low sun shows every streak and spot. Noon hides them."], ["Don't forget the screens", "A dusty screen drops its dust on the glass the first time it rains."]],
  gutters: [["Look for the stripe", "Dirt lines down the front of a gutter mean water has been going over the edge."], ["One clog backs up the whole run", "A blocked downspout can fill a gutter that was cleaned last month."], ["Spring fills them too", "Maple seeds and pollen come down long before the leaves do."]],
  roof: [["Black streaks spread", "They're usually algae, and the shady side gets it first."], ["Moss holds water", "It works like a wet sponge on the shingles."], ["Look from across the street", "You can see most of a roof from there, no ladder needed."]],
  lights: [["Start with the roofline", "It's the line everyone sees from the street. Trees and bushes come after."], ["Pick the color first", "It's hard to make warm white and color work on the same house."], ["Know your outlets", "Take a look at where the outside ones are before you ask for a price."]],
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
  services: { pressure: "What we wash", windows: "What we clean", gutters: "What we do up there", roof: "What we take care of", lights: "What we light up", other: "What we do", many: "What we do" },
  servicesNote: "Tap one to start a quote.",
  work: "Our work", workPair: "Before and after", drag: "Drag to compare", before: "Before", after: "After",
  area: "Where we work", areaAsk: ["Not sure if you're in range? Send your address and ask.", "Don't see your town? Ask us.", "A little outside of that? Ask anyway."],
  hours: "Hours", contact: "Reach us", owner: "Owner", since: "Since {since}",
  reviews: "What customers wrote", reviewBy: "{reviewer}", onSource: "on {source}", customer: "Customer review",
  ratingOn: "{score} on {source}", ratingFrom: "{score} from {count} {source} reviews", ratingPlain: "{score} from {count} reviews", stars: "{score} out of 5",
  about: "Who we are", facts: "Good to know",
  worth: { pressure: "Why it gets dirty", windows: "How to tell they need it", gutters: "Before it rains", roof: "Check yours from the ground", lights: "Before you decorate", other: "" },
  form: {
    title: { pressure: "What needs washing?", windows: "What needs cleaning?", gutters: "What needs clearing?", roof: "What needs cleaning?", lights: "What do you need?", other: "What needs doing?", many: "What needs doing?" },
    pick: "Pick what you need", else: "Something else", where: "Where is it?", whereHint: "Street and town", name: "Your name", phone: "Your phone", more: "Anything we should know?", hint: { pressure: "Like a driveway or a deck", windows: "Like the front windows", gutters: "Like the back gutter", roof: "Like moss on one side", lights: "Like the roofline", other: "Tell us in a few words" },
    send: "Get my quote", missing: "Add a phone number so we can get back to you.", noscript: "This demo form needs JavaScript.",
    done: "This is a demo, so nothing was sent.", would: "On the live site, {name} would get this right away:", again: "Start over",
    sum: { what: "Job", count: "Windows", where: "Where", who: "Name", phone: "Phone", more: "Note" }, blank: "Not filled in",
  },
  tryWash: "Try washing it.", washAgain: "Get it dirty again", tryWipe: "Wipe the glass", lightsOn: "Lights on", lightsOff: "Lights off", lightsPick: "Try a color", warm: "Warm white", multi: "Every color", ours: "Our colors",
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
