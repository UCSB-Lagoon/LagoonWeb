"use client";

import { useEffect, useState } from "react";
import {
  campusDate, campusMinute, focusMeal, longDate, mealHours, statusLine, UCSB_MENU_URL,
  type HallDay, type HallSlug, type Meal,
} from "@/lib/dining";

const TAG_LABEL: Record<string, string> = { Vegan: "VGN", Vegetarian: "V", "Contains nuts": "Nuts" };

function MealMenu({ meal, open }: { meal: Meal; open: boolean }) {
  const hours = mealHours(meal);
  return (
    <details className="dining-meal" open={open}>
      <summary><h3>{meal.name}</h3><span>{hours ?? "Hours not listed"}</span></summary>
      <div className="dining-stations">
        {meal.stations.map((station, i) => (
          <section key={i}>
            <h4>{station.name}</h4>
            <ul>
              {station.dishes.map((dish, j) => (
                <li key={j}>
                  {dish.name}
                  {dish.tags.map((tag) => <abbr key={tag} title={tag}>{TAG_LABEL[tag]}</abbr>)}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </details>
  );
}

function DayMenu({ day, hallName, focus, source }: { day: HallDay; hallName: string; focus: number; source: string }) {
  if (day.meals === null) {
    return <p className="dining-note">We couldn’t read this menu from UCSB just now. <a href={source}>See it on UCSB Campus Dining ↗</a></p>;
  }
  if (!day.meals.length) {
    return <p className="dining-note">{hallName} is closed on {longDate(day.date)}, according to <a href={source}>UCSB Campus Dining ↗</a></p>;
  }
  return day.meals.map((meal, i) => <MealMenu key={`${day.date}-${meal.name}-${i === focus}`} meal={meal} open={i === focus} />);
}

/**
 * The page is cached, so "today" and "open now" are decided here, on the
 * campus clock, not when the page was built. Until the clock is read (and
 * without JavaScript) it shows the dated menu and makes no claim about now.
 */
export function HallMenu({ hall, hallName, days }: { hall: HallSlug; hallName: string; days: HallDay[] }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  }, []);

  const source = (date: string) => `${UCSB_MENU_URL}?dc=${hall}&d=${date}`;
  const index = now ? days.findIndex((d) => d.date === campusDate(now)) : 0;
  if (now && index < 0) {
    const today = campusDate(now);
    return (
      <section className="dining-day">
        <h2>{longDate(today)}</h2>
        <p className="dining-note" role="status">Today’s menu is still loading. Reload in a few seconds, or <a href={source(today)}>see it on UCSB Campus Dining ↗</a></p>
      </section>
    );
  }

  const today = days[index];
  const tomorrow = days[index + 1];
  const minute = now ? campusMinute(now) : null;
  // -1 once today is over: then tomorrow's first meal is the one to open.
  const focus = minute === null || !today.meals ? 0 : focusMeal(today.meals, minute);
  return (
    <>
      <section className="dining-day" aria-labelledby="dining-today">
        <div className="dining-day-heading">
          <h2 id="dining-today">{longDate(today.date)}</h2>
          <p className="dining-status">{minute === null ? "\u00a0" : statusLine(today.meals, minute)}</p>
        </div>
        <DayMenu day={today} hallName={hallName} focus={focus} source={source(today.date)} />
      </section>
      {tomorrow && (
        <section className="dining-day" aria-labelledby="dining-tomorrow">
          <div className="dining-day-heading"><h2 id="dining-tomorrow">{longDate(tomorrow.date)}</h2></div>
          <DayMenu day={tomorrow} hallName={hallName} focus={focus < 0 ? 0 : -1} source={source(tomorrow.date)} />
        </section>
      )}
    </>
  );
}
