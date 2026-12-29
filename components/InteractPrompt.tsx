"use client";

import { useGameStore } from "@/lib/store";
import JotButton from "./JotButton";
import NoticeButton from "./NoticeButton";

/** Says what is within reach, and shows a place's line once the player interacts. */
export default function InteractPrompt() {
  const nearby = useGameStore((state) => state.nearby);
  const message = useGameStore((state) => state.message);
  const jotting = useGameStore((state) => state.jotting);
  const noticing = useGameStore((state) => state.noticing);
  const watched = useGameStore((state) => state.watched);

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
            </p>
          )}
        </div>
      )}
    </div>
  );
}
