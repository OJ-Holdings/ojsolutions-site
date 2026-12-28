// The sample ads on /commercials. Every one is for OJ Exterior Care, our own
// company, cut from our own footage. Files live in public/media/ads: <id>.mp4 (full, with
// sound), <id>-loop.mp4 (short silent preview) and <id>.webp (poster).
// Every ad ends on a finished job with our logo, "Get a free quote" and ojexteriorcare.com.
// The before and after photos are real. The water and tools moving across them are added in the edit.
// Phone numbers, house numbers and place names are cut or blurred out.
export type AdSample = {
  id: string;
  /** The kind of ad, shown on the tile. */
  style: string;
  /** What it is for, one short line. */
  use: string;
  /** What happens on screen, for people who can't see or hear it. */
  says: string;
  seconds: number;
};

export const AD_SAMPLES: AdSample[] = [
  { id: "deck", style: "Before and after", use: "Stops the scroll with the change itself.", says: "A gray wooden deck, its stairs and its lower landing are washed back to red wood by a spray of water. On screen: Same boards. Same stairs. Same day.", seconds: 11 },
  { id: "price", style: "Price up front", use: "Answers the first question people ask.", says: "A grimy wall rinses clean, then houses being washed. On screen: What does a house wash cost? One story from $300. Two stories from $400. Three stories from $500. 2026 rates. Size, condition and access can change it. 10% off spring 2027, book by February 28. We never charge more than we quote.", seconds: 15 },
  { id: "question", style: "Question hook", use: "Names the problem they can see from the driveway.", says: "Foam runs down a green wall and leaves it clean, then a deck gets washed. On screen: Why is your siding green? That's algae. We soft wash it off. Same wall. Same day. Decks, too.", seconds: 12 },
  { id: "review", style: "Real review", use: "Lets a customer do the talking.", says: "A Google review of OJ Exterior Care from Danielle K. appears a few words at a time: They did a great job. Hard workers, great communication and fair price. Will definitely hire again! Then five stars and 5.0 on Google. Behind it, a walkway, siding and a patio get washed.", seconds: 14 },
  { id: "funny", style: "Funny", use: "Shows there are real people behind the truck.", says: "A house getting washed while we talk. On screen: How many calories did we burn on this house? I'm burning so many calories. Leg day: dragging hose. Arm day: holding the gun. I don't know about you, but I'm sweating like bullets, bro. Gym membership: $0.", seconds: 17 },
  { id: "season", style: "Seasonal offer", use: "Gives people a reason to book early.", says: "Water writes 2027 into a dirty walkway, then the whole walkway gets washed. On screen: New year. First on the list: the concrete. 10% off spring 2027. Book by February 28.", seconds: 14 },
  { id: "story", style: "Our story", use: "Gives people a reason to pick you.", says: "How the business grew from a car to a full rig. On screen: March, our whole business fit in this car. May, still the car. June, we got a truck. August, the full rig. October, still washing houses.", seconds: 14 },
  { id: "view", style: "Window cleaning", use: "Sells the feeling, not the chore.", says: "A squeegee pulls soap off a window and a lake appears behind it, then a window being scrubbed. On screen: You bought the house for the view. There it is. Clean glass. Same view.", seconds: 13 },
  { id: "prep", style: "Quick answer", use: "Clears up what people wonder before they book.", says: "Driveway washing. On screen: Before we show up? 2 things. 1, move the cars. 2, show us the spigot. That's it. Most driveways: 30 minutes to 2 hours.", seconds: 15 },
];

export const AD_HOOKS = [
  { id: "hook-dirt", label: "Show the change", line: "Not gray. Just dirty." },
  { id: "hook-question", label: "Ask a question", line: "When was your walkway last washed?" },
  { id: "hook-offer", label: "Lead with the offer", line: "Free quote. Usually within the hour." },
] as const;

/** Where the opening ends and the shared part of the ad begins, in seconds. */
export const HOOK_ENDS = 3;
export const HOOK_LENGTH = 12;

export const adFile = (id: string) => `/media/ads/${id}.mp4`;
export const adLoop = (id: string) => `/media/ads/${id}-loop.mp4`;
export const adPoster = (id: string) => `/media/ads/${id}.webp`;
/** 340px wide poster for phones. */
export const adPosterSmall = (id: string) => `/media/ads/${id}-s.webp`;
