"use client";

import { TARGET_ID, useGameStore } from "@/lib/store";
import { PICKS_SPOT } from "@/lib/staffPicks";
import { costsMoment, looksLeft } from "@/lib/visits";
import JotButton from "./JotButton";
import NoticeButton from "./NoticeButton";

/** Says what is within reach, and shows a place's line once the player interacts. */
export default function InteractPrompt() {
  const run = useGameStore((state) => state.run);
  const nearby = useGameStore((state) => state.nearby);
  const message = useGameStore((state) => state.message);
  const jotting = useGameStore((state) => state.jotting);
  const noticing = useGameStore((state) => state.noticing);
  const watched = useGameStore((state) => state.watched);

  let aside: string | null = null;
  if (nearby && run) {
    const left = looksLeft(run);
    const closeUp = nearby.perch ?? (nearby.id === PICKS_SPOT ? PICKS_SPOT : null);
    if (closeUp) {
      if (left !== null && !watched) aside = run.visit?.looked.includes(closeUp) ? "seen" : left === 1 ? "1 look left" : `${left || "no"} looks left`;
    } else if (nearby.id === TARGET_ID || (!run.visit && costsMoment(nearby.id, run))) aside = "uses 1 moment";
  }

  return (
    <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4 sm:p-6 max-sm:touch:bottom-40">
      {nearby && (
        <div key={`${nearby.id}-${message}`} className="panel-cream pop-in max-w-md px-5 py-3 text-center">
          <p className="font-pixel text-lg leading-tight text-cocoa">{nearby.name}</p>
          {message ? (
            <>
              <p className="mt-1 text-night">{message}</p>
              {noticing && <div className="mt-2"><NoticeButton thing={noticing} /></div>}
              {jotting && <div className="mt-2"><JotButton jotting={jotting} /></div>}
            </>
          ) : (
            <p className="mt-1 flex items-center justify-center gap-2 text-night">
              <kbd className="rounded-md border-2 border-cocoa bg-lantern px-2 font-pixel text-sm touch:hidden">E</kbd>
              {nearby.action}
              {nearby.perch && watched && <span className="font-pixel text-sm text-cranberry">She’s watching</span>}
              {aside && <span className="font-pixel text-sm text-cocoa-light">{aside}</span>}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
