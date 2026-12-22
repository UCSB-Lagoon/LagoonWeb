"use client";

import { useEffect, useRef, useState } from "react";
import { DAY_CODES, clock, dayName, longDayName, range } from "@/lib/share-format";
import {
  GRID_START, ROWS, ROW_MINUTES, blocksFrom, cellsFrom, emptyCells, paint, tap,
  type BusyBlock, type Cells,
} from "@/lib/free-guest";

const timeOf = (row: number) => GRID_START + row * ROW_MINUTES;

/**
 * "When are you busy?" — a full-screen week you drag over. Tapping marks an
 * hour, dragging marks exactly what you cover, tapping a marked stretch clears
 * it. The whole day fits the screen because a drag here can't also scroll.
 */
export function BusyEditor({ initial, saveLabel, saving, error, onSave, onClose }: {
  initial: BusyBlock[];
  saveLabel: string;
  saving: boolean;
  error: string | null;
  onSave: (busy: BusyBlock[]) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [cells, setCells] = useState<Cells>(() => cellsFrom(initial));
  const [drag, setDrag] = useState<{ day: number; from: number; to: number } | null>(null);
  const [focus, setFocus] = useState<[number, number]>([0, 2]);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = before;
    };
  }, []);

  const shown = drag && drag.from !== drag.to ? paint(cells, drag.day, drag.from, drag.to) : cells;
  const blocks = blocksFrom(cells);

  const cellAt = (x: number, y: number): [number, number] => {
    const box = grid.current!.getBoundingClientRect();
    const clamp = (v: number, max: number) => Math.min(max, Math.max(0, Math.floor(v)));
    return [
      clamp(((x - box.left) / box.width) * DAY_CODES.length, DAY_CODES.length - 1),
      clamp(((y - box.top) / box.height) * ROWS, ROWS - 1),
    ];
  };

  const readout = drag
    ? `${dayName(DAY_CODES[drag.day])} ${range(timeOf(Math.min(drag.from, drag.to)), timeOf(Math.max(drag.from, drag.to) + 1))}`
    : "Drag over each class. Tap to add or clear an hour.";

  const move = (day: number, row: number) => {
    const next: [number, number] = [Math.min(4, Math.max(0, day)), Math.min(ROWS - 1, Math.max(0, row))];
    setFocus(next);
    grid.current?.querySelector<HTMLButtonElement>(`[data-cell="${next[0]}-${next[1]}"]`)?.focus();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="busy-title"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-cream-50 p-0 text-ink-900 sm:m-auto sm:h-[min(760px,94dvh)] sm:w-[560px] sm:rounded-3xl sm:border sm:border-cream-200"
    >
      <div className="flex h-full flex-col px-4 pt-[max(14px,env(safe-area-inset-top))] pb-[max(14px,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between">
          <h2 id="busy-title" className="font-display text-2xl font-extrabold tracking-[-0.02em]">When are you busy?</h2>
          <button type="button" onClick={onClose} className="-mr-2 min-h-11 px-3 text-sm font-semibold text-ink-500">Cancel</button>
        </div>
        <p className={drag ? "h-6 text-sm font-bold text-ink-900" : "h-6 truncate text-[13px] text-ink-500"}>{readout}</p>

        <div className="mt-1 flex min-h-[400px] flex-1 gap-1.5">
          <div className="relative w-7 shrink-0 font-mono text-[10px] text-ink-400" aria-hidden="true">
            <div className="absolute inset-x-0 top-6 bottom-0">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className="absolute right-0 leading-none" style={{ top: `${(i / 6) * 100}%` }}>
                  {clock(GRID_START + i * 120).replace(":00 ", "").replace("AM", "a").replace("PM", "p")}
                </span>
              ))}
            </div>
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-6 gap-1" aria-hidden="true">
              {DAY_CODES.map((d) => (
                <div key={d} className="flex-1 text-center text-xs font-bold text-ink-500">{dayName(d)}</div>
              ))}
            </div>
            <div
              ref={grid}
              className="flex min-h-0 flex-1 touch-none select-none gap-1"
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                const [day, row] = cellAt(e.clientX, e.clientY);
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag({ day, from: row, to: row });
              }}
              onPointerMove={(e) => {
                if (drag) setDrag({ ...drag, to: cellAt(e.clientX, e.clientY)[1] });
              }}
              onPointerUp={() => {
                if (!drag) return;
                setCells(drag.from === drag.to ? tap(cells, drag.day, drag.from) : paint(cells, drag.day, drag.from, drag.to));
                setDrag(null);
              }}
              onPointerCancel={() => setDrag(null)}
            >
              {DAY_CODES.map((d, day) => (
                <div key={d} role="group" aria-label={longDayName(d)} className="flex flex-1 flex-col overflow-hidden rounded-lg border border-cream-200 bg-cream-100">
                  {shown[day].map((busy, row) => (
                    <button
                      key={row}
                      type="button"
                      data-cell={`${day}-${row}`}
                      aria-pressed={busy}
                      aria-label={`${longDayName(d)} ${clock(timeOf(row))}`}
                      tabIndex={focus[0] === day && focus[1] === row ? 0 : -1}
                      // Pointer taps are the grid's; detail 0 is the keyboard.
                      onClick={(e) => { if (e.detail === 0) setCells(paint(cells, day, row, row, !busy)); }}
                      onKeyDown={(e) => {
                        const step = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
                        if (!step) return;
                        e.preventDefault();
                        move(day + step[0], row + step[1]);
                      }}
                      className={`min-h-0 flex-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink-900 ${
                        busy ? "bg-course-coral" : row % 2 === 0 && row > 0 ? "border-t border-cream-200" : ""
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <p role="alert" className="mt-2 min-h-5 text-center text-sm text-danger-ink">{error}</p>
        <div className="mt-1 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCells(emptyCells())}
            disabled={!blocks.length || saving}
            className="min-h-12 px-3 text-sm font-semibold text-ink-500 disabled:opacity-40"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => onSave(blocks)}
            disabled={!blocks.length || saving}
            className="btn-primary min-h-12 flex-1 justify-center disabled:opacity-50"
          >
            {saving ? "Saving…" : saveLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
