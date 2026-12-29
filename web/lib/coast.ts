import { campusDate, campusMinute } from "./dining";

export const editions = ["sunrise", "afternoon", "sunset", "night"] as const;
export type Edition = (typeof editions)[number];

// Approximate solar hour angle at the lagoon. Art only, never a published sunset time.
export function edition(now: Date): Edition {
  const date = campusDate(now);
  const day =
    (Date.parse(date) - Date.parse(date.slice(0, 4) + "-01-01")) / 86400000 + 1;
  const radians = Math.PI / 180;
  const declination = 23.44 * Math.sin(((day - 81) * 2 * Math.PI) / 365.25);
  const half =
    (4 *
      Math.acos(-Math.tan(34.41 * radians) * Math.tan(declination * radians))) /
    radians;
  const solar =
    ((now.getUTCHours() * 60 + now.getUTCMinutes() - 119.85 * 4 + 1440) %
      1440) -
    720;
  if (Math.abs(solar) > half + 35) return "night";
  if (solar < -half + 105) return "sunrise";
  return solar > half - 80 ? "sunset" : "afternoon";
}

export const registrar =
  "https://registrar.sa.ucsb.edu/calendars/quarterly-deadlines";
// Letters & Science, mirrored from Lagoon/Core/Calendar/RegistrarDeadlines.swift.
const deadlines = [
  ["2027-01-08", "Add without an approval code"],
  ["2027-01-25", "Add classes"],
  ["2027-02-01", "Drop without a W"],
  ["2027-03-12", "Change grading option"],
  ["2027-04-02", "Add without an approval code"],
  ["2027-04-16", "Add classes"],
  ["2027-04-23", "Drop without a W"],
  ["2027-06-04", "Change grading option"],
];
export function upcoming(date: string) {
  return deadlines.filter(([day]) => day >= date).slice(0, 2);
}

// Editorial windows, not official dates for individual passes, exams or move-in.
export function priority(date: string) {
  const md = date.slice(5);
  if (md >= "08-15" && md <= "09-30")
    return [
      "Moving to campus?",
      "Move-in checklist",
      "/ucsb-move-in-checklist",
    ];
  if (["03", "06", "12"].includes(md.slice(0, 2)) && Number(md.slice(3)) <= 20)
    return ["Finals coming up?", "Plan your exams", "#finals"];
  if (["02", "05", "11"].includes(md.slice(0, 2)))
    return [
      "Getting ready for registration?",
      "Compare course grades",
      "#grades",
    ];
  if (["01", "04", "10"].includes(md.slice(0, 2)) && Number(md.slice(3)) >= 20)
    return [
      "Studying for midterms?",
      "Find a study spot",
      "/best-study-spots-at-ucsb",
    ];
  return ["New quarter?", "Build your week", "#week"];
}

export type Bulletin = {
  hours: Record<string, string>;
  weather: { fahrenheit: number; time: string; description: string } | null;
  menus: Record<
    string,
    {
      date: string;
      meals:
        | {
            name: string;
            opens: number | null;
            closes: number | null;
            dishes: string[];
          }[]
        | null;
    }[]
  >;
};
export function campusTime(now: Date) {
  return { day: campusDate(now), minute: campusMinute(now) };
}
