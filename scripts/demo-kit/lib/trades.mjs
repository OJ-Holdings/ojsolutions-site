// The trades and services we know. Used to pick a design, a drawing and a plain "For ..." line. A service that isn't here still shows, by name.
export const SERVICES = {
  house: { label: "House washing", trade: "pressure", is: /\b(house|home|siding|vinyl|exterior|stucco|brick)\b.*\b(wash|clean)|\bsoft ?wash|\bhouse ?wash|\bsiding\b/i },
  driveway: { label: "Driveways", trade: "pressure", is: /\b(drive ?ways?|concrete|side ?walks?|walk ?ways?|flat ?work|garage floors?|parking)\b/i },
  pool: { label: "Pool decks", trade: "pressure", is: /\bpool\b/i },
  pavers: { label: "Pavers", trade: "pressure", is: /\bpavers?\b/i },
  deck: { label: "Decks and patios", trade: "pressure", is: /\b(decks?|porch(es)?)\b/i },
  patio: { label: "Patios", trade: "pressure", is: /\bpatios?\b/i },
  fence: { label: "Fences", trade: "pressure", is: /\bfenc(e|es|ing)\b/i },
  graffiti: { label: "Graffiti removal", trade: "pressure", is: /\bgraffiti\b/i },
  rust: { label: "Rust and stain removal", trade: "pressure", is: /\b(rust|oil|stains?)\b/i },
  roof: { label: "Roof washing", trade: "roof", is: /\broofs?\b|\bshingles?\b/i },
  solar: { label: "Solar panel cleaning", trade: "windows", is: /\bsolar\b/i },
  screens: { label: "Screens", trade: "windows", is: /\bscreens?\b/i },
  hardwater: { label: "Hard water stains", trade: "windows", is: /\bhard ?water\b/i },
  skylights: { label: "Skylights", trade: "windows", is: /\bsky ?lights?\b/i },
  inside: { label: "Inside windows", trade: "windows", is: /\b(inside|interior)\b(?!.*\b(out|outside|exterior)\b).*\b(windows?|glass)\b/i },
  storefront: { label: "Storefronts", trade: "windows", is: /\bstore ?fronts?\b/i },
  windows: { label: "Window cleaning", trade: "windows", is: /\bwindows?\b|\bglass\b|\bstorefronts?\b/i },
  guards: { label: "Gutter guards", trade: "gutters", is: /\bgutter (guards?|covers?|screens?)\b|\bguards\b/i },
  brighten: { label: "Gutter brightening", trade: "gutters", is: /\bgutter (brighten|whiten|face|wash)\w*/i },
  downspout: { label: "Downspouts", trade: "gutters", is: /\bdown ?spouts?\b/i },
  gutters: { label: "Gutter cleaning", trade: "gutters", is: /\bgutters?\b|\beaves?troughs?\b/i },
  lights: { label: "Holiday lighting", trade: "lights", is: /\b(holiday|christmas|xmas|permanent|roofline|event|landscape)\b.*\blight|\blights?\b|\blighting\b/i },
  takedown: { label: "Takedown", trade: "lights", is: /\btake ?down\b|\blight removal\b/i },
  storage: { label: "Storage", trade: "lights", is: /\bstorage\b/i },
  garland: { label: "Wreaths and garland", trade: "lights", is: /\b(wreaths?|garlands?)\b/i },
  trees: { label: "Trees and bushes", trade: "lights", is: /\btrees?\b|\bbushes\b|\bshrubs?\b/i },
  pressure: { label: "Pressure washing", trade: "pressure", is: /\b(pressure|power) ?wash\w*/i },
  snow: { label: "Snow removal", trade: "other", is: /\bsnow\b/i },
  commercial: { label: "Commercial", trade: "other", is: /\bcommercial\b/i },
};
// Most telling first: "gutter guards" is guards, "Christmas light takedown" is takedown.
const ORDER = ["guards", "brighten", "downspout", "takedown", "storage", "garland", "hardwater", "solar", "screens", "graffiti", "skylights", "lights", "gutters", "roof", "skylights", "inside", "storefront", "windows", "pool", "deck", "pavers", "patio", "fence", "driveway", "house", "rust", "pressure", "trees", "snow", "commercial"];
export const serviceKey = text => ORDER.find(k => SERVICES[k].is.test(text)) ?? "";

const TRADES = {
  pressure: /\b(pressure|power|soft|house|driveway|exterior)[- ]?(wash|clean)\w*|\bexterior cleaning\b/i,
  windows: /\bwindows?\b|\bglass\b/i,
  gutters: /\bgutters?\b/i,
  roof: /\broof (wash|clean|treat|soft)\w*|\broofs\b/i,
  lights: /\b(holiday|christmas|xmas|permanent|roofline)\b.*\blight|\blighting\b|\blight install/i,
};
/** Which of our trades a text is about, in the order it says them. */
export function tradeKeys(text) {
  const hits = Object.entries(TRADES).map(([k, how]) => [k, String(text).search(how)]).filter(h => h[1] >= 0).sort((a, b) => a[1] - b[1]).map(h => h[0]);
  const key = serviceKey(text);
  if (!hits.length && key && SERVICES[key].trade !== "other") hits.push(SERVICES[key].trade);
  return hits;
}
