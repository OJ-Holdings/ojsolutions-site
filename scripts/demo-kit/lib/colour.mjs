// Colour maths in OKLCH, so a pink and a maroon both come out usable. Everything a design paints with goes through `on` or `tone`.
const toLin = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const toSrgb = c => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)));
export const rgb = hex => { const h = hex.replace("#", ""), f = h.length === 3 ? [...h].map(x => x + x).join("") : h; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16)); };
export function oklch(hex) {
  const [r, g, b] = rgb(hex).map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
}
const linear = ({ l, c, h }) => {
  const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
};
/** Back to hex, giving up chroma, never lightness, when the screen can't show it. */
export function hex(l, c, h) {
  let k = Math.max(0, c);
  for (let i = 0; i < 40; i++) { if (linear({ l, c: k, h }).every(v => v > -0.0005 && v < 1.0005)) break; k *= 0.94; }
  return "#" + linear({ l, c: k, h }).map(v => toSrgb(v).toString(16).padStart(2, "0")).join("");
}
const lum = h => { const [r, g, b] = rgb(h).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** Same hue at another lightness. `c` scales how strong it is. */
export const tone = (base, l, c = 1) => { const o = oklch(base); return hex(l, o.c * c, o.h); };
/** `colour`, moved lighter or darker only as far as it takes to read on `bg`. */
export function on(bg, colour, need = 4.6) {
  if (contrast(bg, colour) >= need) return colour;
  const o = oklch(colour), up = lum(bg) < 0.18;
  for (let l = o.l; up ? l <= 1 : l >= 0; l += up ? 0.01 : -0.01) { const t = hex(l, o.c, o.h); if (contrast(bg, t) >= need) return t; }
  return up ? "#ffffff" : "#0b0b0b";
}
/** Black-ish or white-ish text for a fill, tinted by it. */
export const ink = (bg, tint = bg) => contrast(bg, tone(tint, 0.2, 0.4)) >= contrast(bg, "#ffffff") ? tone(tint, 0.2, 0.4) : "#ffffff";
export const mix = (a, b, t) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
export const alpha = (h, a) => `rgb(${rgb(h).join(" ")} / ${a})`;

const NAMES = {
  "navy blue": "#14284b", navy: "#14284b", "royal blue": "#1f4fd1", "sky blue": "#4aa8e0", "light blue": "#7cc0ea", "baby blue": "#8ecae6", "dark blue": "#17386b", "bright blue": "#1f75fe", blue: "#1f5fbf", teal: "#0f7c80", turquoise: "#1fb5ad", aqua: "#2ab7ca", cyan: "#17a8c9",
  "forest green": "#1f4d3a", "dark green": "#1e4d2b", "lime green": "#84cc16", lime: "#84cc16", "kelly green": "#2f9e44", "neon green": "#7cfc00", olive: "#6b7032", mint: "#7fd1ae", green: "#2e7d43", yellow: "#f7c325", gold: "#c99a2e", mustard: "#d5a021",
  "burnt orange": "#c1521b", orange: "#f07a1f", "hot pink": "#ff2e93", pink: "#ee6fa8", magenta: "#c81d77", maroon: "#6d1a2d", burgundy: "#6d1a2d", "dark red": "#8f1d1d", red: "#c8261f", purple: "#6a3fa0", violet: "#7a4fc0", lavender: "#a690d6",
  brown: "#6b4a2f", tan: "#c8a97e", beige: "#d9c7a5", copper: "#b06a3b", bronze: "#8c6a3f", black: "#161616", charcoal: "#33383d", "dark gray": "#474c52", "dark grey": "#474c52", gray: "#7d848b", grey: "#7d848b", silver: "#aeb4ba", white: "#ffffff",
};
/** Colours out of plain words or hex codes. */
export function coloursFrom(text) {
  const found = [], missed = [];
  for (const part of String(text || "").split(/\s*[,;/&+]\s*|\s+and\s+|\s+with\s+/i).map(s => s.trim().toLowerCase()).filter(Boolean)) {
    const h = part.match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i);
    if (h) { found.push("#" + rgb(h[0]).map(v => v.toString(16).padStart(2, "0")).join("")); continue; }
    const name = Object.keys(NAMES).sort((a, b) => b.length - a.length).find(n => new RegExp(`\\b${n}\\b`).test(part));
    if (name) found.push(NAMES[name]); else missed.push(part);
  }
  return { found: [...new Set(found)], missed };
}
export const isGrey = h => oklch(h).c < 0.035;
/** Main and accent from what we were given. A single colour gets a neutral partner, not an invented second brand colour. */
export function brandPair(found) {
  const loud = found.filter(c => !isGrey(c)), quiet = found.filter(c => isGrey(c) && oklch(c).l < 0.97);
  const main = loud[0] ?? quiet[0] ?? "", accent = loud[1] ?? (loud.length && quiet.length ? quiet[0] : "");
  return { main, accent, dark: quiet.find(c => oklch(c).l < 0.4) ?? "" };
}
/** Nothing given: a starting colour per trade, so two demos in one trade still differ. */
export const FALLBACK = {
  pressure: ["#1d6fa5", "#c1521b", "#2d6a4f", "#b3261e"], windows: ["#1878b8", "#0f7c80", "#5668c9", "#d98324"], gutters: ["#a63d2f", "#2f5d50", "#335c81", "#8a5a19"],
  roof: ["#335c81", "#7a3b2e", "#2f5d50", "#4d5a86"], lights: ["#3b2f7a", "#1f4d3a", "#7a1f3d", "#1f3f6d"], other: ["#2d5d8a", "#2d6a4f", "#a63d2f", "#5a4fa0"],
};
