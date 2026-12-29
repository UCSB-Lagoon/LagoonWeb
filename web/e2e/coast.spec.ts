import { test, expect } from "@playwright/test";
import { edition, priority, upcoming } from "../lib/coast";

test("campus seasons and editorial time windows use Pacific dates", () => {
  expect(
    ["15", "21", "01", "06"].map((hour) =>
      edition(new Date("2027-01-08T" + hour + ":00:00Z")),
    ),
  ).toEqual(["sunrise", "afternoon", "sunset", "night"]);
  expect(
    ["01-25", "02-10", "03-12", "09-10"].map((d) => priority("2027-" + d)[2]),
  ).toEqual([
    "/best-study-spots-at-ucsb",
    "#grades",
    "#finals",
    "/ucsb-move-in-checklist",
  ]);
  expect(upcoming("2027-01-08")[0][0]).toBe("2027-01-08");
  expect(upcoming("2027-01-09")[0][0]).toBe("2027-01-25");
  expect(upcoming("2027-09-01")).toEqual([]);
});

test("home shows the right day, menu, landmarks and incoming checklist", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.clock.install({ time: new Date("2027-01-08T20:00:00Z") });
  await page.route("**/campus-now.json", (route) =>
    route.fulfill({
      json: {
        hours: { "2027-01-08": "8am – 10pm" },
        weather: {
          time: "2027-01-08T19:03:00Z",
          fahrenheit: 62,
          description: "Clear",
        },
        menus: {
          ortega: [
            {
              date: "2027-01-08",
              meals: [
                {
                  name: "Lunch",
                  opens: 660,
                  closes: 810,
                  dishes: ["Bean tacos"],
                },
              ],
            },
          ],
        },
      },
    }),
  );
  await page.goto("/");
  await expect(page.locator("#commons")).toContainText("Bean tacos");
  await expect(page.locator(".today")).toContainText("January 8");
  await expect(page.locator(".live")).toContainText("62°F");
  for (const name of ["Storke Tower", "Dining commons", "UCSB Library"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.locator(".place")).toContainText(name);
  }
  await expect(page.locator(".place")).toContainText("8am");
  for (const phase of ["sunrise", "afternoon", "sunset", "night"]) {
    await page.getByLabel("Illustration time").selectOption(phase);
    await expect(page.locator(".view img")).toHaveAttribute(
      "src",
      "/coast/" + phase + ".webp",
    );
    await page
      .locator(".view img")
      .evaluate((image: HTMLImageElement) => image.decode());
  }
  await page.clock.fastForward(86400000);
  await page.clock.fastForward(31000);
  await expect(page.locator(".live")).not.toContainText("Bean tacos");
  await expect(page.locator(".live")).not.toContainText("62°F");
  await page.locator('a[href="/2027"]').first().click();
  await expect(page).toHaveURL(/\/2027$/);
});

test("a missing feed leaves working course search and support", async ({
  page,
}) => {
  await page.route("**/campus-now.json", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("#commons")).toContainText("Check menu");
  await page.getByLabel("Course code").fill("ECON 10A");
  await page.getByRole("button", { name: "Search courses" }).click();
  await expect(page).toHaveURL(/courses\?q=ECON\+10A/);
  await expect(
    page.locator('.course-grid a[href="/courses/econ-10a"]').first(),
  ).toBeVisible();
  await page.goto("/support");
  await expect(page.locator('article a[href^="mailto:"]')).toBeVisible();
});

test("planner detects overlaps, orders exams and calculates weighted GPA with opt-in storage", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const planner = page.locator("#planner");
  const add = planner.locator("button[type=submit]");
  await expect(add).toBeEnabled();
  for (const name of ["Math", "Chem"]) {
    await planner.locator("[name=course]").fill(name);
    await planner.getByLabel("Mon").check();
    await planner.getByLabel("Start").fill("10:00");
    await planner.getByLabel("End").fill("11:00");
    await add.click();
  }
  await expect(planner.getByText(/Time conflict/)).toHaveCount(2);
  await planner.getByRole("button", { name: "Remove Math" }).click();
  await expect(planner.getByText(/Time conflict/)).toHaveCount(0);
  await planner.getByRole("button", { name: "GPA calculator" }).click();
  for (const [course, units, grade] of [
    ["Math", "4", "A"],
    ["Chem", "2", "B"],
    ["Art", "5", "P"],
  ]) {
    await planner.locator("[name=course]").fill(course);
    await planner.getByLabel("Units").fill(units);
    await planner.getByLabel("Grade").selectOption(grade);
    await add.click();
  }
  await expect(planner).toContainText("3.67");
  await page.locator('a[href="#finals"]').first().click();
  for (const date of ["2027-03-17", "2027-03-15"]) {
    await planner.locator("[name=course]").fill("Exam");
    await planner.getByLabel("Exam date").fill(date);
    await planner.getByLabel("Start").fill("08:00");
    await planner.getByLabel("End").fill("11:00");
    await add.click();
  }
  await expect(planner.locator("h3").first()).toContainText("March 15");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    await page.evaluate(() => localStorage.getItem("lagoon-campus-plan-v1")),
  ).toBeNull();
  await planner.getByLabel(/Save all/).check();
  await page.reload();
  await expect(planner.locator("h3").first()).toContainText("March 15");
  await planner.getByLabel(/Save all/).uncheck();
  expect(
    await page.evaluate(() => localStorage.getItem("lagoon-campus-plan-v1")),
  ).toBeNull();
});
