"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Landmark, Search, Utensils } from "lucide-react";
import {
  edition,
  editions,
  campusTime,
  priority,
  registrar,
  upcoming,
  type Bulletin,
  type Edition,
} from "@/lib/coast";
import {
  clock,
  DINING_HALLS,
  focusMeal,
  statusLine,
  longDate,
} from "@/lib/dining";
import { Planner } from "./planner";

const places = [
  ["Storke Tower", Landmark, 69, 30],
  ["UCSB Library", BookOpen, 35, 51],
  ["Dining commons", Utensils, 88, 54],
] as const;
const library = "https://www.library.ucsb.edu/hours";
const store = "https://apps.apple.com/us/app/id6760681142";

export function CoastHome() {
  const [now, setNow] = useState<Date | null>(null);
  const [data, setData] = useState<Bulletin | null>(null);
  const [scene, setScene] = useState<Edition | null>(null);
  const [place, setPlace] = useState<number | null>(null);
  useEffect(() => {
    let stopped = false;
    const tick = () => setNow(new Date());
    const load = async () => {
      try {
        const response = await fetch("/campus-now.json", {
          signal: AbortSignal.timeout(12000),
        });
        const report = response.ok ? await response.json() : null;
        if (!stopped) setData(report?.menus && report.hours ? report : null);
      } catch {
        if (!stopped) setData(null);
      }
    };
    tick();
    void load();
    const timer = setInterval(tick, 30000),
      refresh = setInterval(load, 1800000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      stopped = true;
      clearInterval(timer);
      clearInterval(refresh);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  const { day, minute } = now ? campusTime(now) : { day: "", minute: 0 };
  const phase = scene ?? (now ? edition(now) : "afternoon");
  const weather = data?.weather;
  const age =
    weather && now ? now.getTime() - Date.parse(weather.time) : Infinity;
  const hours = data?.hours[day];
  const [question, action, url] = priority(day);
  return (
    <div className="coast">
      <div className="shore hero">
        <div>
          <div className="eyebrow">
            Santa Barbara, CA{" "}
            {weather && age >= 0 && age < 10800000 && (
              <a
                href="https://www.weather.gov/lox/"
                title={
                  "Santa Barbara Airport · " +
                  weather.description +
                  " · " +
                  clock(campusTime(new Date(weather.time)).minute)
                }
              >
                {" "}
                · {weather.fahrenheit}°F
              </a>
            )}
          </div>
          <h1>
            Your day
            <br /> at <em>UCSB.</em>
          </h1>
          <p>
            Bring your GOLD schedule, dining menus and free time with friends
            together on your iPhone.
          </p>
          <div className="call">
            <a className="download" href={store} data-lagoon-cta="hero">
              Download Lagoon ↗
            </a>{" "}
            Free for iPhone
          </div>
          <Link className="incoming" href="/2027">
            Starting in 2027? Get your checklist →
          </Link>
        </div>
        <figure>
          <div className="view">
            <Image
              src={"/coast/" + phase + ".webp"}
              alt={
                "The UCSB lagoon at " +
                phase +
                " with Storke Tower and a cyclist"
              }
              width={1536}
              height={1024}
              unoptimized
              priority
            />
            {places.map(([name, Icon, x, y], i) => (
              <button
                key={name}
                aria-label={name}
                title={name}
                aria-expanded={place === i}
                style={{ left: x + "%", top: y + "%" }}
                onClick={() => setPlace(place === i ? null : i)}
              >
                <Icon size={18} />
              </button>
            ))}
          </div>
          <figcaption>
            <label>
              Scene{" "}
              <select
                aria-label="Illustration time"
                value={scene ?? ""}
                onChange={(e) =>
                  setScene((e.target.value || null) as Edition | null)
                }
              >
                <option value="">Campus time</option>
                {editions.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </label>
            <span>{now ? clock(minute) + " PT" : "Santa Barbara"}</span>
          </figcaption>
          {place !== null && (
            <div className="place" role="status">
              <strong>{places[place][0]}</strong>
              {place === 0 ? (
                <p>
                  Look for the bell tower beside the University Center.{" "}
                  <a href="https://map.ucsb.edu/">Open campus map ↗</a>
                </p>
              ) : place === 1 ? (
                <p>
                  {hours
                    ? "Main library today · " + hours
                    : "Check today’s library schedule."}{" "}
                  <a href={library}>Hours and late-night access ↗</a>
                </p>
              ) : (
                <p>
                  <a href="#commons">See today’s four menus ↓</a>
                </p>
              )}
            </div>
          )}
        </figure>
      </div>
      <section className="ocean" id="grades">
        <div className="shore explore">
          <div>
            <span className="eyebrow">Course explorer</span>
            <h2>Explore course grades.</h2>
            <p>Compare grade distributions by instructor and quarter.</p>
          </div>
          <div>
            <form action="/courses" role="search">
              <Search size={20} />
              <input
                name="q"
                type="search"
                aria-label="Course code"
                placeholder="Course code, e.g. ECON 10A"
                maxLength={80}
              />
              <button aria-label="Search courses">
                <ArrowRight />
              </button>
            </form>
            <div className="examples">
              Try{" "}
              {["econ-10a", "math-3a", "chem-1a"].map((code) => (
                <Link key={code} prefetch={false} href={"/courses/" + code}>
                  {code.replace("-", " ").toUpperCase()}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
      <div className="shore">
        <nav className="toolnav" aria-label="Quick tools">
          <a href="#commons">Dining today ↓</a>
          <a href="#week">Schedule builder ↓</a>
          <a href="#gpa">GPA calculator ↓</a>
          <a href="#finals">Finals planner ↓</a>
        </nav>
        <section className="today">
          <div>
            <span className="eyebrow">
              {day ? longDate(day) : "Santa Barbara"}
            </span>
            <h2>On campus today</h2>
          </div>
          <p>
            {question} <a href={url}>{action} →</a>
          </p>
        </section>
        <div className="live">
          <section id="commons">
            <h3>Dining commons</h3>
            {DINING_HALLS.map(({ slug, name }) => {
              const meals = data?.menus[slug]
                ?.find((d) => d.date === day)
                ?.meals?.map((m) => ({ ...m, stations: [] }));
              const meal = meals?.[focusMeal(meals, minute)];
              return (
                <Link
                  key={slug}
                  href={"/dining/" + slug}
                  prefetch={false}
                  className="line"
                >
                  <b>{name} ↗</b>
                  <span>
                    {meals ? statusLine(meals, minute) : "Check menu and hours"}
                  </span>
                  {meal?.dishes.length ? (
                    <small>{meal.dishes.join(" · ")}</small>
                  ) : null}
                </Link>
              );
            })}
          </section>
          <section>
            <h3>Campus essentials</h3>
            <a className="line" href={library}>
              <b>UCSB Library ↗</b>
              <span>{hours ? "Main · " + hours : "Check today’s hours"}</span>
            </a>
            <a className="line" href="https://www.weather.gov/lox/">
              <b>Airport weather ↗</b>
              <span>
                {weather && age >= 0 && age < 10800000
                  ? weather.fahrenheit +
                    "°F · " +
                    weather.description +
                    " · " +
                    clock(campusTime(new Date(weather.time)).minute)
                  : "Check forecast"}
              </span>
            </a>
            <h3>Letters &amp; Science deadlines</h3>
            {day &&
              upcoming(day).map(([date, title]) => (
                <a className="line" href={registrar} key={date}>
                  <b>{title}</b>
                  <span>{longDate(date)}</span>
                </a>
              ))}
            <a className="incoming" href={registrar}>
              All colleges and deadlines ↗
            </a>
          </section>
        </div>
        <Planner />
        <div className="shortcuts">
          <a href="https://my.sa.ucsb.edu/gold/">GOLD ↗</a>
          <a href="https://ucsb.instructure.com/">Canvas ↗</a>
          <Link href="/guides">Campus guides</Link>
          <Link href="/support">Support</Link>
          <a href={store + "?see-all=reviews"} data-lagoon-review="true">
            App Store reviews ↗
          </a>
        </div>
      </div>
    </div>
  );
}
