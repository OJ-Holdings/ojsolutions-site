// The pressure-washing showcase's photos: each scene has a clean and a dirty
// version, tall (phones) and wide, lined up pixel for pixel so the wash and the
// before/after slider can swap them. src/assets/showcase/wash-<scene>-<shape>-<state>.jpg
import { getImage } from "astro:assets";

// "site" is the old-site-to-new-site wash on /websites.
export type WashKey = "house" | "siding" | "roof" | "drive" | "deck" | "site";
export const TALL = "(max-aspect-ratio: 4/5)";

const files = import.meta.glob<{ default: ImageMetadata }>("../../assets/showcase/wash-*.jpg", { eager: true });
const file = (name: string) => {
  const hit = files[`../../assets/showcase/${name}.jpg`];
  if (!hit) throw new Error(`Missing showcase photo ${name}.jpg`);
  return hit.default;
};

const srcset = async (src: ImageMetadata, widths: number[], format: "avif" | "webp") =>
  (await Promise.all(widths.map((width) => getImage({ src, width, format }))))
    .map((img, i) => `${img.src} ${widths[i]}w`)
    .join(", ");

export async function washSources(scene: WashKey, state: "clean" | "dirty") {
  const tall = file(`wash-${scene}-tall-${state}`);
  const wide = file(`wash-${scene}-wide-${state}`);
  return {
    tallAvif: await srcset(tall, [640, 1024], "avif"),
    tallWebp: await srcset(tall, [640, 1024], "webp"),
    wideAvif: await srcset(wide, [1024, 1536], "avif"),
    wideWebp: await srcset(wide, [1024, 1536], "webp"),
    fallback: (await getImage({ src: wide, width: 1536, format: "jpg" })).src,
  };
}
