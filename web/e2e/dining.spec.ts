import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import { campusDate, campusMinute, focusMeal, longDate, nextDate, parseDiningDay, parseDish, statusLine, type Meal } from "../lib/dining";

const fixture = (name: string) => readFileSync(join(__dirname, "fixtures", "dining", `${name}.html`), "utf8");
const monday = fixture("all-mon");

test("reads every hall, meal, hour and dish from UCSB's page", () => {
  const day = parseDiningDay(monday, "2027-01-04")!;
  expect(Object.fromEntries(Object.entries(day).map(([hall, meals]) => [hall, meals.map((m) => [m.name, m.opens, m.closes])]))).toEqual({
    carrillo: [["Breakfast", 435, 600], ["Lunch", 660, 900], ["Dinner", 1020, 1230]],
    "de-la-guerra": [["Breakfast", 435, 600], ["Lunch", 660, 900], ["Dinner", 1020, 1230]],
    ortega: [["Lunch", 600, 900], ["Dinner", 900, 1200]],
    portola: [["Breakfast", 435, 600], ["Lunch", 660, 900], ["Dinner", 1020, 1230]],
  });
  const parsed = Object.values(day).flat().flatMap((m) => m.stations).flatMap((s) => s.dishes);
  expect(parsed).toHaveLength(monday.match(/<dd>/g)!.length);
  expect(JSON.stringify(day)).not.toMatch(/&amp;|&#x|\((?:v|vgn|w\/nuts)\)|<dd/);
});

test("a hall is closed only when UCSB says so", () => {
  // The last Sunday of winter break: dinner only, and no Ortega.
  const sunday = parseDiningDay(fixture("all-sun"), "2027-01-03")!;
  expect(sunday.ortega).toEqual([]);
  expect(sunday.portola.map((m) => m.name)).toEqual(["Dinner"]);
  expect(parseDiningDay(fixture("all-closed"), "2026-12-22")).toEqual({ carrillo: [], "de-la-guerra": [], ortega: [], portola: [] });
  // The same pages without UCSB's notice, or without a hall, aren't an answer.
  expect(parseDiningDay(fixture("all-closed").replace(/is closed on/g, "·"), "2026-12-22")).toBeNull();
  expect(parseDiningDay(monday.replace('id="portola-body"', 'id="portola"'), "2027-01-04")).toBeNull();
});

test("a page it can't trust is null, never closed", () => {
  expect(parseDiningDay("<h1>Down for maintenance</h1>", "2027-01-04")).toBeNull();
  expect(parseDiningDay(monday, "2027-01-05")).toBeNull();
  expect(parseDiningDay(monday.replace(/<dl>/g, "<div>"), "2027-01-04")).toBeNull();
  expect(parseDiningDay(monday.replace(/list-panel/g, "menu-card"), "2027-01-04")).toBeNull();
  expect(parseDiningDay(monday.replace(/-body"/g, '-list"'), "2027-01-04")).toBeNull();
});

test("labels, campus dates and status lines", () => {
  expect(parseDish("Granola (w/nuts) (v)")).toEqual({ name: "Granola", tags: ["Contains nuts", "Vegetarian"] });
  expect(parseDish("Chilaquiles (No Egg)")).toEqual({ name: "Chilaquiles (No Egg)", tags: [] });
  // 11:30 PM on campus is already tomorrow in UTC.
  expect(campusDate(new Date("2027-01-05T07:30:00Z"))).toBe("2027-01-04");
  expect(campusMinute(new Date("2027-01-05T08:05:00Z"))).toBe(5);
  expect(nextDate("2027-03-14")).toBe("2027-03-15");
  expect(nextDate("2026-12-31")).toBe("2027-01-01");
  const { ortega } = parseDiningDay(monday, "2027-01-04")!;
  expect(statusLine(ortega, 599)).toBe("Opens 10:00 AM for lunch");
  expect(statusLine(ortega, 899)).toBe("Lunch until 3:00 PM");
  expect(statusLine(ortega, 900)).toBe("Dinner until 8:00 PM");
  expect(statusLine(ortega, 1200)).toBe("Done serving for today");
  expect(focusMeal(ortega, 1200)).toBe(-1);
  expect(statusLine([], 600)).toBe("Closed today");
  expect(statusLine(null, 600)).toBe("Menu unavailable right now");
  const untimed: Meal = { ...ortega[0], opens: null, closes: null };
  expect(statusLine([untimed], 600)).toBe("Check hours with UCSB Dining");
});

/** Noon on the campus date the server rendered, so tests pass at any hour. */
const at = (date: string, utcHour: number) => new Date(`${date}T${String(utcHour).padStart(2, "0")}:00:00Z`);

test("the page opens the meal being served, and follows the campus clock past midnight", async ({ page }) => {
  const today = campusDate(new Date());
  await page.clock.setFixedTime(at(today, 20)); // 12 or 1 PM on campus
  await page.goto("/dining/ortega");
  await expect(page.getByRole("heading", { level: 1, name: "Ortega" })).toBeVisible();
  await expect(page.locator("#dining-today")).toHaveText(longDate(today));
  await expect(page.locator(".dining-status")).toHaveText("Lunch until 3:00 PM");
  const meals = page.locator("[aria-labelledby=dining-today] .dining-meal");
  await expect(meals).toHaveCount(2);
  await expect(meals.nth(0)).toHaveAttribute("open", "");
  await expect(meals.nth(1)).not.toHaveAttribute("open", "");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  // After the last meal, tomorrow's first one is what's worth reading.
  await page.clock.setFixedTime(new Date(at(today, 20).getTime() + 9 * 36e5)); // 9 or 10 PM
  await page.reload();
  await expect(page.locator(".dining-status")).toHaveText("Done serving for today");
  await expect(page.locator("[aria-labelledby=dining-today] .dining-meal[open]")).toHaveCount(0);
  await expect(page.locator("[aria-labelledby=dining-tomorrow] .dining-meal").first()).toHaveAttribute("open", "");

  // The same cached page, opened the next day and then a week later.
  await page.clock.setFixedTime(at(nextDate(today), 20));
  await page.reload();
  await expect(page.locator("#dining-today")).toHaveText(longDate(nextDate(today)));
  await page.clock.setFixedTime(new Date(at(today, 20).getTime() + 7 * 864e5));
  await page.reload();
  await expect(page.getByRole("status")).toContainText("Today’s menu is still loading");
});

test("pages are cached, canonical and limited to the four halls", async ({ request }) => {
  const page = await request.get("/dining/portola?utm_source=x");
  expect(page.headers()["cache-control"]).toContain("s-maxage=1800");
  expect(await page.text()).toContain('<link rel="canonical" href="https://www.lagoonucsb.com/dining/portola"');
  expect((await request.get("/dining/nope")).status()).toBe(404);
  const index = await request.get("/dining", { maxRedirects: 0 });
  expect(index.headers().location).toBe("/ucsb-dining-menu");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("https://www.lagoonucsb.com/dining/ortega");
});
