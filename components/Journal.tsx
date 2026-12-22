"use client";

import { useGameStore, type Mark } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { SLOT_LABELS } from "./Hud";

const MARKS: { mark: Mark; label: string; on: string }[] = [
  { mark: "real", label: "Real", on: "bg-pine text-cream" },
  { mark: "herring", label: "Herring", on: "bg-cranberry text-cream" },
];

export default function Journal() {
  const run = useGameStore((state) => state.run);
  const markHint = useGameStore((state) => state.markHint);
  const closePanel = useGameStore((state) => state.closePanel);
  if (!run) return null;

  return (
    <Dialog label="Journal" onClose={closePanel} className="max-w-xl">
      <div className="flex items-center justify-between">
        <h2 className="font-pixel text-2xl text-cocoa">Journal</h2>
        <Button tone="plain" onClick={closePanel}>Close</Button>
      </div>
      {run.hints.length === 0 ? (
        <p className="py-8 text-center">Nothing yet. Go and have a chat about something small.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-cocoa">Real passion, or a red herring? Your marks are just for you.</p>
          <ul className="mt-3 space-y-2">
            {run.hints.map((hint) => (
              <li key={hint.id} className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-cocoa/40 bg-white/60 p-3">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="leading-snug">{hint.text}</p>
                  <p className="text-sm text-cocoa-light">
                    Day {hint.day}, {SLOT_LABELS[hint.slot].toLowerCase()} · from {hint.source}
                  </p>
                </div>
                <div className="flex gap-1">
                  {MARKS.map(({ mark, label, on }) => (
                    <button
                      key={mark}
                      type="button"
                      aria-pressed={hint.mark === mark}
                      onClick={() => markHint(hint.id, mark)}
                      className={`rounded-lg border-2 border-cocoa px-2.5 py-1 font-pixel text-sm ${hint.mark === mark ? on : "bg-cream text-cocoa"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Dialog>
  );
}
