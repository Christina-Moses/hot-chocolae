"use client";

import { useState } from "react";
import { getLevel } from "@/lib/levels";
import { useGameStore } from "@/lib/store";
import ContinueButton from "./ContinueButton";
import Dialog from "./Dialog";
import { PixelIcon, Portrait } from "./PixelArt";

/** Sets the scene before the first day, one panel at a time. */
export default function Prologue() {
  const run = useGameStore((state) => state.run);
  const closePanel = useGameStore((state) => state.closePanel);
  const [page, setPage] = useState(0);
  if (!run) return null;
  const level = getLevel(run.levelId);
  const panel = level.prologue[page];
  const isLast = page === level.prologue.length - 1;

  return (
    <Dialog label={`${level.name}: the story so far`} onClose={closePanel} position="stage" className="max-w-xl">
      <div className="flex items-center justify-between">
        <div role="img" aria-label={`Page ${page + 1} of ${level.prologue.length}`} className="flex gap-1.5">
          {level.prologue.map((_, i) => (
            <span key={i} className={`size-3 rounded-sm border-2 border-cocoa ${i <= page ? "bg-lantern" : ""}`} />
          ))}
        </div>
        <button type="button" onClick={closePanel} className="cursor-pointer px-2 py-1 font-pixel text-sm text-cocoa underline">
          Skip
        </button>
      </div>
      <div key={page} aria-live="polite" className="pop-in flex min-h-72 flex-col items-center justify-center gap-5 py-4 text-center">
        {panel.icon === "portrait" ? (
          <div className="flex justify-center"><Portrait character={level.sprite} scale={8} /></div>
        ) : (
          <span className="flex size-28 items-center justify-center rounded-xl border-4 border-cocoa bg-dusk">
            <PixelIcon name={panel.icon} scale={8} />
          </span>
        )}
        <p className="max-w-md text-lg leading-snug text-balance">{panel.text}</p>
        {panel.tip && (
          <p className="rounded-xl border-2 border-cocoa bg-lantern/50 px-4 py-2 font-pixel text-lg text-cocoa">Tip: {panel.tip}</p>
        )}
      </div>
      <ContinueButton key={`next-${page}`} onClick={isLast ? closePanel : () => setPage(page + 1)}>
        {isLast ? "Into the snow" : "Continue"}
      </ContinueButton>
    </Dialog>
  );
}
