// Pictures for the hero walls (WallHero): the six showcase builds as phone and
// desktop stills, and frames and clips from our own OJ Exterior Care ad.
import { SHOWCASE } from "../data/showcase";
import ad1 from "../assets/commercials/clip-2.jpg";
import ad2 from "../assets/commercials/frame-2.jpg";
import ad3 from "../assets/commercials/clip-3.jpg";
import ad4 from "../assets/commercials/frame-4.jpg";
import ad5 from "../assets/commercials/clip-4.jpg";
import ad6 from "../assets/commercials/frame-1.jpg";

const shots = import.meta.glob<{ default: ImageMetadata }>("../assets/work/showcase-*.jpg", { eager: true });
const shot = (slug: string, phone: boolean) => shots[`../assets/work/showcase-${slug}${phone ? "-phone" : ""}.jpg`].default;

export const showcasePhones = SHOWCASE.map((s) => shot(s.slug, true));
export const showcaseDesktops = SHOWCASE.map((s) => shot(s.slug, false));
export const adFrames = [ad1, ad2, ad3, ad4, ad5, ad6];

/** The same list, started somewhere else, so neighbouring columns differ. */
export const turned = <T>(list: T[], by: number): T[] => [...list.slice(by), ...list.slice(0, by)];
