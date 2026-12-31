// One way to send a 15-minute call request, shared by /book and the
// homepage form. The booking function needs a name, a valid email, a weekday
// from tomorrow to 30 days out and a 15-minute start from 9:00 to 4:45
// Central, and it accepts five service names.
export const REQUEST_SUBMIT_URL = "https://vgckpcktsfuithqggknd.supabase.co/functions/v1/oj-solutions-consultations";

export interface RequestPayload {
  name: string;
  email: string;
  phone: string;
  business: string;
  service: string;
  notes: string;
  /** Honeypot: real visitors leave it empty. */
  website: string;
  date: string;
  time: string;
  smsConsent: boolean;
}

/** `times`: that time was gone, and these are the ones left. */
export type RequestResult = { ok: true } | { ok: false; preview?: boolean; error: string; times?: OpenTimes };
/** The starts Jacob or Oscar can take, by day: { "2027-01-04": ["10:00", "10:15"] }. A day with none is left out. */
export type OpenTimes = Record<string, string[]>;

const ACCEPTED = ["AI receptionist", "Websites", "Commercials", "Automation", "General consultation"];

export const centralDate = () => {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value || "";
  return part("year") + "-" + part("month") + "-" + part("day");
};
export const shift = (iso: string, offset: number) => {
  const dt = new Date(iso + "T12:00:00Z");
  dt.setUTCDate(dt.getUTCDate() + offset);
  return dt.toISOString().slice(0, 10);
};
export const weekday = (iso: string) => {
  const day = new Date(iso + "T12:00:00Z").getUTCDay();
  return day >= 1 && day <= 5;
};
export const shortTime = (value: string) => {
  const [hh, mm] = value.split(":").map(Number);
  return ((hh % 12) || 12) + ":" + String(mm).padStart(2, "0") + (hh < 12 ? " AM" : " PM");
};
/** Every 15-minute start the function accepts, "09:00" to "16:45". */
export const SLOTS = Array.from({ length: 32 }, (_, i) => String(9 + Math.floor(i / 4)).padStart(2, "0") + ":" + String((i % 4) * 15).padStart(2, "0"));

const isTimes = (value: unknown): value is OpenTimes => !!value && typeof value === "object" && !Array.isArray(value);
/** Null when there is no answer (a branch preview, no connection): then every weekday slot shows, and the founders sort it out when they confirm. */
export async function openTimes(): Promise<OpenTimes | null> {
  try {
    const response = await fetch(REQUEST_SUBMIT_URL, { signal: AbortSignal.timeout(8000) });
    const { times } = (response.ok ? await response.json() : {}) as { times?: unknown };
    return isTimes(times) ? times : null;
  } catch {
    return null;
  }
}
export const slotsOn = (times: OpenTimes | null, day: string) => !weekday(day) ? [] : times ? times[day] ?? [] : SLOTS;
/** The first day with a time after this one, or else the first there is. */
export const nextOpenDay = (times: OpenTimes, day: string) => {
  const days = Object.keys(times).filter((d) => times[d].length).sort();
  return days.find((d) => d > day) ?? days[0] ?? null;
};
export const longDay = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" });

export async function submitRequest(input: RequestPayload): Promise<RequestResult> {
  const payload = { ...input };
  // Any other choice (a package, the audit, the smaller services) goes in as a
  // general consultation with the real choice at the start of the notes.
  if (!ACCEPTED.includes(payload.service)) {
    payload.notes = ("Interested in: " + payload.service + ". " + payload.notes).slice(0, 1000);
    payload.service = "General consultation";
  }
  // Never send production leads or consent records from branch previews.
  if (!["ojsolutions.org", "www.ojsolutions.org"].includes(window.location.hostname)) {
    return { ok: false, preview: true, error: "Preview mode: no request was sent. Use ojsolutions.org to request a real call." };
  }
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(REQUEST_SUBMIT_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; times?: unknown };
    if (!response.ok || !result.ok) return { ok: false, error: result.error || "We couldn't save your request.", ...(isTimes(result.times) && { times: result.times }) };
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not send the request. Check your connection and try again." };
  } finally {
    window.clearTimeout(timeout);
  }
}
