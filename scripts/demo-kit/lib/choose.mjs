// Which design suits this business. Trade counts most, then what they have to show, then what the page has to fix.
import washed from "../designs/washed.mjs";
import pane from "../designs/pane.mjs";
import house from "../designs/house.mjs";
import dusk from "../designs/dusk.mjs";
import ridge from "../designs/ridge.mjs";
import van from "../designs/van.mjs";
import album from "../designs/album.mjs";
import { oklch } from "./colour.mjs";

export const DESIGNS = { washed, pane, house, ridge, dusk, van, album };
const TRADE = {
  washed: { pressure: 6 }, pane: { windows: 7 }, ridge: { roof: 8, gutters: 3, pressure: 2 }, house: { gutters: 6, roof: 4, pressure: 3, windows: 1, other: 2 },
  dusk: { lights: 9 }, van: { pressure: 3, windows: 3, gutters: 3, roof: 3, lights: 2, other: 5 }, album: { pressure: 3, windows: 3, gutters: 2, roof: 3, lights: 4, other: 3 },
};
export function choose({ biz, media, answer, main, seed, wanted }) {
  if (wanted === "album" && !media.photos.length && !media.pairs.length) return { error: "The album design needs photos of their work. Add --photos, or pick another design." };
  if (wanted) return DESIGNS[wanted] ? { id: wanted, why: "you asked for it", others: [] } : { error: `There is no design called "${wanted}". Pick one of: ${Object.keys(DESIGNS).join(", ")}.` };
  const shots = media.photos.length + media.pairs.length, scores = Object.keys(DESIGNS).map((id, i) => {
    const why = []; let n = TRADE[id][biz.trade] ?? 0;
    if (n >= 5) why.push(`${biz.trade === "other" ? "any trade" : biz.trade} is what it was drawn for`);
    if (id === "album") { if (shots < 2) n = -9; else { n += Math.min(shots, 5); why.push(`${shots} photos to show`); } }
    else if (shots >= 3) n -= 1;
    if (id === "house" && biz.trades.length > 1) { n += 2; why.push("more than one part of the house"); }
    if (id === "van" && answer === "call") { n += 4; why.push("the phone number is the problem, and here it is the biggest thing on the page"); }
    if (id === "van" && oklch(main).c > 0.2) { n += 1; why.push("a loud colour looks right on a truck"); }
    if (id === "van" && !biz.phone) n -= 4;
    if (id === "album" && answer === "photos") n += 2;
    // A nudge from the name, so two similar businesses don't always land on the same one.
    return { id, n: n + ((seed >>> (i * 4)) % 16) / 10, why };
  }).sort((a, b) => b.n - a.n);
  return { id: scores[0].id, why: scores[0].why.join(", ") || "closest fit for the trade", others: scores.slice(1).filter(s => s.n > 3).map(s => s.id) };
}
