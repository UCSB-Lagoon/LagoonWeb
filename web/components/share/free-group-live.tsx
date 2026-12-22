"use client";

import { useEffect, useState } from "react";
import { FreeHeatmap } from "./free-heatmap";
import { ShareCTA } from "./share-cta";
import { BusyEditor } from "./busy-editor";
import { trackSiteEvent } from "@/components/site-analytics";
import {
  GuestError, fetchMyTimes, readToken, removeTimes, saveTimes, writeToken,
  type BusyBlock, type MyTimes,
} from "@/lib/free-guest";
import { dayName, headline, isWholeDay, longDayName, membersLine, range, type FreeGroup } from "@/lib/share-format";

const APP_STREAM = "G-5HY7LBXP8G";

/**
 * The group itself: the answer, joining it from here, and who's in. A client
 * component because adding your times has to change the answer in front of you.
 * It never reloads the page for that: a reload would log a second link click.
 */
export function FreeGroupLive({ initial }: { initial: FreeGroup }) {
  const [group, setGroup] = useState(initial);
  const [token, setToken] = useState<string | null>(null);
  const [mine, setMine] = useState<MyTimes | null>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Someone who already added their times on this phone gets them back.
  useEffect(() => {
    const stored = readToken(initial.id);
    if (!stored) return;
    let live = true;
    fetchMyTimes(initial.id, stored)
      .then((times) => {
        if (!live) return;
        if (!times) return writeToken(initial.id, null);
        setToken(stored);
        setMine(times);
        setName(times.name);
      })
      .catch(() => {
        /* offline: keep the token, the page still shows the group */
      });
    return () => {
      live = false;
    };
  }, [initial.id]);

  const fail = (e: unknown) => setError(e instanceof GuestError ? e.message : "That didn't save. Try again in a moment.");

  async function save(busy: BusyBlock[]) {
    setSaving(true);
    setError(null);
    try {
      const saved = await saveTimes(group.id, name, busy, token);
      if (saved.token) {
        writeToken(group.id, saved.token);
        setToken(saved.token);
        trackSiteEvent(APP_STREAM, "group_times_added", { people: saved.group.scheduled_count });
      }
      setMine({ name: name.trim(), busy });
      setGroup(saved.group);
      setEditing(false);
      window.scrollTo({ top: 0 });
    } catch (e) {
      fail(e);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!token) return;
    setSaving(true);
    setError(null);
    try {
      const next = await removeTimes(group.id, token);
      writeToken(group.id, null);
      setToken(null);
      setMine(null);
      if (next) setGroup(next);
    } catch (e) {
      fail(e);
    } finally {
      setSaving(false);
    }
  }

  const h = headline(group);
  const webJoin = group.guest_slots_left !== undefined;

  return (
    <>
      <p className="text-xs font-black tracking-[0.14em] uppercase text-ink-500">
        {group.title ?? `${group.created_by_name}'s group`} · When are we free?
      </p>
      <h1 className="mt-3 font-display text-[34px] sm:text-[46px] leading-[1.04] font-extrabold tracking-[-0.03em] text-ink-900">
        {h.lead}
        {h.mark ? (
          <>
            <br />
            <mark className="px-1 rounded-sm bg-gold-500 text-on-accent [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">
              {h.mark}
            </mark>
          </>
        ) : null}
      </h1>
      <p className="mt-4 text-base text-ink-500">{membersLine(group)}</p>

      {!webJoin ? (
        <ShareCTA
          kind="free_group"
          appPath={`free/${group.id}`}
          label="Add my schedule — get Lagoon free"
          note="Lagoon reads your GOLD schedule in about 30 seconds. No one in the group sees your classes, only when you're free."
        />
      ) : mine ? (
        <section className="mt-7 rounded-2xl border border-cream-200 bg-panel p-5" aria-live="polite">
          <p className="text-lg font-bold text-ink-900">You&apos;re in, {mine.name}.</p>
          <p className="mt-1 text-sm text-ink-500">Your times count until the quarter ends. Change them from this browser.</p>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={() => { setError(null); setEditing(true); }} className="btn-secondary min-h-11 flex-1 justify-center">Edit my times</button>
            <button type="button" onClick={remove} disabled={saving} className="min-h-11 px-3 text-sm font-semibold text-ink-500 disabled:opacity-50">Remove me</button>
          </div>
        </section>
      ) : group.guest_slots_left === 0 ? (
        <>
          <p className="mt-7 text-base text-ink-700">This link has all the people it can take. You can still join in the app.</p>
          <ShareCTA kind="free_group" appPath={`free/${group.id}`} label="Get Lagoon for iPhone, free" />
        </>
      ) : (
        <form
          className="mt-7"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return setError("Add your first name so the group knows who you are.");
            setError(null);
            (document.activeElement as HTMLElement | null)?.blur();
            setEditing(true);
          }}
        >
          <label htmlFor="guest-name" className="text-sm font-bold text-ink-900">Your first name</label>
          <input
            id="guest-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={24}
            autoComplete="given-name"
            enterKeyHint="next"
            className="mt-2 block min-h-12 w-full rounded-[7px] border border-ink-400 bg-panel px-4 text-base text-ink-900"
          />
          <button type="submit" className="btn-primary mt-3 min-h-12 w-full justify-center">Add my times</button>
          <p className="mt-3 text-center text-[13px] text-ink-500">
            No app or account. The group sees your name and when you&apos;re free.
          </p>
        </form>
      )}

      {error && !editing ? <p role="alert" className="mt-3 text-center text-sm text-danger-ink">{error}</p> : null}

      {group.scheduled_count >= 2 && group.best.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-xs font-black tracking-[0.14em] uppercase text-ink-500">Everyone&apos;s free</h2>
          <ul className="mt-3 divide-y divide-cream-200 border-y border-cream-200">
            {group.best.map((w, i) => (
              <li key={i} className="flex items-baseline gap-4 py-3">
                <span className="w-10 font-mono text-sm text-ink-400">{dayName(w.d)}</span>
                <span className="font-semibold text-ink-900">
                  {isWholeDay(w, group) ? `All day — no one has class ${longDayName(w.d)}` : range(w.s, w.e)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {group.scheduled_count >= 1 ? (
        <section className="mt-10">
          <h2 className="mb-3 text-xs font-black tracking-[0.14em] uppercase text-ink-500">The week</h2>
          <FreeHeatmap group={group} />
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-xs font-black tracking-[0.14em] uppercase text-ink-500">Who&apos;s in</h2>
        <ul className="mt-3 divide-y divide-cream-200">
          {group.members.map((m, i) => (
            <li key={i} className="flex items-center justify-between py-3">
              <span className="font-semibold text-ink-900">{m.name}</span>
              <span className={m.has_schedule ? "text-sm text-ink-700" : "text-sm text-ink-400"}>
                {m.guest ? "From the link" : m.has_schedule ? "Schedule in" : "No classes yet"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {webJoin && group.guest_slots_left !== 0 ? (
        <section className="mt-10 border-t border-cream-200 pt-6">
          <h2 className="font-display text-xl font-bold text-ink-900">Skip the tapping next time.</h2>
          <p className="mt-1 text-sm text-ink-500">Lagoon reads your real UCSB schedule, so your times stay right every quarter.</p>
          <ShareCTA
            kind={mine ? "free_group_guest" : "free_group"}
            appPath={`free/${group.id}`}
            guestToken={token}
            label="Get Lagoon for iPhone, free"
          />
        </section>
      ) : null}

      {editing ? (
        <BusyEditor
          initial={mine?.busy ?? []}
          saveLabel={mine ? "Save my times" : "Add my times"}
          saving={saving}
          error={error}
          onSave={save}
          onClose={() => { setError(null); setEditing(false); }}
        />
      ) : null}
    </>
  );
}
