/**
 * Stands in for Supabase in playwright.groups.config.ts: one group in memory,
 * answering the calls /f/{id} makes. It copies the shape of iOS migration
 * 110's functions, not their rules; those are tested in SQL in the iOS repo
 * (Supabase/tests/free_guests_test.sql).
 */
import { createServer } from "node:http";

const DAYS = ["M", "T", "W", "R", "F"];
const maya = [{ d: "M", s: 600, e: 660 }, { d: "W", s: 600, e: 660 }, { d: "T", s: 570, e: 645 }];
let guests = [];

function view() {
  const people = [maya, ...guests.map((g) => g.busy)];
  const slots = Object.fromEntries(DAYS.map((d) => [d, Array.from({ length: 48 }, (_, i) => {
    const s = 480 + i * 15;
    return people.filter((busy) => !busy.some((b) => b.d === d && b.s < s + 15 && b.e > s)).length;
  })]));
  const best = [];
  for (const d of DAYS) {
    let from = null;
    for (let i = 0; i <= 48; i++) {
      const all = people.length > 1 && slots[d][i] === people.length;
      if (all && from === null) from = i;
      if (!all && from !== null) {
        if (i - from >= 3) best.push({ d, s: 480 + from * 15, e: 480 + i * 15 });
        from = null;
      }
    }
  }
  best.sort((a, b) => b.e - b.s - (a.e - a.s));
  return {
    id: "Ab3_-xYz09", title: "Roommates", created_by_name: "Maya C.", is_member: false,
    scheduled_count: people.length,
    members: [{ name: "Maya C.", is_me: null, has_schedule: true },
      ...guests.map((g) => ({ name: g.name, is_me: false, has_schedule: true, guest: true, guest_id: null }))],
    slot_start: 480, slot_minutes: 15, slots, best: best.slice(0, 6), guest_slots_left: 12 - guests.length,
  };
}

const calls = {
  free_group_view: () => view(),
  save_free_group_guest({ p_name, p_busy, p_token }) {
    if (p_token) {
      Object.assign(guests.find((g) => g.token === p_token), { name: p_name, busy: p_busy });
      return { token: null, group: view() };
    }
    const token = `stub-${guests.length + 1}-${Date.now()}`;
    guests.push({ name: p_name, busy: p_busy, token });
    return { token, group: view() };
  },
  my_free_group_guest({ p_token }) {
    const g = guests.find((x) => x.token === p_token);
    return g ? { name: g.name, busy: g.busy } : null;
  },
  leave_free_group_as_guest({ p_token }) {
    guests = guests.filter((g) => g.token !== p_token);
    return view();
  },
};

createServer((req, res) => {
  const headers = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return res.writeHead(204, headers).end();
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const call = calls[req.url.split("/rpc/")[1]];
    if (!call) return res.writeHead(req.method === "GET" ? 200 : 201, headers).end("null");
    res.writeHead(200, headers).end(JSON.stringify(call(JSON.parse(body || "{}"))));
  });
}).listen(Number(process.env.STUB_PORT ?? 3115));
