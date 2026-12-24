// Their photos: turned upright, shrunk, and re-saved without the camera's data (phones write the GPS spot into it).
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, extname, basename } from "node:path";
import sharp from "sharp";
import { rgb } from "./colour.mjs";

const OK = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".tif", ".tiff"]);
const CAMERA = /^(img|dsc|dscf|pxl|mvimg|image|photo|picture|screenshot|whatsapp|signal|fb|received|file|untitled|copy|edited|final|snapchat|unnamed|download)$/i;
/** "before-front-steps (2).jpg" -> { kind: "before", label: "Front steps" } */
export function nameOf(file) {
  const raw = basename(file, extname(file)).replace(/[_\-.()]+/g, " ").toLowerCase();
  const both = /\bbefore\b.*\bafter\b/.test(raw);
  const kind = both ? "" : /\bbefore\b/.test(raw) ? "before" : /\bafter\b/.test(raw) ? "after" : /\blogo\b/.test(raw) ? "logo" : /\b(hero|main|cover)\b/.test(raw) ? "hero" : "";
  const parts = raw.replace(/\b(before|after|hero|main|cover)\b/g, " ").split(/\s+/).filter(w => w && !CAMERA.test(w));
  const words = parts.filter(w => /[a-z]{2,}/.test(w) && !/\d/.test(w)), label = words.join(" ").trim();
  return { kind, label: label.length > 2 && words.length <= 6 ? label[0].toUpperCase() + label.slice(1) : "", key: parts.join(" ") };
}

/** Does "before" line up with "after"? Compares the edges of both. Under about 0.3 a slider would jump, so they go side by side. */
async function lineUp(a, b) {
  const N = 48;
  const edges = async buf => {
    const px = await sharp(buf).resize(N, N, { fit: "cover" }).greyscale().normalise().blur(1).raw().toBuffer(), e = [];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) e.push(Math.hypot(px[y * N + x + 1] - px[y * N + x - 1], px[(y + 1) * N + x] - px[(y - 1) * N + x]));
    const m = e.reduce((s, v) => s + v, 0) / e.length, d = Math.sqrt(e.reduce((s, v) => s + (v - m) ** 2, 0)) || 1;
    return e.map(v => (v - m) / d);
  };
  const [x, y] = await Promise.all([edges(a), edges(b)]);
  return x.reduce((s, v, i) => s + v * y[i], 0);
}

const upright = file => sharp(readFileSync(file), { failOn: "none" }).rotate();
async function save(img, name, files, width = 1600) {
  const big = await img.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer({ resolveWithObject: true });
  const small = await img.clone().resize({ width: 800, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer({ resolveWithObject: true });
  files[name + ".webp"] = big.data; files[name + "-s.webp"] = small.data;
  return { file: name + ".webp", small: name + "-s.webp", w: big.info.width, h: big.info.height, sw: small.info.width };
}

export async function readPhotos(folder, files) {
  const out = { photos: [], pairs: [], logo: "", notes: [] };
  if (!folder) return out;
  if (!existsSync(folder)) { out.notes.push(`Photo folder not found: ${folder}`); return out; }
  const found = [];
  for (const f of readdirSync(folder).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))) {
    const ext = extname(f).toLowerCase(), path = join(folder, f), is = nameOf(f);
    if (/^\.|^thumbs\.db$|^desktop\.ini$/i.test(f)) continue;
    if (is.kind === "logo") { out.logo ||= path; continue; }
    if (!OK.has(ext)) { out.notes.push(/\.(heic|heif)$/.test(ext) ? `${f}: iPhone HEIC files can't be read. Save it as a JPG first.` : `${f}: not a photo, skipped.`); continue; }
    try {
      const img = upright(path), { data, info } = await img.jpeg({ quality: 95 }).toBuffer({ resolveWithObject: true });
      if (Math.min(info.width, info.height) < 400) { out.notes.push(`${f}: too small to use (${info.width} by ${info.height}).`); continue; }
      const { channels } = await sharp(data).stats();
      found.push({ f, ...is, data, w: info.width, h: info.height, light: channels.slice(0, 3).reduce((s, c) => s + c.mean, 0) / 3 });
    } catch { out.notes.push(`${f}: could not be opened, skipped.`); }
  }
  // Pairs: "before-steps" with "after-steps". A lone before or after is just a photo.
  const used = new Set();
  for (const b of found.filter(p => p.kind === "before")) {
    const a = found.find(p => p.kind === "after" && p.key === b.key && !used.has(p));
    if (!a) { out.notes.push(`${b.f}: no matching "after" photo, so it is not shown. Name it "after-${b.key || "job"}".`); used.add(b); continue; }
    used.add(a); used.add(b);
    const ratio = Math.min(1.5, Math.max(0.8, Math.sqrt((a.w / a.h) * (b.w / b.h))));
    const cut = async p => sharp(await sharp(p.data).resize({ width: Math.round(Math.min(p.w, p.h * ratio, 1400)), height: Math.round(Math.min(p.w, p.h * ratio, 1400) / ratio), fit: "cover" }).toBuffer());
    const [bi, ai] = await Promise.all([cut(b), cut(a)]), n = out.pairs.length + 1;
    const score = await lineUp(await bi.clone().toBuffer(), await ai.clone().toBuffer());
    const width = Math.min((await bi.clone().toBuffer({ resolveWithObject: true })).info.width, (await ai.clone().toBuffer({ resolveWithObject: true })).info.width);
    out.pairs.push({ label: a.label || b.label, score, slider: score > 0.3, ratio, before: await save(bi, `before-${n}`, files, width), after: await save(ai, `after-${n}`, files, width) });
  }
  out.pairs.sort((x, y) => y.score - x.score);
  const rest = found.filter(p => !used.has(p));
  // The opening photo: the one named for it, else the widest, biggest, best-lit one.
  const rank = p => (p.kind === "hero" ? 100 : 0) + Math.min(p.w / p.h, 1.8) * 2 + Math.min(p.w, 2400) / 1200 - Math.abs(p.light - 125) / 60;
  rest.sort((a, b) => rank(b) - rank(a));
  for (const [i, p] of rest.slice(0, 12).entries()) out.photos.push({ label: p.label, light: p.light, wide: p.w / p.h, ...await save(sharp(p.data), `photo-${i + 1}`, files, i ? 1600 : 2000) });
  if (rest.length > 12) out.notes.push(`${rest.length} photos given, used the best 12.`);
  if (out.photos[0] && out.photos[0].w < 1200) out.notes.push(`The opening photo is only ${out.photos[0].w} wide. It will look soft on a computer.`);
  return out;
}

/** The logo, trimmed, with the colours in it and whether it needs a light or dark plate behind it. */
export async function readLogo(path, files) {
  if (!path || !existsSync(path)) return null;
  try {
    const src = sharp(readFileSync(path), { density: 300, failOn: "none" });
    const { data, info } = await src.ensureAlpha().trim({ threshold: 12 }).resize({ width: 700, height: 360, fit: "inside", withoutEnlargement: extname(path).toLowerCase() !== ".svg" }).png().toBuffer({ resolveWithObject: true });
    const px = await sharp(data).raw().toBuffer(), bins = new Map();
    let solid = 0, light = 0;
    for (let i = 0; i < px.length; i += 4 * 7) {
      if (px[i + 3] < 128) continue;
      solid++; light += (px[i] * 0.2126 + px[i + 1] * 0.7152 + px[i + 2] * 0.0722) / 255;
      const k = [0, 1, 2].map(j => px[i + j] >> 4).join(); const b = bins.get(k) ?? [0, 0, 0, 0]; b[0]++; for (let j = 0; j < 3; j++) b[j + 1] += px[i + j]; bins.set(k, b);
    }
    const colours = [...bins.values()].filter(b => b[0] > solid * 0.02).sort((a, b) => b[0] - a[0]).map(b => "#" + [1, 2, 3].map(j => Math.round(b[j] / b[0]).toString(16).padStart(2, "0")).join(""));
    const picks = colours.filter((c, i) => !colours.slice(0, i).some(d => { const [x, y] = [c, d].map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16))); return Math.hypot(...x.map((v, j) => v - y[j])) < 70; }));
    files["logo.png"] = data;
    return { file: "logo.png", w: info.width, h: info.height, opaque: solid / (px.length / 28) > 0.97, light: light / Math.max(1, solid), colours: picks };
  } catch { return null; }
}

/** A seamless patch of concrete, drawn from noise. `dirt` 0 is clean, 1 is years of weather. No stock pictures. */
export async function concrete({ base, dirt = 0, dirtColour = "#23221f", seed = 1, size = 768 }) {
  const rand = mulberry(seed), px = Buffer.alloc(size * size * 3);
  const grid = n => { const g = Float32Array.from({ length: n * n }, rand); const s = size / n; return (x, y) => { const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), at = (p, q) => g[(q % n) * n + p % n]; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }; };
  const big = grid(4), mid = grid(12), small = grid(48), fine = grid(192), from = rgb(base), to = rgb(dirtColour);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const blotch = big(x, y) * 0.5 + mid(x, y) * 0.32 + small(x, y) * 0.18, grit = (rand() - 0.5) * 0.09 + (fine(x, y) - 0.5) * 0.08;
    const speck = rand() > 0.9985 ? -0.22 : 0, t = Math.min(1, Math.max(0, dirt * (0.72 + blotch * 0.5)));
    const k = 1 + grit * (dirt ? 1.6 : 0.8) + (blotch - 0.5) * (dirt ? 0.5 : 0.07) + speck * (dirt ? 0.6 : 1);
    const i = (y * size + x) * 3; for (let j = 0; j < 3; j++) px[i + j] = Math.min(255, (from[j] + (to[j] - from[j]) * t) * k);
  }
  return sharp(px, { raw: { width: size, height: size, channels: 3 } }).webp({ quality: 58 }).toBuffer();
}
export function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
