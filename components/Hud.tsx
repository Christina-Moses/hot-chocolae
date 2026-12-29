"use client";

import { useEffect } from "react";
import type { IconName } from "@/game/art/icons";
import { ROOMS } from "@/game/rooms";
import { TIME_SLOTS, type TimeSlot } from "@/lib/content/types";
import { getLevel } from "@/lib/levels";
import { hasLid } from "@/lib/recipe";
import type { Run } from "@/lib/run";
import { useSettings } from "@/lib/settings";
import { useGameStore } from "@/lib/store";
import { PixelIcon } from "./PixelArt";
import SpillMug from "./SpillMug";

export const SLOT_LABELS: Record<TimeSlot, string> = {
  morning: "Morning",
  midday: "Midday",
  afternoon: "Afternoon",
  evening: "Evening",
};
const SLOT_ICONS: Record<TimeSlot, IconName> = { morning: "dawn", midday: "sun", afternoon: "cloud", evening: "moon" };

/** The four moments of the day: spent, being spent, and still to come. */
function Moments({ run }: { run: Run }) {
  const now = TIME_SLOTS.indexOf(run.slot);
  const isSpending = run.visit !== null && !run.visit.paid;
  return (
    <div
      role="img"
      aria-label={`Moment ${now + 1} of ${TIME_SLOTS.length}${isSpending ? ", passing while you’re in here" : ""}`}
      title={isSpending ? "This moment passes when you leave" : "Visits and chats each use one moment"}
      className="pointer-events-auto mt-1 flex gap-1"
    >
      {TIME_SLOTS.map((slot, i) => (
        <span key={slot} className="h-1.5 w-4 bg-night">
          <span
            className={`block h-full transition-[width] duration-700 ${i < now ? "bg-cocoa-light" : "bg-lantern"}`}
            style={{ width: i < now || (i === now && !isSpending) ? "100%" : i === now ? "50%" : "0%" }}
          />
        </span>
      ))}
    </div>
  );
}

export default function Hud() {
  const run = useGameStore((state) => state.run);
  const save = useGameStore((state) => state.save);
  const room = useGameStore((state) => state.room);
  const area = useGameStore((state) => state.area);
  const offlineOnly = useSettings((state) => state.offlineOnly);
  const offline = useGameStore((state) => state.offline) || offlineOnly;
  const wait = useGameStore((state) => state.wait);
  const toggleJournal = useGameStore((state) => state.toggleJournal);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
      if (event.key.toLowerCase() === "j" && !typing && !event.repeat && !event.ctrlKey && !event.metaKey) {
        toggleJournal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleJournal]);

  if (!run) return null;
  const level = getLevel(run.levelId);
  const lid = hasLid(run, save);
  const unmarked = run.notes.filter((note) => !note.mark).length + run.stickers.filter((sticker) => !sticker.sort).length;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3 font-pixel text-cream sm:p-4">
      <div className="flex flex-col items-start gap-2">
        <section aria-label="Day and time" className="panel-dusk flex items-center gap-3 px-3 py-2">
          <PixelIcon name={SLOT_ICONS[run.slot]} />
          <div>
            <p className="text-lg leading-tight whitespace-nowrap">
              {run.christmas ? "Christmas" : <>Day <span className="font-digits font-bold">{run.day}</span><span className="text-sm text-snow-shadow"> of <span className="font-digits font-bold">{level.days}</span></span></>}
            </p>
            <p className="text-sm leading-tight text-lantern">{SLOT_LABELS[run.slot]}</p>
            {!run.christmas && <Moments run={run} />}
            <p data-testid="place-name" className="mt-1 max-w-36 text-xs leading-tight text-snow-shadow">{room ? ROOMS[room].name : area}</p>
          </div>
        </section>
        {run.christmas ? (
          <p className="panel-dusk max-w-44 px-3 py-2 text-sm leading-tight">{run.gift ? `Wrap ${level.name}’s gift at home` : `Go to the market and choose ${level.name}’s gift`}</p>
        ) : (
          <button
            type="button"
            title="Skip to the next moment"
            className="hud-button px-3 py-1.5 text-sm"
            onClick={(event) => {
              event.currentTarget.blur(); // so Space goes back to the village
              wait();
            }}
          >
            Let time pass
          </button>
        )}
      </div>

      <div className="flex flex-col items-end gap-2">
        <section aria-label="Spill meter" className="panel-dusk flex items-center gap-3 px-3 py-2">
          <SpillMug spill={run.spill} lid={lid} />
          {lid && <span className="sr-only">A marshmallow sits on top. </span>}
          <div>
            <p className="text-sm leading-tight">Spill</p>
            <div
              role="meter"
              aria-label="Spill"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={run.spill}
              className="mt-1 h-3 w-16 border-2 border-night bg-night sm:w-28"
            >
              <div className="h-full bg-cranberry transition-[width] duration-500" style={{ width: `${run.spill}%` }} />
            </div>
          </div>
        </section>
        <button
          type="button"
          className="hud-button flex items-center gap-2 px-3 py-2 text-sm"
          onClick={(event) => {
            event.currentTarget.blur();
            toggleJournal();
          }}
        >
          <PixelIcon name="journal" scale={2} />
          Journal <span className="text-snow-shadow touch:hidden">(J)</span>
          {unmarked > 0 && (
            <span key={run.notes.length + run.stickers.length} className="pop-in rounded-md bg-lantern px-1.5 text-night">
              {unmarked}<span className="sr-only"> still to sort</span>
            </span>
          )}
        </button>
        {offline && (
          <span role="img" aria-label="Playing offline" title="Playing offline" className="pointer-events-auto">
            <PixelIcon name="snowflake" scale={2} />
          </span>
        )}
      </div>
    </div>
  );
}
