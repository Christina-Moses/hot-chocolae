"use client";

import { getLevel } from "@/lib/levels";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import SpillMug from "./SpillMug";

export default function Spilled() {
  const run = useGameStore((state) => state.run);
  const startRun = useGameStore((state) => state.startRun);
  const goToTitle = useGameStore((state) => state.goToTitle);
  if (!run) return null;
  const level = getLevel(run.levelId);
  return (
    <section aria-label="The secret is out" className="screen">
      <div className="flex max-w-md flex-col items-center text-center">
        <SpillMug spill={100} scale={10} />
        <h2 className="mt-6 font-pixel text-4xl text-lantern">You spilled the tea. They know.</h2>
        <p className="mt-3 text-lg">
          {level.name} is already practising a surprised face. It’s very sweet, and not at all convincing.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button autoFocus onClick={() => startRun(run.levelId)}>Try again</Button>
          <Button tone="plain" onClick={goToTitle}>Title screen</Button>
        </div>
      </div>
    </section>
  );
}
