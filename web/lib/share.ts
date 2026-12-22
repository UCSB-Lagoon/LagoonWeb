import { createClient as createSupabase } from "@supabase/supabase-js";
import type { DayCode, FreeGroup, SharedWeek } from "./share-format";

export * from "./share-format";

/**
 * Shared weeks (/w/{id}) and "When are we free?" groups (/f/{id}) —
 * migration 091 in the iOS repo. Both are read without a session through
 * SECURITY DEFINER functions that take the link's token; the tables
 * themselves aren't readable by anon.
 *
 * Why these pages exist: a link shared from the app used to 302 straight to
 * the App Store, so the friend who tapped "here's my week, when are we
 * free?" never saw the week. These show the thing first, then the install.
 */

const TOKEN = /^[A-Za-z0-9_-]{10}$/;

/** Anon, no cookies, no generated types (these RPCs aren't in them yet). */
function anon() {
  return createSupabase(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Dev-only fixtures so the pages can be designed without writing to the
// production database. `demo000000` never resolves in a production build.
const DEV = process.env.NODE_ENV !== "production";

function demoSlots(): Partial<Record<DayCode, number[]>> {
  const day = (busy: [number, number, number][]) =>
    Array.from({ length: 48 }, (_, i) => {
      const s = 480 + i * 15;
      return Math.max(0, 3 - busy.filter(([a, b]) => a <= s && s < b).reduce((n, [, , k]) => n + k, 0));
    });
  return {
    M: day([[540, 600, 2], [720, 825, 1], [900, 975, 3]]),
    T: day([[570, 645, 2], [660, 735, 1], [840, 915, 2]]),
    W: day([[540, 600, 2], [720, 825, 1], [900, 975, 3]]),
    R: day([[570, 645, 2], [660, 735, 1], [840, 915, 2]]),
    F: day([[540, 600, 1], [660, 735, 2]]),
  };
}

const DEMO_GROUP: FreeGroup = {
  id: "demo000000",
  title: "Anacapa 3rd floor",
  created_by_name: "Maya C.",
  is_member: false,
  scheduled_count: 3,
  members: [
    { name: "Maya C.", is_me: null, has_schedule: true },
    { name: "Sam O.", is_me: null, has_schedule: true },
    { name: "Priya", is_me: false, has_schedule: true, guest: true },
    { name: "Jordan A.", is_me: null, has_schedule: false },
  ],
  slot_start: 480,
  slot_minutes: 15,
  slots: demoSlots(),
  best: [
    { d: "F", s: 735, e: 1200 },
    { d: "T", s: 915, e: 1200 },
    { d: "R", s: 915, e: 1200 },
    { d: "T", s: 735, e: 840 },
  ],
  guest_slots_left: 12,
};

const DEMO_WEEK: SharedWeek = {
  id: "demo000000",
  kind: "plan",
  quarter: "20271",
  quarter_name: "Winter 2027",
  owner_name: "Maya C.",
  blocks: [
    { d: "M", s: 840, e: 915, c: "PSTAT 120A", h: "86CBB6", l: "Theater and Dance West" },
    { d: "W", s: 840, e: 915, c: "PSTAT 120A", h: "86CBB6", l: "Theater and Dance West" },
    { d: "T", s: 660, e: 735, c: "ECON 10A", h: "EFDC7B", l: "Broida" },
    { d: "R", s: 660, e: 735, c: "ECON 10A", h: "EFDC7B", l: "Broida" },
    { d: "F", s: 540, e: 590, c: "ECON 10A", h: "EFDC7B", l: "Girvetz" },
    { d: "T", s: 780, e: 855, c: "WRIT 105PS", h: "E9A196", l: "South Hall" },
    { d: "R", s: 780, e: 855, c: "WRIT 105PS", h: "E9A196", l: "South Hall" },
    { d: "M", s: 600, e: 650, c: "EARTH 4", h: "B2A2E0", l: "Campbell Hall" },
    { d: "W", s: 600, e: 650, c: "EARTH 4", h: "B2A2E0", l: "Campbell Hall" },
  ],
};

export async function fetchFreeGroup(id: string): Promise<FreeGroup | null> {
  if (DEV && id === "demo000000") return DEMO_GROUP;
  if (!TOKEN.test(id)) return null;
  const { data, error } = await anon().rpc("free_group_view", { p_id: id });
  if (error) {
    console.warn("[f] free_group_view failed", error.message);
    return null;
  }
  return (data as FreeGroup | null) ?? null;
}

export async function fetchSharedWeek(id: string): Promise<SharedWeek | null> {
  if (DEV && id === "demo000000") return DEMO_WEEK;
  if (!TOKEN.test(id)) return null;
  const { data, error } = await anon().rpc("get_shared_week", { p_id: id });
  if (error) {
    console.warn("[w] get_shared_week failed", error.message);
    return null;
  }
  return (data as SharedWeek | null) ?? null;
}

/** App brand, pinned for images (same hexes as the app's share cards). */
export const BRAND = {
  navy: "#001E30",
  raised: "#00304C",
  cream: "#F4F1EA",
  gold: "#EFDC7B",
  teal: "#86CBB6",
  coral: "#E9A196",
  violet: "#B2A2E0",
};
