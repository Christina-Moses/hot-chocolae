"use client";

import { getLevel, rupees } from "@/lib/levels";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { Portrait } from "./PixelArt";

export default function Intro() {
  const run = useGameStore((state) => state.run);
  const closePanel = useGameStore((state) => state.closePanel);
  if (!run) return null;
  const level = getLevel(run.levelId);
  return (
    <Dialog label="Before you go" onClose={closePanel} className="max-w-lg">
      <div className="flex items-center gap-4">
        <Portrait character={level.sprite} />
        <div>
          <h2 className="font-pixel text-2xl text-cocoa"><span className="font-digits font-bold">{level.days}</span> days until Christmas</h2>
          <p>and nothing for {level.name}, {level.relation}.</p>
        </div>
      </div>
      <ul className="mt-4 list-disc space-y-1.5 pl-5">
        <li>Find {level.name} in the village and chat about everyday things. What {level.name} loves will slip out.</li>
        {level.tip && <li>{level.tip}</li>}
        <li>Don’t ask outright. Every pointed question fills the Spill mug.</li>
        <li>Not every hint is a good idea. Sort them in your journal.</li>
        <li>On Christmas morning, choose one gift from the market. You have {rupees(level.budget)}.</li>
      </ul>
      <Button className="mt-5 w-full" onClick={closePanel}>Into the snow</Button>
    </Dialog>
  );
}
