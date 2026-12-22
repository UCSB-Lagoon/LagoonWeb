import { test, expect, type Page } from "@playwright/test";

const PAGE = "/f/Ab3_-xYz09";
const shot = (page: Page, name: string) =>
  process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage: !name.startsWith("editor") }) : null;

/** Drags down one day's column, from one time to another. */
async function drag(page: Page, day: string, from: string, to: string) {
  const a = (await page.getByRole("button", { name: `${day} ${from}`, exact: true }).boundingBox())!;
  const b = (await page.getByRole("button", { name: `${day} ${to}`, exact: true }).boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 });
  await page.mouse.up();
}
const pressed = (page: Page) => page.locator("dialog button[aria-pressed=true]");

test("someone without the app joins, comes back, changes their times and leaves", async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Waiting on friends.");
  await shot(page, "1-invited");

  // A name is asked for before the week, and the week has to have something in it.
  await page.getByRole("button", { name: "Add my times" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "first name" })).toBeVisible();
  await page.getByLabel("Your first name").fill("Priya");
  await page.getByRole("button", { name: "Add my times" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const save = dialog.getByRole("button", { name: "Add my times" });
  await expect(save).toBeDisabled();

  // A drag marks what it covers; a tap marks an hour, and clears a stretch.
  await drag(page, "Tuesday", "11:00 AM", "12:00 PM");
  await expect(pressed(page)).toHaveCount(3);
  await dialog.getByRole("button", { name: "Friday 9:00 AM", exact: true }).click();
  await expect(pressed(page)).toHaveCount(5);
  await dialog.getByRole("button", { name: "Tuesday 11:30 AM", exact: true }).tap();
  await expect(pressed(page)).toHaveCount(2);
  await drag(page, "Tuesday", "11:00 AM", "12:00 PM");
  await shot(page, "editor");
  // The whole day and the save button fit a phone without scrolling.
  expect(await dialog.evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);
  await expect(save).toBeInViewport({ ratio: 1 });
  await save.click();

  await expect(page.getByText("You're in, Priya.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Thursday");
  await expect(page.getByText("From the link")).toHaveCount(1);
  await shot(page, "2-joined");

  // The token never reaches the page itself.
  const token = await page.evaluate(() => localStorage.getItem("lagoon.free.Ab3_-xYz09"));
  expect(token).toBeTruthy();
  expect(await page.content()).not.toContain(token!);

  await page.reload();
  await expect(page.getByText("You're in, Priya.")).toBeVisible();
  await page.getByRole("button", { name: "Edit my times" }).click();
  await expect(pressed(page)).toHaveCount(5);
  await drag(page, "Thursday", "8:00 AM", "7:30 PM");
  await dialog.getByRole("button", { name: "Save my times" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).not.toContainText("Thursday");
  await expect(page.getByText("From the link")).toHaveCount(1);

  await page.getByRole("button", { name: "Remove me" }).click();
  await expect(page.getByLabel("Your first name")).toBeVisible();
  await expect(page.getByText("From the link")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.length === 0 || !localStorage.getItem("lagoon.free.Ab3_-xYz09"))).toBe(true);
});

test("the week works from a keyboard", async ({ page }) => {
  await page.goto(PAGE);
  await page.getByLabel("Your first name").fill("Sam");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Monday 9:00 AM", exact: true }).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(pressed(page)).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("dark mode renders", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(PAGE);
  await page.getByLabel("Your first name").fill("Sam");
  await shot(page, "3-dark");
  await page.getByRole("button", { name: "Add my times" }).click();
  await drag(page, "Monday", "9:00 AM", "10:30 AM");
  await shot(page, "editor-dark");
});
