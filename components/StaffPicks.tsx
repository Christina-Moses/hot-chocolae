"use client";

import { staffPicks } from "@/lib/staffPicks";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import JotButton from "./JotButton";
import { PixelIcon } from "./PixelArt";

/** Three cards on a cork board. The pencil is the same on each, whatever it is worth. */
export default function StaffPicks() {
  const run = useGameStore((state) => state.run);
  const closePanel = useGameStore((state) => state.closePanel);
  if (!run) return null;
  return (
    <Dialog label="Staff picks" onClose={closePanel} className="max-w-md">
      <h2 className="flex items-center gap-3 font-pixel text-2xl text-cocoa"><PixelIcon name="book" scale={2} /> Staff picks</h2>
      <p className="text-sm">Anybody who borrows a book is staff for the day.</p>
      <ul className="mt-3 space-y-2.5">
        {staffPicks(run).map((card) => (
          <li key={card.text} className="flex gap-3 rounded-2xl border border-cocoa/30 bg-[#fffaf0] p-3">
            <PixelIcon name="pin" scale={2} />
            <div>
              <p className="leading-snug">{card.text}</p>
              <div className="mt-1.5"><JotButton jotting={card} hasKey={false} /></div>
            </div>
          </li>
        ))}
      </ul>
      <Button className="mt-4 w-full" onClick={closePanel}>Step back</Button>
    </Dialog>
  );
}
