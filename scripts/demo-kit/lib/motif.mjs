// A small drawing out of the business's own name: a ladder for Three Brothers and a Ladder, a half moon for Halfmoon Window Co.
// It stands in until we have their real logo. No match, no drawing. Drawn in a 100 by 100 box; a is the main colour, b the second.
const line = (d, c, w = 6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, fill = (d, c) => `<path d="${d}" fill="${c}"/>`, dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const around = (count, draw) => Array.from({ length: count }, (_, i) => `<g transform="rotate(${i * 360 / count} 50 50)">${draw}</g>`).join("");
export const MOTIFS = [
  ["half moon", /half ?-?moon/i, (a, b) => dot(50, 50, 40, b).replace("/>", ' opacity=".28"/>') + fill("M50 10a40 40 0 0 1 0 80z", a)],
  ["moon", /\bmoon|\blunar\b/i, a => fill("M66 12A42 42 0 1 0 88 66 34 34 0 1 1 66 12z", a)],
  ["flamingo", /\bflamingo/i, (a, b) => line("M50 60V94M57 60l9 15-12 9", b, 3.2) + fill("M34 50c4-15 26-19 42-9l16 1c-3 16-20 25-37 23-13-1-23-6-21-15z", a) + line("M38 47C16 43 20 29 31 26c12-3 14-15 4-18-6-2-11 2-11 7", a, 7.5) + fill("M27 9c-7 1-12 6-13 14l11-5z", b)],
  ["lantern", /\blantern|\blamp\b/i, (a, b) => line("M38 20a12 12 0 0 1 24 0", a, 5) + fill("M30 26h40l8 12H22zM26 82h48v9H26z", a) + fill("M31 42h38l-4 37H35z", b) + line("M50 42v37", a, 4)],
  ["kettle", /\bkettle/i, (a, b) => line("M30 40a20 20 0 0 1 40 0", b, 6) + fill("M28 40h44c12 10 14 28 7 45H21c-7-17-5-35 7-45zM76 52l18-9v9L82 66z", a) + dot(50, 38, 5, b)],
  ["ladder", /\bladder/i, a => `<g transform="rotate(14 50 50)">${line("M35 6V94M65 6V94", a, 7)}${line("M35 20H65M35 38H65M35 56H65M35 74H65", a, 6)}</g>`],
  ["anchor", /\banchor|\bnavy\b|\bcaptain|\bsailor|\bnautical/i, a => `<circle cx="50" cy="18" r="8" fill="none" stroke="${a}" stroke-width="6"/>` + line("M50 28V88M34 40H66M16 58c2 20 16 30 34 30s32-10 34-30M16 58l-7 9M16 58l11 5M84 58l7 9M84 58l-11 5", a, 7)],
  ["heron", /\bheron|\begret|\bcrane\b/i, (a, b) => line("M52 58V95M60 58V95", b, 3) + fill("M34 46c14-12 38-8 58 14-20 6-46 8-56-2z", a) + line("M40 50C24 44 40 32 34 20c-2-5-6-6-10-5", a, 6) + fill("M26 11L4 19l22 2z", b)],
  ["bird", /\b(eagle|hawk|falcon|osprey|robin|cardinal|raven|crow|blue ?jay|sparrow|swallow|bird|gull)/i, a => fill("M2 38c18-16 34-12 48 8 14-20 30-24 48-8-16-2-28 6-34 22-4 10-9 14-14 14s-10-4-14-14C30 44 18 36 2 38z", a)],
  ["paw print", /\b(bear|wolf|fox|dog|cat|tiger|lion|panther|bulldog|hound|husky|cougar|badger)s?\b/i, a => fill("M50 46c14 0 28 16 26 30-2 11-15 9-26 9s-24 2-26-9c-2-14 12-30 26-30z", a) + `<ellipse cx="18" cy="42" rx="9" ry="12" fill="${a}"/><ellipse cx="38" cy="24" rx="9.500" ry="13" fill="${a}"/><ellipse cx="62" cy="24" rx="9.500" ry="13" fill="${a}"/><ellipse cx="82" cy="42" rx="9" ry="12" fill="${a}"/>`],
  ["bee", /\b(bee|bees|honey|hive|bumble)\b/i, (a, b) => `<ellipse cx="36" cy="28" rx="15" ry="20" fill="${b}" opacity=".55" transform="rotate(-24 36 28)"/><ellipse cx="62" cy="28" rx="15" ry="20" fill="${b}" opacity=".55" transform="rotate(24 62 28)"/>` + fill("M20 60a30 22 0 0 1 60 0 30 22 0 0 1-60 0z", a) + line("M38 41v38M52 38v44M66 42v36", b, 6)],
  ["pine tree", /\b(pine|pines|evergreen|spruce|fir|cedar|timber|forest)\b/i, (a, b) => fill("M44 78h12v18H44z", b) + fill("M50 4l22 30H60l18 24H64l20 24H16l20-24H22l18-24H28z", a)],
  ["tree", /\b(oak|maple|elm|willow|birch|orchard|grove|ash|woods?)\b/i, (a, b) => line("M50 94V54M50 70l14-14M50 64L38 52", b, 7) + fill("M50 6c16 0 22 10 22 16 12 0 18 10 16 20s-14 16-24 12c-8 8-20 8-28 0-10 4-22-2-24-12s4-20 16-20C28 16 34 6 50 6z", a)],
  ["leaf", /\b(leaf|leaves|clover|fern|garden|green)\b/i, (a, b) => fill("M14 86C6 40 36 10 90 10c2 52-28 84-64 72z", a) + line("M12 92C28 62 48 44 72 28", b, 5)],
  ["mountain", /\b(mountain|summit|peak|ridge|alpine|highland|everest)s?\b/i, (a, b) => fill("M2 86L38 22l20 34 10-14 30 44z", a) + fill("M38 22l13 22-8-4-6 8-7-7-6 6z", b)],
  ["waves", /\b(wave|tide|tidal|tidewrack|ocean|coast|coastal|bay|beach|surf|shore|harbor|lake|river|creek)s?\b/i, (a, b) => line("M4 34c12-14 20-14 31 0s19 14 30 0 19-14 31 0", a, 8) + line("M4 56c12-14 20-14 31 0s19 14 30 0 19-14 31 0", b, 8) + line("M4 78c12-14 20-14 31 0s19 14 30 0 19-14 31 0", a, 8)],
  ["sun", /\b(sun|sunny|sunrise|sunshine|solar|bright|brite|dawn|daylight|summer)\b/i, a => dot(50, 50, 21, a) + around(8, line("M50 8v13", a, 7))],
  ["star", /\b(star|stars|lone ?star|all ?star|texas)\b/i, a => fill("M50 6l13 29 31 3-23 21 7 31-28-16-28 16 7-31L6 38l31-3z", a)],
  ["lightning bolt", /\b(bolt|lightning|thunder|flash|storm|spark|turbo)\b/i, a => fill("M60 4L18 56h26l-8 40 46-56H54z", a)],
  ["crown", /\b(crown|king|kings|queen|royal|majestic|regal)\b/i, (a, b) => fill("M10 26l20 22L50 14l20 34 20-22-8 48H18z", a) + fill("M18 80h64v9H18z", b)],
  ["shield", /\b(shield|guard|guardian|knight|armor|sentry|patriot)\b/i, (a, b) => fill("M50 6l38 12v28c0 24-16 40-38 48-22-8-38-24-38-48V18z", a) + fill("M50 20v58c14-7 24-17 24-34V28z", b)],
  ["horseshoe", /\b(horse|mustang|stallion|bronco|ranch|colt|pony)s?\b/i, a => `<path d="M26 90C4 40 24 12 50 12s46 28 24 78" fill="none" stroke="${a}" stroke-width="15"/>`],
  ["diamond", /\b(diamond|crystal|gem|jewel|sparkle)s?\b/i, (a, b) => fill("M26 16h48l20 24-44 48L6 40z", a) + line("M6 40h88M36 40l14 48 14-48-14-24z", b, 3.4)],
  ["bucket", /\b(bucket|pail|squeegee|sponge|suds|soap)\b/i, (a, b) => line("M22 34a28 24 0 0 1 56 0", b, 5) + fill("M18 36h64l-8 54H26z", a)],
  ["drop", /\b(aqua|h2o|water|splash|rain|drip|drop|hydro)s?\b/i, (a, b) => fill("M50 4c18 26 32 40 32 58a32 32 0 0 1-64 0C18 44 32 30 50 4z", a) + line("M32 62c0 10 6 17 15 19", b, 5)],
  ["compass", /\b(north|compass|south|east|west|pioneer|explorer)\b/i, (a, b) => `<circle cx="50" cy="50" r="41" fill="none" stroke="${a}" stroke-width="6"/>` + fill("M50 16l11 34H39z", a) + fill("M50 84L39 50h22z", b)],
];
/** { name, draw(a, b, cls) } or null. Only looks at the name they trade under. */
/** What the drawn scenes should look out on, from the name and the towns. */
export function sceneFor(biz) {
  const text = `${biz.name} ${biz.town}`, more = biz.area.join(" "), water = /\b(bay|beach|harbou?r|port|island|isle|coast\w*|cove|shores?|lake|sea\w*|marina|ocean|tide\w*|tidal|river|sound|point)\b/i, hills = /\b(mount|mt|mountains?|ridge|hills?|hollow|pines?|forest|woods?|valley|peak|falls|canyon|summit|glen|timber\w*)\b/i;
  const peaks = /\b(mount|mt|mountains?|peak|summit|canyon|alpine|cascade|rocky)\b/i.test(text + more);
  return { peaks, land: water.test(text) ? "water" : hills.test(text) ? "hills" : water.test(more) ? "water" : hills.test(more) ? "hills" : "street", night: /moon|night|\bstars?\b|midnight|twilight|\bdusk|lantern/i.test(biz.name) };
}
export function motifFor(name) {
  const hit = MOTIFS.find(([, re]) => re.test(name));
  return hit && { name: hit[0], art: hit[2], draw: (a, b, cls = "motif") => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${hit[2](a, b)}</svg>` };
}
