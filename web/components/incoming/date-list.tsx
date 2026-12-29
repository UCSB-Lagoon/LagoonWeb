"use client";

import { useEffect, useState } from "react";
import { campusDate } from "@/lib/dining";
import { INCOMING_DATES, nextUp, type IncomingKind } from "@/lib/incoming";

const KINDS: { kind: IncomingKind; label: string }[] = [
  { kind: "first-year", label: "First-year" },
  { kind: "transfer", label: "Transfer" },
];

/**
 * The page is static, so "next" is decided here on the campus clock. Without
 * JavaScript both lists show, dated, with no claim about today.
 */
export function DateList() {
  const [today, setToday] = useState<string | null>(null);
  const [kind, setKind] = useState<IncomingKind>("first-year");
  useEffect(() => setToday(campusDate(new Date())), []);

  return (
    <>
      {today && (
        <div className="incoming-switch" role="group" aria-label="Starting as">
          {KINDS.map((k) => (
            <button key={k.kind} type="button" aria-pressed={kind === k.kind} onClick={() => setKind(k.kind)}>{k.label}</button>
          ))}
        </div>
      )}
      {KINDS.filter((k) => !today || k.kind === kind).map((k) => {
        const dates = INCOMING_DATES[k.kind];
        const next = today ? nextUp(dates, today) : -1;
        return (
          <div key={k.kind}>
            <h3 className={today ? "incoming-sr" : "incoming-kind"}>{k.label} students</h3>
            <ol className="incoming-dates">
              {dates.map((d, i) => {
                const over = today !== null && today > d.until;
                return (
                  <li key={d.label + d.what} className={over ? "is-over" : i === next ? "is-next" : undefined}>
                    <span className="incoming-when">{d.label}{i === next && <em>Next</em>}</span>
                    <div>
                      <strong>{d.what}</strong>
                      {over && <span className="incoming-sr"> (passed)</span>}
                      {d.note && <p>{d.note}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
    </>
  );
}
