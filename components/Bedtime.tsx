"use client";

import { TIME_SLOTS } from "@/lib/content/types";
import { getLevel } from "@/lib/levels";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { SLOT_LABELS } from "./Hud";

/** Asks before sleeping, since it uses up the day. */
export default function Bedtime() {
  const run = useGameStore((state) => state.run);
  const sleep = useGameStore((state) => state.sleep);
  const closePanel = useGameStore((state) => state.closePanel);
  if (!run) return null;
  const isEvening = run.slot === "evening";
  const next = TIME_SLOTS[TIME_SLOTS.indexOf(run.slot) + 1];
  const later = next === "midday" ? next : `the ${next}`;
  const isLastDay = run.day === getLevel(run.levelId).days;
  return (
    <Dialog label="Your bed" onClose={closePanel} className="max-w-sm">
      <h2 className="font-pixel text-2xl text-cocoa">Under the quilt?</h2>
      <p className="mt-1">
        {isEvening
          ? "The day is nearly done anyway."
          : `It’s only ${SLOT_LABELS[run.slot].toLowerCase()}. Time will pass, and you may miss somebody.`}
        {isLastDay && !isEvening && " Everyone is meeting at the big tree this evening, so you’ll be woken for that."}
      </p>
      <div className="mt-4 flex flex-col gap-2">
        {!isEvening && <Button onClick={() => sleep(false)}>Nap until {later}</Button>}
        {(isEvening || !isLastDay) && (
          <Button tone={isEvening ? "warm" : "dusk"} onClick={() => sleep(true)}>Sleep until morning</Button>
        )}
        <Button tone="plain" onClick={closePanel}>Not yet</Button>
      </div>
    </Dialog>
  );
}
