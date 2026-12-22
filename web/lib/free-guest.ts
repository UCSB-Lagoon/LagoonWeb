import { DAY_CODES, type DayCode, type FreeGroup } from "./share-format";

/**
 * Joining a "When are we free?" group from the web (iOS migration 110): the
 * calls, the edit token this browser keeps, and the busy grid's cells.
 *
 * The browser talks to Supabase itself. Going through a server action would
 * spend Vercel CPU on every save, which is what got the site paused twice.
 */

export type BusyBlock = { d: DayCode; s: number; e: number };
export type MyTimes = { name: string; busy: BusyBlock[] };

export class GuestError extends Error {}

const WORDS: Record<string, string> = {
  not_found: "This group has expired. Ask whoever sent it for a new link.",
  group_full: "This group is full. You can still join it in the Lagoon app.",
  rate_limited: "Too many people joined at once. Try again in an hour.",
  name_required: "Add your first name so the group knows who you are.",
  empty_week: "Mark at least one time you're busy.",
  guest_not_found: "Your times were removed from this group. Add them again to count.",
};

async function rpc<T>(name: string, params: Record<string, unknown>): Promise<T> {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  let res: Response;
  try {
    res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
      body: JSON.stringify(params),
    });
  } catch {
    throw new GuestError("You seem to be offline. Your times are still here, so try again.");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new GuestError(WORDS[body?.message as string] ?? "That didn't save. Try again in a moment.");
  return body as T;
}

export const saveTimes = (id: string, name: string, busy: BusyBlock[], token: string | null) =>
  rpc<{ token: string | null; group: FreeGroup }>("save_free_group_guest", {
    p_id: id, p_name: name, p_busy: busy, p_token: token,
  });
export const fetchMyTimes = (id: string, token: string) =>
  rpc<MyTimes | null>("my_free_group_guest", { p_id: id, p_token: token });
export const removeTimes = (id: string, token: string) =>
  rpc<FreeGroup | null>("leave_free_group_as_guest", { p_id: id, p_token: token });

// ── The token ────────────────────────────────────────────────────────────
// Kept in this browser only and never put in a page URL: whoever has it can
// change these times. Private browsing can refuse storage; joining still
// works there, changing it later doesn't.

const storageKey = (id: string) => `lagoon.free.${id}`;

export function readToken(id: string): string | null {
  try {
    return localStorage.getItem(storageKey(id));
  } catch {
    return null;
  }
}
export function writeToken(id: string, token: string | null) {
  try {
    if (token) localStorage.setItem(storageKey(id), token);
    else localStorage.removeItem(storageKey(id));
  } catch {
    /* no storage: see above */
  }
}

// ── The grid: five days of half hours, 8 AM to 8 PM ──────────────────────

export const GRID_START = 480;
export const ROW_MINUTES = 30;
export const ROWS = 24;

/** cells[day][row] is true when that half hour is busy. */
export type Cells = boolean[][];

export const emptyCells = (): Cells => DAY_CODES.map(() => Array<boolean>(ROWS).fill(false));

export function cellsFrom(blocks: BusyBlock[]): Cells {
  const cells = emptyCells();
  for (const b of blocks) {
    const day = DAY_CODES.indexOf(b.d);
    if (day < 0) continue;
    const from = Math.max(0, Math.floor((b.s - GRID_START) / ROW_MINUTES));
    const to = Math.min(ROWS, Math.ceil((b.e - GRID_START) / ROW_MINUTES));
    for (let r = from; r < to; r++) cells[day][r] = true;
  }
  return cells;
}

export function blocksFrom(cells: Cells): BusyBlock[] {
  return cells.flatMap((rows, day) => {
    const out: BusyBlock[] = [];
    for (let r = 0; r < ROWS; r++) {
      if (!rows[r]) continue;
      const from = r;
      while (r + 1 < ROWS && rows[r + 1]) r++;
      out.push({ d: DAY_CODES[day], s: GRID_START + from * ROW_MINUTES, e: GRID_START + (r + 1) * ROW_MINUTES });
    }
    return out;
  });
}

/** Marks (or clears) rows `from`…`to` of one day. */
export function paint(cells: Cells, day: number, from: number, to: number, busy = true): Cells {
  const [a, b] = from <= to ? [from, to] : [to, from];
  return cells.map((rows, d) => (d === day ? rows.map((v, r) => (r >= a && r <= b ? busy : v)) : rows));
}

/** A tap: an hour if the spot is free, or clear the whole busy stretch there. */
export function tap(cells: Cells, day: number, row: number): Cells {
  const rows = cells[day];
  if (!rows[row]) return paint(cells, day, row, Math.min(ROWS - 1, row + 1));
  let a = row, b = row;
  while (a > 0 && rows[a - 1]) a--;
  while (b < ROWS - 1 && rows[b + 1]) b++;
  return paint(cells, day, a, b, false);
}
