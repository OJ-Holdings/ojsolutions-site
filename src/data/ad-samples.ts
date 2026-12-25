// The sample ads on /commercials. Every one is for OJ Exterior Care, our own
// company, cut from our own footage. Files live in public/media/ads: <id>.mp4 (full, with
// sound), <id>-loop.mp4 (short silent preview) and <id>.webp (poster).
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
  { id: "walkway", style: "Satisfying clean", use: "Stops the scroll with the work itself.", says: "A surface cleaner works down a stained walkway until it is clean. On screen: 99 seconds on one filthy walkway, with a running timer.", seconds: 20 },
  { id: "price", style: "Price up front", use: "Answers the first question people ask.", says: "House washing, with 2026 rates on screen: one story from $300, two story from $400, three story from $500, and 10% off spring 2027 when booked by February 28. Then: Size, condition and access can change it. We never charge more than we quote. Free quote, usually same day.", seconds: 20 },
  { id: "question", style: "Question hook", use: "Names the problem they can see from the driveway.", says: "On screen: Why is your siding green? That's algae. We soft wash it off. Same wall, same day. Decks, too.", seconds: 10 },
  { id: "review", style: "Real review", use: "Lets a customer do the talking.", says: "A Google review of OJ Exterior Care from Danielle K. appears word by word: They did a great job. Hard workers, great communication and fair price. Will definitely hire again! It ends with: 5.0 on Google.", seconds: 14 },
  { id: "funny", style: "Funny", use: "Shows there are real people behind the truck.", says: "On screen: How many calories do you think we burned doing this house? Leg day: dragging hose. Arm day: holding the gun. Gym membership: $0.", seconds: 20 },
  { id: "season", style: "Seasonal offer", use: "Gives people a reason to book early.", says: "Concrete cleaning. On screen: New year. First thing on the house list: the concrete. Book your spring 2027 date by February 28 for 10% off. No deposit.", seconds: 19 },
  { id: "story", style: "Our story", use: "Gives people a reason to pick you.", says: "How the business grew from a car to a full rig. On screen: Our whole business fit in this car. May, still the car. June, we got a truck. August, the full rig. October, still washing houses.", seconds: 26 },
  { id: "view", style: "Window cleaning", use: "Sells the feeling, not the squeegee.", says: "A lake seen through a window, then windows being cleaned. On screen: You bought the house for the view. Same view. Clean glass.", seconds: 19 },
  { id: "prep", style: "Quick answer", use: "Clears up what people wonder before they book.", says: "Driveway washing. On screen: What do you have to do before we show up? Two things. Move the cars. Show us the outdoor spigot. That's it. Most driveways take 1 to 2 hours.", seconds: 20 },
];

export const AD_HOOKS = [
  { id: "hook-dirt", label: "Show the dirt", line: "Watch the dirt go." },
  { id: "hook-question", label: "Ask a question", line: "When was your driveway last washed?" },
  { id: "hook-offer", label: "Lead with the offer", line: "Free quote. Usually the same day." },
] as const;

/** Where the opening ends and the shared part of the ad begins, in seconds. */
export const HOOK_ENDS = 3;
export const HOOK_LENGTH = 14.1;

export const adFile = (id: string) => `/media/ads/${id}.mp4`;
export const adLoop = (id: string) => `/media/ads/${id}-loop.mp4`;
export const adPoster = (id: string) => `/media/ads/${id}.webp`;
/** 340px wide poster for phones. */
export const adPosterSmall = (id: string) => `/media/ads/${id}-s.webp`;
