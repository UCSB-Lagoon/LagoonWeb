/**
 * Dates for students starting at UCSB in Fall 2027, on /2027.
 *
 * Copied from UCSB, checked December 28, 2026:
 *  - Applying, deciding, housing, orientation: admissions.sa.ucsb.edu/deadlines
 *  - Quarter, convocation, instruction: the catalog's campus calendar
 * UCSB gives some of these as "mid-March". `label` keeps UCSB's wording and
 * `until` only decides when the row counts as over, so it's never shown.
 * Move-in isn't posted yet. Don't guess it.
 */

export const ADMISSIONS_DATES_URL = "https://admissions.sa.ucsb.edu/deadlines";
export const CAMPUS_CALENDAR_URL = "https://catalog.ucsb.edu/academicsandpolicies/introcampus/calendar";
export const HOUSING_URL = "https://www.housing.ucsb.edu/apply";

export type IncomingKind = "first-year" | "transfer";
export type IncomingDate = { label: string; until: string; what: string; note?: string };

const AID: IncomingDate = {
  label: "March 2", until: "2027-03-02", what: "File your financial aid form",
  note: "FAFSA or the California Dream Act Application. California residents also send the Cal Grant GPA form.",
};
const OPEN_HOUSE: IncomingDate = { label: "April 11", until: "2027-04-11", what: "UCSB Open House", note: "Sign-ups open in February." };
const ORIENTATION: IncomingDate = { label: "Mid-May", until: "2027-05-31", what: "Orientation sign-ups open" };
const SCORES: IncomingDate = { label: "July 15", until: "2027-07-15", what: "Send official test scores", note: "AP, IB and English tests. SAT and ACT scores are optional." };
const SHARED_END: IncomingDate[] = [
  { label: "July 1", until: "2027-07-01", what: "Send your final transcripts" },
  SCORES,
  { label: "September 20", until: "2027-09-20", what: "Convocation" },
  { label: "September 23", until: "2027-09-23", what: "Classes start", note: "A Thursday, so the first week is two days long." },
];

export const INCOMING_DATES: Record<IncomingKind, IncomingDate[]> = {
  "first-year": [
    AID,
    { label: "Mid-March", until: "2027-03-31", what: "Decisions come out" },
    OPEN_HOUSE,
    { label: "May 1", until: "2027-05-01", what: "Say yes to UCSB", note: "UCSB calls this the Statement of Intent to Register, or SIR." },
    { label: "May 15", until: "2027-05-15", what: "Ask for university housing" },
    ORIENTATION,
    ...SHARED_END,
  ],
  transfer: [
    { label: "January 31", until: "2027-01-31", what: "Send your Transfer Academic Update", note: "Fall grades and spring classes. Changes are taken through March 15." },
    AID,
    OPEN_HOUSE,
    { label: "Mid-April", until: "2027-04-30", what: "Decisions come out" },
    ORIENTATION,
    { label: "June 1", until: "2027-06-01", what: "Say yes to UCSB", note: "UCSB calls this the Statement of Intent to Register, or SIR." },
    { label: "June 15", until: "2027-06-15", what: "Ask for university housing" },
    ...SHARED_END,
  ],
};

/** The first row that isn't over on `today` ("2027-03-04"), or -1 after the last. */
export function nextUp(dates: IncomingDate[], today: string): number {
  return dates.findIndex((d) => today <= d.until);
}
