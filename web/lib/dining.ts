/**
 * UCSB dining menus and hours, read from UCSB Campus Dining's public daily
 * menu page. Pure: no fetching (see dining-source.ts), so it runs in the
 * browser and in tests.
 *
 * The iOS app uses UCSB's dining API, which needs a key. The public page
 * carries the same menus and the same meal hours, so the site needs no secret.
 *
 * Three answers are kept apart, because telling a student a hall is closed
 * when we simply couldn't read the page sends them hungry:
 *   - meals        the hall serves these
 *   - no meals     UCSB says the hall is closed that day
 *   - null         we couldn't read it (never shown as "closed")
 */

export const DINING_HALLS = [
  { slug: "carrillo", name: "Carrillo" },
  { slug: "de-la-guerra", name: "De La Guerra" },
  { slug: "ortega", name: "Ortega" },
  { slug: "portola", name: "Portola" },
] as const;

export type HallSlug = (typeof DINING_HALLS)[number]["slug"];
export type Dish = { name: string; tags: string[] };
export type Station = { name: string; dishes: Dish[] };
/** Campus minutes since midnight; null when UCSB lists a menu without hours. */
export type Meal = { name: string; opens: number | null; closes: number | null; stations: Station[] };
export type DiningDay = Record<HallSlug, Meal[]>;
/** One hall on one campus day. `meals: null` means it couldn't be read. */
export type HallDay = { date: string; meals: Meal[] | null };

export const UCSB_MENU_URL = "https://apps.dining.ucsb.edu/menu/day";
const CAMPUS_TZ = "America/Los_Angeles";

// ---- Campus time -----------------------------------------------------------

/** "2027-01-04" on the campus clock, wherever the server or phone is. */
export function campusDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: CAMPUS_TZ, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

export function campusMinute(now: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CAMPUS_TZ, hour: "numeric", minute: "numeric", hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get("hour") * 60 + get("minute");
}

/** Calendar arithmetic on the date itself, so a clock change can't skip a day. */
export function nextDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** "Monday, January 4" */
export function longDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC", weekday: "long", month: "long", day: "numeric",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** 435 → "7:15 AM" */
export function clock(minute: number): string {
  const h = Math.floor(minute / 60);
  return `${h % 12 || 12}:${String(minute % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function mealHours(meal: Meal): string | null {
  return meal.opens === null || meal.closes === null ? null : `${clock(meal.opens)} – ${clock(meal.closes)}`;
}

// ---- Status ----------------------------------------------------------------

/** The meal being served at `minute`, else the next one today, else -1. */
export function focusMeal(meals: Meal[], minute: number): number {
  return meals.findIndex((m) => m.closes !== null && minute < m.closes);
}

/** "Lunch until 3:00 PM", "Opens 5:00 PM for dinner", "Done serving for today". */
export function statusLine(meals: Meal[] | null, minute: number): string {
  if (meals === null) return "Menu unavailable right now";
  if (!meals.length) return "Closed today";
  // Without hours for every meal, any claim about right now is a guess.
  if (meals.some((m) => m.opens === null || m.closes === null)) return "Check hours with UCSB Dining";
  const meal = meals[focusMeal(meals, minute)];
  if (!meal) return "Done serving for today";
  return minute >= meal.opens!
    ? `${meal.name} until ${clock(meal.closes!)}`
    : `Opens ${clock(meal.opens!)} for ${meal.name.toLowerCase()}`;
}

// ---- Parsing ---------------------------------------------------------------

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function text(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (whole, hex, dec, name) => {
      if (name) return ENTITIES[name.toLowerCase()] ?? whole;
      const code = hex ? parseInt(hex, 16) : Number(dec);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    })
    .replace(/\s+/g, " ")
    .trim();
}

const TAGS: Record<string, string> = { v: "Vegetarian", vgn: "Vegan", "w/nuts": "Contains nuts", "w/nut": "Contains nuts" };

/** "Granola (w/nuts) (v)" → { name: "Granola", tags: ["Contains nuts", "Vegetarian"] } */
export function parseDish(raw: string): Dish {
  const tags: string[] = [];
  const name = raw.replace(/\((v|vgn|w\/nuts?)\)/gi, (_, tag: string) => {
    tags.push(TAGS[tag.toLowerCase()]);
    return " ";
  });
  return { name: name.replace(/\s+/g, " ").trim(), tags };
}

function parseClock(raw: string): number | null {
  const m = /^(\d{1,2}):(\d{2})\s*([AP])M$/i.exec(raw.trim());
  if (!m) return null;
  return (Number(m[1]) % 12) * 60 + Number(m[2]) + (m[3].toUpperCase() === "P" ? 720 : 0);
}

function parseMeal(html: string): Meal | null {
  const heading = /<h5[^>]*>([\s\S]*?)<\/h5>/.exec(html)?.[1];
  if (!heading) return null;
  const hours = text(/<small[^>]*>([\s\S]*?)<\/small>/.exec(heading)?.[1] ?? "").split(/\s+[-–]\s+/);
  const name = text(heading.replace(/<small[\s\S]*?<\/small>/, ""));
  let opens = parseClock(hours[0] ?? "");
  let closes = parseClock(hours[1] ?? "");
  if (opens === null || closes === null || closes <= opens) opens = closes = null;

  const stations = [...html.matchAll(/<dl[^>]*>([\s\S]*?)<\/dl>/g)].map(([, dl]) => ({
    name: text(/<dt[^>]*>([\s\S]*?)<\/dt>/.exec(dl)?.[1] ?? ""),
    dishes: [...dl.matchAll(/<dd[^>]*>([\s\S]*?)<\/dd>/g)].map(([, dd]) => parseDish(text(dd))).filter((d) => d.name),
  })).filter((s) => s.dishes.length);
  return name && stations.length ? { name, opens, closes, stations } : null;
}

/**
 * Every hall for one day, or null when the page isn't the menu we asked for:
 * an outage page, new markup, or a different date. The page always lists all
 * four halls and says so when one is closed, so a hall that is missing, or
 * empty without that notice, means it wasn't read properly.
 */
export function parseDiningDay(html: string, date: string): DiningDay | null {
  const start = html.indexOf('id="menu-row"');
  if (start < 0) return null;
  // The heading says which day this is: "Monday's Menu 1/4".
  const shown = /'s Menu\s*<small[^>]*>\s*(\d{1,2})\/(\d{1,2})\s*<\/small>/.exec(
    html.slice(0, start).replace(/&#x27;|&#39;|’/g, "'"),
  );
  const [, month, day] = date.split("-").map(Number);
  if (!shown || Number(shown[1]) !== month || Number(shown[2]) !== day) return null;

  const body = html.slice(start);
  const out: Partial<DiningDay> = {};
  const sections = body.split(/<div[^>]*\bid="(?=[a-z-]+-body")/).slice(1);
  for (const section of sections) {
    const slug = section.slice(0, section.indexOf("-body")) as HallSlug;
    const panels = section.split(/<div[^>]*\blist-panel\b[^>]*>/).slice(1);
    const meals = panels.map(parseMeal);
    const closed = /<h5[^>]*>[^<]*\b(?:is closed|not served)\b/i.test(section);
    // A hall or meal we can't read means the markup moved; don't half-answer.
    if ((!meals.length && !closed) || meals.some((m) => m === null)) return null;
    out[slug] = (meals as Meal[]).sort((a, b) => (a.opens ?? 0) - (b.opens ?? 0));
  }
  return DINING_HALLS.every((h) => out[h.slug]) ? (out as DiningDay) : null;
}
