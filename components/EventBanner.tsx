"use client";

import { useEffect, useState } from "react";
import { DAY_EVENTS } from "@/lib/content/events";
import { eventOn } from "@/lib/events";
import { getLevel } from "@/lib/levels";
import { useGameStore } from "@/lib/store";
import { PixelIcon } from "./PixelArt";

/** Counts the day card, which is on top for the first moments of it. */
const SHOWN_MS = 7500;

/** What today is about, each morning. It waits for anything else on screen to finish. */
export default function EventBanner() {
  const run = useGameStore((state) => state.run);
  const busy = useGameStore((state) => state.panel !== null || state.room !== null || state.arrival !== null || state.toast !== null);
  const [over, setOver] = useState<string | null>(null);
  const today = run && !run.christmas && run.slot === "morning" ? `${run.seed}-${run.day}` : null;
  const showing = today !== null && today !== over && !busy;

  useEffect(() => {
    if (!showing) return;
    const timer = setTimeout(() => setOver(today), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [showing, today]);

  if (!run || !showing) return null;
  const level = getLevel(run.levelId);
  const event = eventOn(level, run.day);
  if (!event) return null;
  const { title, line, icon } = DAY_EVENTS[event];
  return (
    <div role="status" className="pointer-events-none absolute inset-x-0 top-48 z-20 flex justify-center px-4 md:top-4">
      <div key={today} data-testid="event-banner" className="panel-cream event-banner flex max-w-xs items-center gap-3 px-4 py-2 md:max-w-sm">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-cocoa bg-dusk"><PixelIcon name={icon} scale={2} /></span>
        <div>
          <p className="font-pixel text-lg leading-tight text-cocoa">{title}</p>
          <p className="text-sm leading-snug text-night">{line.replaceAll("{name}", level.name)}</p>
        </div>
      </div>
    </div>
  );
}
