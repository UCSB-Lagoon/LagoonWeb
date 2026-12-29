"use client";
import { useEffect, useState } from "react";
import { clock } from "@/lib/dining";

const tools = {
  week: "Schedule builder",
  gpa: "GPA calculator",
  finals: "Finals planner",
};
type Tool = keyof typeof tools;
const points: Record<string, number> = {
  "A+": 4,
  A: 4,
  "A-": 3.7,
  "B+": 3.3,
  B: 3,
  "B-": 2.7,
  "C+": 2.3,
  C: 2,
  "C-": 1.7,
  "D+": 1.3,
  D: 1,
  "D-": 0.7,
  F: 0,
};
type Entry = {
  id: number;
  name: string;
  days: string[];
  date: string;
  start: string;
  end: string;
  room: string;
  grade: string;
  units: number;
};
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const key = "lagoon-campus-plan-v1";
type Plan = Record<Tool, Entry[]>;
const empty: Plan = { week: [], gpa: [], finals: [] };
function time(s: string) {
  return clock(+s.slice(0, 2) * 60 + +s.slice(3));
}
function valid(row: Entry) {
  return (
    typeof row?.name === "string" &&
    typeof row.room === "string" &&
    Array.isArray(row.days) &&
    [row.date, row.start, row.end, row.grade].every(
      (v) => typeof v === "string",
    ) &&
    Number.isFinite(row.id) &&
    Number.isFinite(row.units)
  );
}
export function Planner() {
  const [tool, setTool] = useState<Tool>("week");
  const [plan, setPlan] = useState<Plan>(empty);
  const [ready, setReady] = useState(false);
  const [save, setSave] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    function route() {
      const t = location.hash.slice(1);
      if (Object.hasOwn(tools, t)) {
        setError("");
        setTool(t as Tool);
        document.getElementById("planner")?.scrollIntoView();
      }
    }
    setReady(true);
    route();
    window.addEventListener("hashchange", route);
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          ![parsed.week, parsed.gpa, parsed.finals].every(
            (a) => Array.isArray(a) && a.every(valid),
          )
        )
          throw Error();
        setPlan(parsed);
        setSave(true);
      }
    } catch {
      setMessage("Couldn’t read a saved plan. You can still plan here.");
    }
    return () => window.removeEventListener("hashchange", route);
  }, []);
  function update(next: Plan, persist = save) {
    setPlan(next);
    try {
      if (persist) localStorage.setItem(key, JSON.stringify(next));
      else if (save) localStorage.removeItem(key);
      setSave(persist);
      setMessage("");
    } catch {
      setMessage(
        "Browser storage unavailable. Changes are only in this tab. Check browser settings to clear saved data.",
      );
    }
  }
  const rows = plan[tool];
  const graded = plan.gpa.filter((r) => Object.hasOwn(points, r.grade));
  const units = graded.reduce((n, r) => n + r.units, 0);
  const gpa = graded.reduce((n, r) => n + r.units * points[r.grade], 0);
  const conflicts = (a: Entry) =>
    rows.some(
      (b) =>
        b.id !== a.id &&
        (tool === "week"
          ? a.days.some((d) => b.days.includes(d))
          : a.date === b.date) &&
        a.start < b.end &&
        b.start < a.end,
    );
  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      data = new FormData(form);
    const field = (k: string) => String(data.get(k) ?? "").trim();
    const entry: Entry = {
      id: Date.now(),
      name: field("course"),
      days: data.getAll("day").map(String),
      date: field("date"),
      start: field("start"),
      end: field("end"),
      room: field("room"),
      grade: field("grade"),
      units: Number(field("units")),
    };
    if (!ready) return;
    if (!entry.name) return setError("Enter a course name.");
    if (tool === "week" && !entry.days.length)
      return setError("Choose at least one weekday.");
    if (tool !== "gpa" && entry.end <= entry.start)
      return setError("End time must be later than start time.");
    update({
      ...plan,
      [tool]: [...rows, entry].sort(
        (a, b) =>
          a.date.localeCompare(b.date) || a.start.localeCompare(b.start),
      ),
    });
    setError("");
    form.reset();
  }
  function item(r: Entry) {
    return (
      <li key={r.id}>
        <div>
          <b>{r.name}</b>{" "}
          {tool === "gpa"
            ? r.grade + " · " + r.units + " units"
            : time(r.start) + " – " + time(r.end) + " " + r.room}
          {tool !== "gpa" && conflicts(r) && <strong> · Time conflict</strong>}
        </div>
        <button
          aria-label={"Remove " + r.name}
          onClick={() =>
            update({ ...plan, [tool]: rows.filter((a) => a.id !== r.id) })
          }
        >
          Remove
        </button>
      </li>
    );
  }
  return (
    <section id="planner">
      <span className="eyebrow">Academic tools</span>
      <h2>Plan your quarter.</h2>
      <div className="switches">
        {(Object.keys(tools) as Tool[]).map((t) => (
          <button
            key={t}
            aria-pressed={tool === t}
            onClick={() => {
              setTool(t);
              setError("");
            }}
          >
            {tools[t]}
          </button>
        ))}
      </div>
      <p>
        {tool === "week"
          ? "Add weekly meetings in campus time. Check for overlaps before registering."
          : tool === "gpa"
            ? "Estimate your quarter GPA. Pass/no pass courses are excluded."
            : "Enter confirmed exam dates and times from GOLD. All times are Pacific."}{" "}
        <a href="https://my.sa.ucsb.edu/gold/">Open GOLD ↗</a>
      </p>
      <form key={tool} method="post" onSubmit={add} autoComplete="off">
        <label>
          Course
          <input
            required
            name="course"
            maxLength={48}
            placeholder="ECON 10A"
            list="course-names"
          />
        </label>
        <datalist id="course-names">
          {Array.from(new Set(plan.week.map((r) => r.name))).map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        {tool === "gpa" ? (
          <>
            <label>
              Units
              <input
                required
                name="units"
                type="number"
                min="0.1"
                step="0.1"
                defaultValue="4"
              />
            </label>
            <label>
              Grade
              <select name="grade" defaultValue="A">
                {[...Object.keys(points), "P", "NP"].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <>
            {tool === "week" ? (
              <fieldset>
                <legend>Meeting days</legend>
                {weekdays.map((d) => (
                  <label key={d}>
                    <input type="checkbox" name="day" value={d} />
                    {d}
                  </label>
                ))}
              </fieldset>
            ) : (
              <label>
                Exam date
                <input required type="date" name="date" />
              </label>
            )}
            <label>
              Start
              <input type="time" required name="start" />
            </label>
            <label>
              End
              <input type="time" required name="end" />
            </label>
            <label>
              Room (optional)
              <input name="room" maxLength={48} />
            </label>
          </>
        )}
        <button type="submit" disabled={!ready}>
          Add {tool === "week" ? "meeting" : tool === "gpa" ? "course" : "exam"}{" "}
          +
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      <div aria-live="polite">
        {tool === "gpa" ? (
          <>
            <h3>
              Estimated GPA · {units ? (gpa / units).toFixed(2) : "—"} (
              {units.toFixed(1)} graded units)
            </h3>
            <ul>{rows.map(item)}</ul>
          </>
        ) : (
          (tool === "week"
            ? weekdays
            : Array.from(new Set(rows.map((r) => r.date)))
          ).map((d) => {
            const group = rows.filter((r) =>
              tool === "week" ? r.days.includes(d) : r.date === d,
            );
            return group.length ? (
              <div key={d}>
                <h3>
                  {tool === "week"
                    ? d
                    : new Date(d + "T12:00:00Z").toLocaleDateString("en-US", {
                        dateStyle: "full",
                        timeZone: "UTC",
                      })}
                </h3>
                <ul>{group.map(item)}</ul>
              </div>
            ) : null;
          })
        )}
      </div>
      <label className="save">
        <input
          type="checkbox"
          checked={save}
          onChange={(e) => update(plan, e.target.checked)}
        />{" "}
        Save all three plans in this browser. Uncheck to erase the saved copy.
      </label>
      <p role="status">{message}</p>
    </section>
  );
}
