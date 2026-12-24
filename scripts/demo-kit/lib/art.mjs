// Small drawing helpers the designs share.
import { mulberry } from "./photos.mjs";
export const n = x => Math.round(x * 10) / 10;
/** A ragged wet edge across `w`, filled to the bottom. */
export function edge(seed, w = 1440, h = 60, steps = 90, rough = 1) {
  const r = mulberry(seed); let y = h * 0.5, d = `M0 ${h}V${n(y)}`;
  for (let i = 1; i <= steps; i++) { y += (r() - 0.5) * h * 0.42 * rough; y = Math.min(h * 0.86, Math.max(h * 0.08, y)); d += `L${n(i * w / steps - (r() * w / steps) * 0.5)} ${n(y)}`; }
  return d + `L${w} ${n(y)}V${h}Z`;
}
export const uri = svg => `url("data:image/svg+xml,${svg.replace(/#/g, "%23").replace(/"/g, "'").replace(/</g, "%3C").replace(/>/g, "%3E").replace(/\n/g, "")}")`;
/** Longest line and longest word, so display type can be sized to fit without measuring. */
export const fit = lines => `--l:${Math.max(...lines.map(s => s.length))};--w:${Math.max(...lines.flatMap(s => s.split(/\s+/)).map(s => s.length))}`;
/** Breaks a long name into lines of about the same length. */
export function lines(text, max) {
  const words = text.split(/\s+/), count = Math.max(1, Math.ceil(text.length / max)); let best = null;
  const go = (i, left, acc) => { if (left === 1) { const all = [...acc, words.slice(i).join(" ")], worst = Math.max(...all.map(s => s.length)); if (words.slice(i).length && (!best || worst < best.worst)) best = { worst, all }; return; } for (let j = i + 1; j <= words.length - left + 1; j++) go(j, left - 1, [...acc, words.slice(i, j).join(" ")]); };
  if (words.length > 22) return [text];
  go(0, Math.min(count, words.length), []);
  return best?.all ?? [text];
}
