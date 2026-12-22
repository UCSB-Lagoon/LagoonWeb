/**
 * Types and words for shared weeks and "When are we free?" groups. No Supabase
 * client in here, so browser components can import it without shipping one;
 * lib/share.ts has the fetching and re-exports all of this.
 */

export const DAY_CODES = ["M", "T", "W", "R", "F"] as const;
export type DayCode = (typeof DAY_CODES)[number];

export type FreeGroupWindow = { d: DayCode; s: number; e: number };
export type FreeGroupMember = {
  name: string;
  is_me: boolean | null;
  has_schedule: boolean;
  /** Joined from this page, without the app (iOS migration 110). */
  guest?: boolean;
};
export type FreeGroup = {
  id: string;
  title: string | null;
  created_by_name: string;
  is_member: boolean;
  scheduled_count: number;
  members: FreeGroupMember[];
  slot_start: number;
  slot_minutes: number;
  slots: Partial<Record<DayCode, number[]>>;
  best: FreeGroupWindow[];
  /** Only sent once migration 110 is live, so its absence hides the web join. */
  guest_slots_left?: number;
};

export type SharedWeekBlock = { d: DayCode; s: number; e: number; c: string; h: string; l: string };
export type SharedWeek = {
  id: string;
  kind: "week" | "plan";
  quarter: string | null;
  quarter_name: string | null;
  owner_name: string;
  blocks: SharedWeekBlock[];
};

// ── Words ────────────────────────────────────────────────────────────────

export const dayName = (d: string) => ({ M: "Mon", T: "Tue", W: "Wed", R: "Thu", F: "Fri" })[d] ?? d;
export const longDayName = (d: string) =>
  ({ M: "Monday", T: "Tuesday", W: "Wednesday", R: "Thursday", F: "Friday" })[d] ?? d;

/** 735 → "12:15 PM"; with `bare`, no AM/PM. */
export function clock(minute: number, bare = false): string {
  const h24 = Math.floor(minute / 60) % 24;
  const m = minute % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const t = `${h12}:${String(m).padStart(2, "0")}`;
  return bare ? t : `${t} ${h24 < 12 ? "AM" : "PM"}`;
}

/** "12:15 – 8:00 PM", or "11:00 AM – 3:00 PM" across noon. Same as the app. */
export function range(s: number, e: number): string {
  const sameHalf = s < 720 === e < 720;
  return `${sameHalf ? clock(s, true) : clock(s)} – ${clock(e)}`;
}

export const isWholeDay = (w: FreeGroupWindow, g: Pick<FreeGroup, "slot_start" | "slot_minutes">) =>
  w.s <= g.slot_start && w.e >= g.slot_start + 48 * g.slot_minutes;

export function headline(g: FreeGroup): { lead: string; mark?: string } {
  if (g.scheduled_count < 2) return { lead: "Waiting on friends." };
  const first = g.best[0];
  if (!first) return { lead: "No time when everyone's free." };
  return isWholeDay(first, g)
    ? { lead: "Everyone's free", mark: longDayName(first.d) }
    : { lead: "Everyone's free", mark: `${dayName(first.d)} ${range(first.s, first.e)}` };
}

export function membersLine(g: FreeGroup): string {
  const names = g.members.map((m) => m.name);
  const shown =
    names.length === 0
      ? "No one yet"
      : names.length === 1
        ? names[0]
        : names.length === 2
          ? `${names[0]} and ${names[1]}`
          : `${names.slice(0, 2).join(", ")} and ${names.length - 2} more`;
  const waiting = g.members.filter((m) => !m.has_schedule).length;
  return waiting ? `${shown} · ${waiting} still adding classes` : shown;
}

/** Course codes in the order they first meet, for descriptions. */
export function courseList(w: SharedWeek, max = 4): string {
  const seen: string[] = [];
  for (const b of [...w.blocks].sort((a, b) => DAY_CODES.indexOf(a.d) - DAY_CODES.indexOf(b.d) || a.s - b.s)) {
    if (b.c && !seen.includes(b.c)) seen.push(b.c);
  }
  return seen.length > max ? `${seen.slice(0, max).join(", ")} +${seen.length - max}` : seen.join(", ");
}

// ── Install ──────────────────────────────────────────────────────────────

export const APP_STORE = "https://apps.apple.com/us/app/lagoon-ucsb-campus/id6760681142";

/** Tagged so App Store Connect → Campaigns counts installs per share kind. */
export function appStoreURL(kind: string): string {
  const pt = process.env.NEXT_PUBLIC_APPSTORE_PROVIDER_TOKEN;
  if (!pt) return APP_STORE;
  const url = new URL(APP_STORE);
  url.searchParams.set("pt", pt);
  url.searchParams.set("ct", `share-${kind}`.slice(0, 40));
  url.searchParams.set("mt", "8");
  return url.toString();
}

export const sanitizeKind = (raw: string | undefined) =>
  (raw || "").toLowerCase().replace(/[^a-z_]/g, "").slice(0, 24);
export const sanitizeCode = (raw: string | undefined) =>
  (raw || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
