export interface Trade {
  slug: string;
  name: string;
  title: string;
  situation: string;
  example: string;
  details: string[];
}

export const trades: Trade[] = [
  {
    slug: "ai-receptionist-for-pressure-washing",
    name: "Pressure washing",
    title: "You're washing a driveway. The next estimate call still matters.",
    situation: "House-wash and concrete-cleaning inquiries come in while you're working with a pressure washer. The AI records surface, approximate area and access questions before an estimate.",
    example: "I have algae on the siding and a large driveway. Could someone estimate both?",
    details: ["Surface to clean: siding, concrete, deck or windows", "Approximate size or square footage, if the caller knows it", "Property location, access notes and preferred estimate time"],
  },
  {
    slug: "ai-receptionist-for-hvac",
    name: "HVAC",
    title: "On a service call? Your next inquiry still gets answered.",
    situation: "No-cool and no-heat calls need prompt human review, while routine service and installation questions still need to be captured when technicians are occupied.",
    example: "Our AC stopped cooling this afternoon. Can your team call me to discuss service?",
    details: ["No cooling, no heat, scheduled maintenance or installation inquiry", "Is anyone in immediate danger? Urgent safety concerns require local emergency services, not an AI diagnosis", "Service location, callback details and time sensitivity for the human team"],
  },
  {
    slug: "ai-receptionist-for-plumbing",
    name: "Plumbing",
    title: "Under a sink? Don't make every caller leave a voicemail.",
    situation: "Leak calls can sound urgent, while routine fixture jobs can be planned. The AI captures the issue and flags urgency for the plumbing team's callback.",
    example: "Water is leaking below our kitchen sink. Can someone call me about an appointment?",
    details: ["Leak, clog, fixture replacement or other service requested", "Active water flow, potential damage and urgency flag for staff, without attempting repair instructions", "Location, reachable callback number and preferred visit or callback window"],
  },
  {
    slug: "ai-receptionist-for-landscaping",
    name: "Landscaping",
    title: "Out on the property. Still reachable to the next customer.",
    situation: "Spring cleanup, recurring mowing and hardscape projects each need different scheduling details. The AI collects them while crews are out on properties.",
    example: "Are you booking fall leaf cleanup and regular mowing in my neighborhood?",
    details: ["Seasonal cleanup, mowing, mulching or hardscape service", "Approximate property area, frequency and any seasonal deadline", "Neighborhood, access notes and preferred estimate date"],
  },
  {
    slug: "ai-receptionist-for-roofing",
    name: "Roofing",
    title: "On the roof. Your front desk stays on the ground.",
    situation: "Following a storm, inspection and active-leak calls may need quick review, while replacement projects need careful scoping. The AI gathers context without assessing roof safety.",
    example: "After yesterday's storm, we noticed missing shingles and a ceiling stain. Can someone call us?",
    details: ["Storm damage, active leak, routine repair or replacement inquiry", "Whether water is entering the building, flagged for prompt staff attention; no promise of emergency dispatch", "Property location, inspection preferences and safe callback details"],
  },
  {
    slug: "ai-receptionist-for-auto-detailing",
    name: "Auto detailing",
    title: "Hands on the vehicle. Someone still handles the call.",
    situation: "Detailing customers usually want to know which package fits their vehicle and when a slot opens. The AI collects vehicle and service details without inventing prices.",
    example: "Do you have an interior detailing package for a three-row SUV next week?",
    details: ["Vehicle size and type: sedan, SUV, truck or van", "Interior, exterior, paint correction or other requested package", "Condition notes and preferred drop-off date for staff follow-up"],
  },
  {
    slug: "ai-receptionist-for-snow-removal",
    name: "Snow removal",
    title: "Plowing all night. The phone still gets picked up.",
    situation: "When a storm hits, every driveway and lot calls at once while your trucks are already out. The AI takes down who is calling, where, and whether they want a one-time push or a seasonal contract.",
    example: "We just moved in and need our driveway plowed this winter. Do you do seasonal contracts?",
    details: ["One-time plow, seasonal contract, salting or sidewalk clearing", "Driveway, parking lot or walkway, and roughly how big", "Address, access notes like gates or parked cars, and the best callback number"],
  },
  {
    slug: "ai-receptionist-for-electricians",
    name: "Electricians",
    title: "In a panel or up a ladder. Your calls still get handled.",
    situation: "Dead outlets, panel upgrades and EV charger installs all start with a call you can't take in the middle of a job. The AI gathers the details and flags anything that sounds unsafe for a fast callback from your team.",
    example: "Half the outlets in our kitchen stopped working. Can an electrician come take a look this week?",
    details: ["Repair, panel upgrade, new circuit, lighting or EV charger install", "Signs of danger like a burning smell or sparks: flagged for your team, and the caller is pointed to emergency services, never given repair steps", "Address, home or business, and the best window for a visit"],
  },
  {
    slug: "ai-receptionist-for-garage-doors",
    name: "Garage doors",
    title: "Door stuck shut? The first company to answer usually gets the job.",
    situation: "Garage doors fail when people are leaving for work or getting home, and those callers book whoever picks up first. The AI answers, gets the problem and the address, and books the visit while you finish the door in front of you.",
    example: "Our garage door won't open and my car is stuck inside. Can someone come out today?",
    details: ["Door won't open or close, broken spring, off track, opener trouble or a new door", "A car stuck inside or a door stuck open: flagged as time-sensitive for your team", "Address, door type if they know it, and when someone will be home"],
  },
  {
    slug: "ai-receptionist-for-tree-service",
    name: "Tree service",
    title: "Up in the bucket. Still booking the next estimate.",
    situation: "After a windstorm the calls come in all at once, and on a normal day you are too busy cutting to pick up. The AI sorts storm damage from routine trimming and books the estimate.",
    example: "A big limb came down on our fence last night. Can someone come look at removing it?",
    details: ["Removal, trimming, stump grinding or storm cleanup", "Anything resting on a house, car or power line: flagged for your team, and the caller is pointed to the utility or emergency services, never told it is safe", "Address, how many trees, and access for the truck"],
  },
  {
    slug: "ai-receptionist-for-water-damage-restoration",
    name: "Water damage restoration",
    title: "Water doesn't wait for business hours. Neither should your phone.",
    situation: "Burst pipes and flooded basements happen at night and on weekends, and every hour makes the job bigger. The AI answers right away, takes down what happened, and alerts your on-call tech.",
    example: "Our basement has a couple of inches of water after the storm. How soon can someone get here?",
    details: ["Burst pipe, appliance leak, storm flooding, sewage backup or a ceiling leak", "Whether water is still coming in: flagged for your on-call team right away, with no promised arrival time", "Address, whether insurance is involved, and the best callback number"],
  },
];
