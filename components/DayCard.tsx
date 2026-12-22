"use client";

import { useState } from "react";
import { useGameStore } from "@/lib/store";
import { SLOT_LABELS } from "./Hud";

/** A quick fade through the night each time the clock moves. */
export default function DayCard() {
  const run = useGameStore((state) => state.run);
  const inPrologue = useGameStore((state) => state.panel === "prologue");
  const moment = run && `${run.seed}-${run.day}-${run.slot}`;
  // A new run opens in the dark. After that, the card fades in over the village.
  const [first] = useState(moment);
  if (!run || !moment || inPrologue) return null;
  return (
    <div
      key={moment}
      role="status"
      className={`${moment === first ? "day-card" : "day-card-over"} pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-night font-pixel text-cream`}
    >
      <p className="text-5xl">{run.christmas ? "Christmas" : <>Day <span className="font-digits font-bold">{run.day}</span></>}</p>
      <p className="mt-2 text-2xl text-lantern">{SLOT_LABELS[run.slot]}</p>
    </div>
  );
}
