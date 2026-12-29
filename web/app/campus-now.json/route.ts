import { load } from "cheerio";
import { DINING_HALLS } from "@/lib/dining";
import { getHallDays } from "@/lib/dining-source";
import type { Bulletin } from "@/lib/coast";

export const dynamic = "force-static";
export const revalidate = 1800;

async function read(url: string) {
  const response = await fetch(url, {
    next: { revalidate: 1800 },
    signal: AbortSignal.timeout(6000),
    headers: { "User-Agent": "Lagoon (lagoonucsb.com, ucsblagoon@gmail.com)" },
  });
  if (!response.ok) throw Error("Campus source HTTP " + response.status);
  return response;
}

async function library() {
  const $ = load(
    await (await read("https://www.library.ucsb.edu/hours")).text(),
  );
  const hours: Record<string, string> = {};
  $(".hours-table-wrap").each((_, week) => {
    const label = $(week).attr("data-week") ?? "";
    const last = label.match(/([A-Z][a-z]{2}) (\d+), (\d{4})$/);
    if (!last) return;
    const end = Date.parse(last[1] + " " + last[2] + ", " + last[3] + " UTC");
    if (!Number.isFinite(end)) return;
    const row = $(week).find(".hours-table-row-primary").first();
    if (
      !row.find(".hours-table-library-name").text().startsWith("UCSB Library")
    )
      return;
    row
      .find(".hours-table-cell")
      .slice(1, 8)
      .each((i, cell) => {
        const date = new Date(end - (6 - i) * 86400000);
        const header = $(week)
          .find(".hours-table-header-cell")
          .eq(i + 1)
          .text();
        const value = $(cell).children(".hours-time").first().text().trim();
        if (
          header.endsWith(
            date.toUTCString().slice(8, 11) +
              " " +
              date.toUTCString().slice(5, 7),
          ) &&
          value
        )
          hours[date.toISOString().slice(0, 10)] = value;
      });
  });
  return hours;
}

async function observation() {
  const { properties: p } = await (
    await read("https://api.weather.gov/stations/KSBA/observations/latest")
  ).json();
  if (
    !Number.isFinite(p.temperature?.value) ||
    p.temperature.unitCode !== "wmoUnit:degC" ||
    !Number.isFinite(Date.parse(p.timestamp))
  )
    return null;
  return {
    fahrenheit: Math.round(p.temperature.value * 1.8 + 32),
    time: p.timestamp,
    description: String(p.textDescription || ""),
  };
}

export async function GET() {
  const [hours, weather, entries] = await Promise.all([
    library().catch(() => ({})),
    observation().catch(() => null),
    Promise.all(
      DINING_HALLS.map(async ({ slug }) => [
        slug,
        (await getHallDays(slug)).map(({ date, meals }) => ({
          date,
          meals:
            meals?.map(({ name, opens, closes, stations }) => ({
              name,
              opens,
              closes,
              dishes: stations
                .flatMap((s) => s.dishes.map((d) => d.name))
                .slice(0, 3),
            })) ?? null,
        })),
      ]),
    ),
  ]);
  return Response.json({
    hours,
    weather,
    menus: Object.fromEntries(entries),
  } satisfies Bulletin);
}
