// Words for the smaller service pages (/hiring, /google-business-profile, /reviews,
// /quote-calculator, /website-chat, /email-campaigns, /brand-kit). Each page
// is a short file in src/pages that passes one of these to MoreServicePage
// and adds its own example panel. Prices come from ADDONS in pricing.ts (/hiring: PRICING.hiring);
// a service with no price there says it is quoted on the call.
import type { IconName } from "../components/Icon.astro";
import type { FaqItem } from "../components/FaqSection.astro";
import type { MoreServiceKey } from "../lib/site";
import { ADDONS, PRICING, money } from "./pricing";
import { HIRING_VIDEO_SRC } from "../config";

export interface MoreService {
  key: MoreServiceKey;
  /** Browser tab and search result title */
  title: string;
  description: string;
  heading: string;
  /** Short part of the heading to underline in gold. It never wraps. */
  highlight: string;
  subhead: string;
  problemHeading: string;
  problem: string;
  included: { icon: IconName; title: string; body: string }[];
  steps: { title: string; body: string }[];
  /** Empty: the page says the price is set on the call. */
  prices: { name: string; price: string; what: string }[];
  priceNote?: string;
  faq: FaqItem[];
  ctaHeading: string;
  ctaLine: string;
}

/** A price from ADDONS in pricing.ts. Fails the build if the add-on was renamed. */
function addon(name: string, label = name) {
  const a = ADDONS.find((x) => x.name === name);
  if (!a) throw new Error(`Add-on "${name}" is missing from src/data/pricing.ts`);
  return { name: label, price: a.price, what: a.what };
}

const { hiring } = PRICING;
/** Said wherever /hiring makes the setup-back promise. Keep it the same as the client agreement. */
const promiseTerms = `if your ads run all ${hiring.promiseDays} days at the budget we agreed, your interview times stay open, and the job, pay and must-haves stay the same. To get it back, email us within 7 days after that.`;

export const MORE: Record<MoreServiceKey, MoreService> = {
  // The setup-back promise is the one results promise on the site. It belongs on this page only (CLAUDE.md, 2026-12-17).
  hiring: {
    key: "hiring",
    title: "Hiring Videos and a 24/7 Job Line for Trade Shops | OJ Solutions",
    description: "We cut job ads from clips of your own crew, run them in your Facebook account, and a 24/7 job line screens every applicant so the ones who fit land on your calendar.",
    heading: "Your next tech isn't job hunting. They're already working.",
    highlight: "already working.",
    subhead: "We cut job ads from your own crew's clips and run them to techs near you. A job line picks up 24/7, asks your must-haves and books the ones who pass on your interview calendar. You make every hiring call.",
    problemHeading: "The work is there. The hands aren't.",
    problem: "Calls get pushed to next week or sent to someone else because you're a tech short. The job board post gets a few applicants, and the ones who apply don't always show up.",
    included: [
      { icon: "camera", title: "Hiring videos from your clips", body: "Phone clips of your real crew and trucks, cut into job ads. We don't film. You send the clips." },
      { icon: "send", title: "Ads in your own Facebook account", body: "Run to techs around your shop under Facebook's rules for job ads. You pay Facebook directly, with no markup." },
      { icon: "phone", title: "A job line that picks up 24/7", body: "It says it's AI, asks your must-haves one at a time and books the ones who pass." },
      { icon: "calendar", title: "Interviews on your calendar", body: "You get each applicant's answers and the call recording before you meet." },
      { icon: "chart", title: "A Monday report", body: "Applicants, interviews booked, who showed up and what each interview cost." },
      { icon: "shield", title: "You make every hiring call", body: "It screens on your must-haves only. Who you hire is up to you." },
    ],
    steps: [
      { title: "A 20-minute setup call", body: "The role, the pay, your must-haves and the times you can interview." },
      { title: "Send us phone clips", body: "Your crew on a job, your trucks, your shop. We cut the hiring videos." },
      { title: "Ads go live", body: "In your Facebook account, within 3 business days of getting your clips and ad access." },
      { title: "Interviews land on your calendar", body: "Only applicants who pass your must-haves. You interview and decide." },
    ],
    prices: [
      { name: "Setup", price: `${money(hiring.setup)} once`, what: `Your hiring videos, job ads and job line. Back in full if no qualified interviews land on your calendar within ${hiring.promiseDays} days of your ads going live.` },
      { name: "While you're hiring", price: `${money(hiring.monthly)}/mo`, what: "Ads managed, every applicant screened, interviews booked and a Monday report." },
    ],
    priceNote: `The setup-back promise holds ${promiseTerms} Ads run in your own Facebook ad account and you pay Facebook directly. We set the budget with you and never mark it up. No fee per hire.`,
    faq: [
      { q: "What counts as a qualified interview?", a: `An applicant who answered yes to every must-have you set and booked a time on your calendar. If none land within ${hiring.promiseDays} days of your ads going live, your setup fee comes back. That holds ${promiseTerms}` },
      { q: "We already post on the job boards.", a: "Keep posting. Job boards reach people who are looking. These ads reach good techs who have a job and aren't looking." },
      { q: "Do you text applicants?", a: "No. Applicants call the job line or fill out a short form. The line only calls back people who ask it to." },
      { q: "Is the job line a real person?", a: "No. It's AI and it says so at the start of every call. The videos are your real crew, and you make every hiring decision." },
      { q: "Is there a contract?", a: "It's month to month with 30 days' notice, so you stop once you're staffed." },
    ],
    ctaHeading: "Get your next tech on the calendar",
    ctaLine: `Tell us the role and we'll show you the job line${HIRING_VIDEO_SRC ? " and an example hiring ad" : ""}.`,
  },
  "google-profile": {
    key: "google-profile",
    title: "Google Business Profile Setup | OJ Solutions",
    description: "We fill in every part of your Google Business Profile: services, photos, hours, questions and a review link, so you look open and busy when people search.",
    heading: "When people search, your Google profile is the first thing they see.",
    highlight: "first thing they see.",
    subhead: "We fill in every part of your Google Business Profile, add your real job photos and a review link, and make it look like a business that's open and busy.",
    problemHeading: "A half-finished profile sends callers to the next listing.",
    problem: "Missing services, old hours, three blurry photos and no replies to reviews. People compare a few listings in seconds and call the one that looks cared for.",
    included: [
      { icon: "search", title: "Every field filled in", body: "Categories, services, service area, hours and a clear description." },
      { icon: "camera", title: "Your real job photos", body: "Before and afters from your own work. Never stock photos." },
      { icon: "message", title: "Questions and answers", body: "The questions customers ask you on the phone, answered on your profile." },
      { icon: "star", title: "A review link", body: "A short link and a printable QR card, so happy customers can review you in a few taps." },
    ],
    steps: [
      { title: "Add us as a manager", body: "It takes a couple of minutes in your Google account. You stay the owner." },
      { title: "We fix and fill in everything", body: "Services, categories, photos, description, questions and your review link." },
      { title: "We walk you through it", body: "You see what changed and get the review link and card to use." },
    ],
    prices: [addon("Google profile tune-up", "Profile tune-up"), addon("Google profile care", "Monthly care")],
    faq: [
      { q: "Do I need a Google Business Profile already?", a: "No. If you don't have one, we help you create it. Google may ask you to verify the business by phone, email or video, and that step has to be you." },
      { q: "Can you get me to the top of Google Maps?", a: "Nobody can promise a ranking. A complete, active profile with real photos and reviews gives you a fair shot, and that's the part we handle." },
      { q: "Will I lose control of my profile?", a: "No. You stay the owner. We're added as a manager, and you can remove us anytime." },
      { q: "Do you post fake reviews?", a: "Never. We make it easy for real customers to leave one. That's all." },
    ],
    ctaHeading: "Look open for business on Google",
    ctaLine: "Tell us about your business and we'll show you what your profile is missing.",
  },

  reviews: {
    key: "reviews",
    title: "Get More Google Reviews | OJ Solutions",
    description: "A short review link, printable QR cards and an email after every finished job, so more of your happy customers actually leave a review.",
    heading: "Happy customers don't leave reviews unless you ask.",
    highlight: "unless you ask.",
    subhead: "We make asking easy: a short review link, QR cards to hand out, and an email after every finished job. Every customer gets the same request, plus a direct way to reach you if something went wrong.",
    problemHeading: "Your best work isn't showing up in your reviews.",
    problem: "Most happy customers mean to leave a review and forget. The businesses with the most reviews aren't always the best ones. They're the ones that ask every time.",
    included: [
      { icon: "link", title: "A short review link", body: "One tap from a text, an email or your website to your review form." },
      { icon: "sparkle", title: "Printable QR cards", body: "Hand one over at the end of the job. They scan it and they're on your review page." },
      { icon: "mail", title: "An email after every job", body: "Each finished job gets a friendly request a day later." },
      { icon: "shield", title: "Within Google's rules", body: "Everyone gets the same request. No fake reviews, and no filtering out the unhappy ones." },
    ],
    steps: [
      { title: "We make your link and cards", body: "Your review link, a QR card design and the email, in your words." },
      { title: "You send us finished jobs", body: "A quick weekly list of names and emails, or an export from your software." },
      { title: "Each customer gets one email", body: "One request, no nagging. You see who it went to." },
    ],
    prices: [addon("Review engine", "Review emails")],
    priceNote: "The review link and QR card come with the AI receptionist.",
    faq: [
      { q: "Can you remove bad reviews?", a: "No. Only Google can remove a review, and only when it breaks their rules. We can help you write a calm, professional reply." },
      { q: "Is it OK to ask for reviews?", a: "Yes. Google allows asking. What it doesn't allow is paying for reviews or only asking the happy customers, so we ask everyone the same way." },
      { q: "Do you text my customers?", a: "Not right now. Requests go by email, and you can text your review link from your own phone anytime." },
    ],
    ctaHeading: "Start asking every customer",
    ctaLine: "We'll set up your link and cards and show you how the emails work.",
  },

  "quote-calculator": {
    key: "quote-calculator",
    title: "Instant Quote Calculator for Your Website | OJ Solutions",
    description: "A price calculator on your website built from your own prices. Customers see a price range in seconds, then book an estimate.",
    heading: "Show them a price range before they ever call.",
    highlight: "a price range",
    subhead: "We build a calculator into your website from your own prices. Customers pick the job and the size, see a range, and book an estimate while they're still interested.",
    problemHeading: "Most people won't call just to ask what it costs.",
    problem: "They want a rough number first. If your site makes them call for it, plenty of them leave and ask a company that shows one.",
    included: [
      { icon: "key", title: "Your prices, your rules", body: "Built from your price sheet, with the minimums and ranges you choose." },
      { icon: "shield", title: "A range, not a promise", body: "It shows a range and says the final price is confirmed on site." },
      { icon: "calendar", title: "Ends in a booking", body: "The last step sends them to your booking page or your phone." },
      { icon: "smartphone", title: "Built for phones", body: "Big buttons and a short path, because that's where people use it." },
    ],
    steps: [
      { title: "Send us your price sheet", body: "Whatever you quote from today, even if it's in your head. We'll ask the right questions." },
      { title: "We build and test it", body: "You try it with real jobs and tell us where the numbers feel off." },
      { title: "It goes on your site", body: "On a site we build, or added to the one you have." },
    ],
    prices: [addon("Instant quote calculator", "Quote calculator")],
    faq: [
      { q: "Does it lock me into a price?", a: "No. It shows a range and says the final price is confirmed on site." },
      { q: "Will it work with my current website?", a: "Usually. We can add it to most sites. If yours can't take it, we'll tell you on the call." },
      { q: "What kinds of jobs is it good for?", a: "Jobs priced by size or count: house washing, windows, gutters, lawn care, cleaning, junk removal and detailing." },
      { q: "Can I change my prices later?", a: "Yes. Send us the new numbers and we'll update it." },
    ],
    ctaHeading: "Put your prices to work",
    ctaLine: "Bring your price sheet and we'll show you what your calculator would look like.",
  },

  "website-chat": {
    key: "website-chat",
    title: "AI Website Chat That Answers and Books | OJ Solutions",
    description: "An AI chat on your website that answers questions from your own FAQ, takes down the job details and sends people to book.",
    heading: "Your website, answering questions at 11 PM.",
    highlight: "at 11 PM.",
    subhead: "An AI chat on your site that answers from your own FAQ, takes down the job details and sends people to book. It says it's AI, and anything it can't answer goes to you.",
    problemHeading: "Visitors with a question leave when nobody's there to answer it.",
    problem: "Someone reads your site at night, wonders if you do their kind of job, and can't find the answer. They hit back and try the next site.",
    included: [
      { icon: "message", title: "Answers from your FAQ", body: "Only from the answers you approve. It doesn't make up prices or promises." },
      { icon: "user", title: "Takes down the lead", body: "Name, contact details, the job and the address." },
      { icon: "calendar", title: "Sends them to book", body: "When they're ready, it hands them your booking page." },
      { icon: "mail", title: "Every chat in your inbox", body: "Each conversation is emailed to you." },
      { icon: "shield", title: "Says it's AI", body: "Visitors are told up front that they're chatting with an AI." },
    ],
    steps: [
      { title: "Send us your FAQ", body: "The questions you hear every week, and the answers you're happy to share." },
      { title: "We build and test it", body: "We try to trip it up before your customers can." },
      { title: "It goes live on your site", body: "A small piece of code on the site you already have, or one we build." },
    ],
    prices: [addon("Website chat")],
    faq: [
      { q: "Will it make things up?", a: "It answers from the information you give us. When it doesn't know, it says so and takes their details for you." },
      { q: "Does it work on my current website?", a: "In most cases, yes. It's a small piece of code added to your site." },
      { q: "Is it the same as the AI receptionist?", a: "Same idea, on your website instead of your phone. They work well together." },
      { q: "Can I read the chats?", a: "Yes. Every conversation is emailed to you." },
    ],
    ctaHeading: "Answer your website visitors",
    ctaLine: "Bring the questions you get most and we'll show you how the chat would answer them.",
  },

  "email-campaigns": {
    key: "email-campaigns",
    title: "Email Campaigns for Past Customers and Open Estimates | OJ Solutions",
    description: "Seasonal emails that bring past customers back, and follow-up emails for estimates that never booked. You approve every email.",
    heading: "Your next job is already in your customer list.",
    highlight: "your customer list.",
    subhead: "We write and send seasonal emails to the customers you already have, and follow up on estimates that never booked. You approve every email before it goes out.",
    problemHeading: "Past customers forget you between jobs.",
    problem: "They liked your work. Then a year goes by, the job comes up again, and they search instead of remembering your name. A well-timed email puts you back in front of them.",
    included: [
      { icon: "mail", title: "Seasonal reminders", body: "Timed to when your customers actually need you again." },
      { icon: "refresh", title: "Estimate follow-up", body: "A short email on day 2, day 5 and day 14 for estimates that didn't book." },
      { icon: "pen", title: "Written in your voice", body: "Plain, friendly emails that sound like you, not like an ad." },
      { icon: "check", title: "You approve every email", body: "Nothing goes out until you've read it." },
      { icon: "shield", title: "Unsubscribe built in", body: "Every email has your business details and an easy way to opt out." },
    ],
    steps: [
      { title: "Send us your customer list", body: "A spreadsheet or an export from your software." },
      { title: "We write the emails", body: "You read them and ask for changes." },
      { title: "We send them", body: "On the dates you pick, with replies going straight to you." },
    ],
    prices: [addon("Past-customer campaign", "Seasonal campaign"), addon("Quote follow-up", "Estimate follow-up")],
    faq: [
      { q: "Is it spam to email my past customers?", a: "Emailing people who hired you is normal, as long as every email has your business details and an easy way to unsubscribe. We include both." },
      { q: "Do I need email software?", a: "No. We handle the sending." },
      { q: "Can you text them instead?", a: "Not right now. Business texting needs carrier registration we haven't set up yet, so we use email." },
    ],
    ctaHeading: "Bring back the customers you already earned",
    ctaLine: "Tell us your season and we'll plan the first email with you.",
  },

  "brand-kit": {
    key: "brand-kit",
    title: "Logo, Yard Signs, Door Hangers and Truck Magnets | OJ Solutions",
    description: "A clean logo and matching print files for yard signs, door hangers, truck magnets and business cards, ready for any print shop.",
    heading: "Look like the real deal on every truck and yard sign.",
    highlight: "the real deal",
    subhead: "We clean up your logo and design matching yard signs, door hangers, truck magnets and business cards. You get print-ready files to send to any print shop.",
    problemHeading: "People judge the business by the sign in the yard.",
    problem: "A homemade logo and mismatched signs make a good company look small. A clean, matching look on your truck, your signs and your cards tells people you'll show up and do it right.",
    included: [
      { icon: "palette", title: "Logo cleanup", body: "We redraw your logo so it's sharp at any size, or design a new one." },
      { icon: "sparkle", title: "Yard signs", body: "Readable from the street, with your number big enough to call." },
      { icon: "link", title: "Door hangers with a QR code", body: "The code opens your booking page or your quote calculator." },
      { icon: "rocket", title: "Truck magnets", body: "Your name and number, sized for your doors." },
      { icon: "user", title: "Business cards", body: "Matching cards for the crew to hand out." },
      { icon: "pen", title: "Colors and fonts written down", body: "A one-page sheet so everything you make later matches." },
    ],
    steps: [
      { title: "Tell us about your business", body: "What you do, who you do it for, and what you have today." },
      { title: "Pick a direction", body: "We show you options and you choose." },
      { title: "Get your files", body: "Print-ready files for any print shop, plus the originals." },
    ],
    prices: [addon("Brand and print kit", "Brand kit")],
    priceNote: "Printing is not included. Any print shop can use the files.",
    faq: [
      { q: "Do you print them?", a: "No. You get print-ready files, so you can use any print shop you like." },
      { q: "Do I own the files?", a: "Yes. The logo and every file are yours." },
      { q: "Can you keep my current logo?", a: "Yes. We can clean it up and keep the look, or start fresh if you'd rather." },
    ],
    ctaHeading: "Make the whole company match",
    ctaLine: "Show us what you have today and we'll tell you what the kit would include.",
  },
};
