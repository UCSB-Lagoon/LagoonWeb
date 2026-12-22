import "server-only";
import { unstable_cache } from "next/cache";
import { campusDate, nextDate, parseDiningDay, UCSB_MENU_URL, type HallDay, type HallSlug } from "@/lib/dining";

/** Tests point this at a stand-in; everything else reads UCSB. */
const SOURCE = process.env.UCSB_MENU_SOURCE ?? UCSB_MENU_URL;

/**
 * One UCSB page holds every hall, so the four hall pages share one request per
 * day of menus, at most hourly. It throws on failure on purpose: a throw isn't
 * cached, so a menu already read keeps being served through a UCSB outage.
 */
const readDay = unstable_cache(
  async (date: string) => {
    const res = await fetch(`${SOURCE}?d=${date}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`UCSB dining menu ${date}: HTTP ${res.status}`);
    const day = parseDiningDay(await res.text(), date);
    if (!day) throw new Error(`UCSB dining menu ${date}: page not recognised`);
    return day;
  },
  // The source is part of the key so test menus and real ones never mix.
  ["ucsb-dining-day-v1", SOURCE],
  { revalidate: 3600 },
);

/** Today and tomorrow, so a page cached last night still has this morning. */
export async function getHallDays(hall: HallSlug, now = new Date()): Promise<HallDay[]> {
  const today = campusDate(now);
  return Promise.all([today, nextDate(today)].map(async (date) => {
    try {
      return { date, meals: (await readDay(date))[hall] };
    } catch (error) {
      console.error(error);
      return { date, meals: null };
    }
  }));
}
