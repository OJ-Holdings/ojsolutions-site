// Words for the /commercials page that more than one section needs.
import { PRICING, money } from "./pricing";
const video = PRICING.video;

export const videoPricingOptions = [
  { name: "Single ad", price: money(video.single), unit: "per ad", points: [...video.singleFeatures] },
  { name: "Monthly content plan", price: money(video.contentPlan.monthly), unit: "/month", points: [...video.contentPlan.features] },
];

export const videoFaq = [
  { q: "Do you film?", a: "No. You send the clips and we handle everything after that. Phone footage works great." },
  { q: "What should I send?", a: "Clips of your work, your team and your results. A few seconds of each is plenty, and we'll tell you if anything's missing." },
  { q: "My clips are shaky and nothing special. Is that OK?", a: "Yes. The samples on this page were cut from ordinary clips and photos we took on our own jobs." },
  { q: "Who comes up with the idea?", a: "You bring the idea. We shape the hook and structure with you on a quick call." },
  { q: "How fast is it?", a: "First cut within 3 business days." },
  { q: "How many revisions do I get?", a: "Two rounds per video." },
  { q: "Which platforms is it made for?", a: "Reels, TikTok, YouTube Shorts, Facebook, and a version for your website." },
  { q: "Can you run the ads for me?", a: "We deliver ad-ready files. Running the ads isn't included." },
  { q: "Do I own the videos?", a: "Yes. Every finished video is yours to use anywhere." },
];
