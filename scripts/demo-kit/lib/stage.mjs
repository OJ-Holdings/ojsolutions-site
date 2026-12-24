// Build a demo into a folder that looks like the finished site, draw its link card there, and put it through the gate.
import { mkdirSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { build } from "./build.mjs";
import { drawCard, validate } from "./validate.mjs";

export function lay(made, root) {
  const dir = join(root, "for", made.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(root, "sitemap-0.xml"), "<urlset></urlset>");
  writeFileSync(dir + ".html", made.html);
  for (const [name, data] of Object.entries(made.files)) writeFileSync(join(dir, name), data);
  return dir;
}
export async function stage({ browser, root, shots = "", photosDir = "", ...lead }) {
  const made = await build({ ...lead, photosDir });
  if (made.error) return { error: made.error };
  const dir = lay(made, root), photoNames = photosDir && existsSync(photosDir) ? readdirSync(photosDir) : [], input = { ...made.input, photoNames };
  const card = await drawCard({ browser, root, slug: made.slug, cardHtml: made.cardHtml, input });
  writeFileSync(join(dir, "preview.jpg"), card.jpg);
  if (shots) mkdirSync(shots, { recursive: true });
  const bad = [...card.bad, ...await validate({ browser, root, slug: made.slug, input, answer: made.answer, shots })];
  return { made, dir, input, bad };
}
