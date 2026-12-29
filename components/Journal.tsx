"use client";

import { ITEMS } from "@/lib/items";
import type { Mark } from "@/lib/run";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { PixelIcon } from "./PixelArt";
import { SLOT_LABELS } from "./Hud";

const MARKS: { mark: Mark; label: string; on: string }[] = [
  { mark: "real", label: "Real", on: "bg-pine text-cream" },
  { mark: "herring", label: "Herring", on: "bg-cranberry text-cream" },
];

export default function Journal() {
  const run = useGameStore((state) => state.run);
  const markNote = useGameStore((state) => state.markNote);
  const jot = useGameStore((state) => state.jot);
  const closePanel = useGameStore((state) => state.closePanel);
  if (!run) return null;

  return (
    <Dialog label="Journal" onClose={closePanel} className="max-w-xl">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-3 font-pixel text-2xl text-cocoa"><PixelIcon name="journal" /> Journal</h2>
        <Button tone="plain" onClick={closePanel}>Close</Button>
      </div>
      {run.items.length > 0 && (
        <section aria-label="In your pocket" className="mt-2 flex flex-wrap items-center gap-2">
          <h3 className="font-pixel text-sm text-cocoa-light">In your pocket</h3>
          {run.items.map((id) => (
            <span key={id} className="flex items-center gap-2 rounded-full border border-cocoa/30 bg-[#fffaf0] py-0.5 pr-3 pl-2 text-sm">
              <PixelIcon name={ITEMS[id].icon} scale={2} /> {ITEMS[id].name}
            </span>
          ))}
        </section>
      )}
      {run.notes.length === 0 ? (
        <p className="py-8 text-center">Nothing yet. When somebody says something worth remembering, tap the pencil to jot it down.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-cocoa">Real passion, or a red herring? Your marks are just for you.</p>
          <ul className="mt-3 space-y-2">
            {run.notes.map((note) => (
              <li key={`${note.source}: ${note.text}`} className="flex flex-wrap items-center gap-2 rounded-2xl border border-cocoa/30 bg-[#fffaf0] p-3">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="leading-snug">{note.text}</p>
                  <p className="text-sm text-cocoa-light">
                    Day {note.day}, {SLOT_LABELS[note.slot].toLowerCase()} · from {note.source}
                  </p>
                </div>
                <div className="flex gap-1">
                  {MARKS.map(({ mark, label, on }) => (
                    <button
                      key={mark}
                      type="button"
                      aria-pressed={note.mark === mark}
                      onClick={() => markNote(note, mark)}
                      className={`rounded-full border border-cocoa px-2.5 py-1 font-pixel text-sm ${note.mark === mark ? on : "bg-cream text-cocoa"}`}
                    >
                      {label}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label="Rub out this note"
                    onClick={() => jot(note)}
                    className="rounded-full border border-cocoa bg-cream px-2 py-1 font-pixel text-sm text-cocoa"
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Dialog>
  );
}
