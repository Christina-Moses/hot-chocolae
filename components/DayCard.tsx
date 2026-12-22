"use client";

import { useGameStore } from "@/lib/store";
import { SLOT_LABELS } from "./Hud";

/** A quick fade through the night each time the clock moves. */
export default function DayCard() {
  const run = useGameStore((state) => state.run);
  if (!run) return null;
  return (
    <div
      key={`${run.seed}-${run.day}-${run.slot}`}
      role="status"
      className="day-card pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-night font-pixel text-cream"
    >
      <p className="text-5xl">{run.christmas ? "Christmas" : <>Day <span className="font-digits font-bold">{run.day}</span></>}</p>
      <p className="mt-2 text-2xl text-lantern">{SLOT_LABELS[run.slot]}</p>
    </div>
  );
}
