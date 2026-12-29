import { test, expect } from "@playwright/test";
import { INCOMING_DATES, nextUp } from "../lib/incoming";

test("dates run in order and the next one is never in the past", () => {
  for (const dates of Object.values(INCOMING_DATES)) {
    expect(dates.map((d) => d.until)).toEqual(dates.map((d) => d.until).sort());
    expect(dates.at(-1)!.what).toBe("Classes start");
  }
  const first = INCOMING_DATES["first-year"];
  expect(first[nextUp(first, "2027-03-02")].label).toBe("March 2");
  expect(first[nextUp(first, "2027-03-20")].label).toBe("Mid-March");
  expect(first[nextUp(first, "2027-05-02")].label).toBe("May 15");
  expect(nextUp(first, "2027-09-24")).toBe(-1);
});

test("the page follows the campus clock and switches to transfer dates", async ({ page }) => {
  // 11 PM on May 1 on campus, already May 2 in UTC: the SIR is still due.
  await page.clock.setFixedTime(new Date("2027-05-02T06:00:00Z"));
  await page.goto("/2027");
  await expect(page.locator(".is-next")).toContainText("Say yes to UCSB");
  await expect(page.locator(".is-over")).toHaveCount(3);
  await page.getByRole("button", { name: "Transfer" }).click();
  await expect(page.locator(".is-next")).toContainText("Orientation sign-ups open");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(393);
});

test("without JavaScript both lists show, with nothing marked next", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("http://localhost:3116/2027");
  await expect(page.getByRole("heading", { name: "Transfer students" })).toBeVisible();
  await expect(page.locator(".is-next, .is-over")).toHaveCount(0);
});
