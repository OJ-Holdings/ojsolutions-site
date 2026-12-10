// Website pages by trade (/websites-for-<trade>). One per showcase build, so
// every page has a real example to open. `showcase` is a slug in showcase.ts;
// `receptionist` is the matching AI receptionist trade page.
import type { IconName } from "../components/Icon.astro";

export type TradeWebsite = {
  slug: string;
  showcase: string;
  receptionist: string;
  /** Lowercase, for mid-sentence use. */
  trade: string;
  heading: string;
  subhead: string;
  problemHeading: string;
  problem: string;
  needs: { icon: IconName; title: string; body: string }[];
};

export const TRADE_WEBSITES: TradeWebsite[] = [
  {
    slug: "websites-for-pressure-washing",
    showcase: "pressure-washing",
    receptionist: "ai-receptionist-for-pressure-washing",
    trade: "pressure washing",
    heading: "A pressure washing website that books the wash.",
    subhead: "Before and after photos up top, prices people can see, and a quote button that works with one thumb.",
    problemHeading: "They pick the site that shows the result.",
    problem: "Someone with green siding searches on their phone, opens three sites and calls the one that shows a clean house and a price. If yours makes them hunt for either, they are gone.",
    needs: [
      { icon: "palette", title: "Before and afters first", body: "Your best job is the first thing on the page, not buried in a gallery." },
      { icon: "search", title: "Prices they can see", body: "Starting prices for house washes, driveways and decks, so the caller already knows the range." },
      { icon: "phone", title: "A quote in two minutes", body: "A short quote form and a tap-to-call button on every screen." },
    ],
  },
  {
    slug: "websites-for-hvac",
    showcase: "hvac",
    receptionist: "ai-receptionist-for-hvac",
    trade: "HVAC",
    heading: "An HVAC website for the night the heat goes out.",
    subhead: "Your number on top, the services you offer, and a way to book a tune-up without calling.",
    problemHeading: "No-heat searches happen on a phone.",
    problem: "Often at night, often in a hurry. The site that loads fast and puts the number where a thumb can reach it gets the call. A slow site with a tiny phone number does not.",
    needs: [
      { icon: "phone", title: "Tap to call, on top", body: "The number stays one tap away on every page." },
      { icon: "smartphone", title: "Book a tune-up online", body: "Routine maintenance gets booked without a phone call." },
      { icon: "zap", title: "Fast on a weak signal", body: "Built lean, so it loads in a cold basement on one bar." },
    ],
  },
  {
    slug: "websites-for-roofing",
    showcase: "roofing",
    receptionist: "ai-receptionist-for-roofing",
    trade: "roofing",
    heading: "A roofing website that earns the inspection.",
    subhead: "Clear photos of your work, what you repair and replace, and one button to book an inspection.",
    problemHeading: "A roof is a big decision. They compare.",
    problem: "People look at a few roofers before they let anyone on the ladder, and they judge by the website first. A dated site reads as a risky roofer, however good the work is.",
    needs: [
      { icon: "palette", title: "Your roofs, shown well", body: "Large photos of finished jobs, sized for a phone." },
      { icon: "phone", title: "One inspection button", body: "The same clear next step on every screen: book an inspection or call." },
      { icon: "search", title: "First questions answered", body: "What you repair, what you replace and how the estimate works, in plain words." },
    ],
  },
  {
    slug: "websites-for-plumbing",
    showcase: "plumbing",
    receptionist: "ai-receptionist-for-plumbing",
    trade: "plumbing",
    heading: "A plumbing website for the leak happening right now.",
    subhead: "Your number first, the jobs you take, and booking for the work that can wait until morning.",
    problemHeading: "Nobody browses when water is on the floor.",
    problem: "They search, tap the first site that looks like it will pick up, and call. If your number is hard to find or the page takes too long, the next plumber gets the job.",
    needs: [
      { icon: "phone", title: "The number comes first", body: "Tap to call at the top of every page, sized for a wet thumb." },
      { icon: "search", title: "The jobs you take", body: "Drains, water heaters, leaks and fixtures listed plainly, so they know to call you." },
      { icon: "smartphone", title: "Booking for the rest", body: "Jobs that are not urgent get booked online, day or night." },
    ],
  },
  {
    slug: "websites-for-landscaping",
    showcase: "landscaping",
    receptionist: "ai-receptionist-for-landscaping",
    trade: "landscaping",
    heading: "A landscaping website that shows the yard.",
    subhead: "Your best yards up front, the services you offer by season, and an easy way to ask for an estimate.",
    problemHeading: "People hire the yard they can picture.",
    problem: "Landscaping is sold by eye. If your site shows small, dark photos, or none, people cannot see what you would do with their yard, and they keep scrolling.",
    needs: [
      { icon: "palette", title: "Big photos of real yards", body: "Your work fills the screen, and it still loads fast." },
      { icon: "search", title: "Services by season", body: "Mowing, cleanups, planting and hardscape, laid out so they find what they need." },
      { icon: "phone", title: "An easy estimate request", body: "A short form and a tap-to-call button, no account and no hoops." },
    ],
  },
  {
    slug: "websites-for-electricians",
    showcase: "electrical",
    receptionist: "ai-receptionist-for-electricians",
    trade: "electrical",
    heading: "An electrician website that makes the call feel safe.",
    subhead: "A clean, careful site with the work you do, your number on top and booking built in.",
    problemHeading: "People are careful about who touches their wiring.",
    problem: "Electrical work is a trust decision. A site that looks old or thrown together makes people wonder about the work. A clear, tidy one makes the call easy.",
    needs: [
      { icon: "palette", title: "Clean and careful", body: "A tidy design that reads the way you want your work to read." },
      { icon: "search", title: "The work you do", body: "Panels, outlets, lighting and EV chargers listed plainly, so the right jobs call." },
      { icon: "phone", title: "Call or book in one tap", body: "Your number and a booking button on every screen." },
    ],
  },
];
