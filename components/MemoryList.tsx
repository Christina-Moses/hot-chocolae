"use client";

import { useState } from "react";
import { MEMORIES } from "@/lib/content/memories";
import { memoriesFound, MEMORY_IDS, MEMORY_TOTAL, type MemoryId } from "@/lib/memories";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import MemoryScene from "./MemoryScene";
import { PixelIcon } from "./PixelArt";

/** Every memory found so far, to look back on. */
export default function MemoryList({ onClose }: { onClose: () => void }) {
  const save = useGameStore((state) => state.save);
  const [showing, setShowing] = useState<MemoryId | null>(null);
  const found = memoriesFound(save);
  if (showing) return <MemoryScene id={showing} ending={null} onClose={() => setShowing(null)} />;
  return (
    <Dialog label="Memories" onClose={onClose} className="max-w-lg">
      <h2 className="font-pixel text-2xl text-cocoa">
        Memories <span className="font-digits font-bold">{found.length}/{MEMORY_TOTAL}</span>
      </h2>
      <p className="text-sm">You and Mistelle go back a long way. The Hollow has kept a few pieces of it.</p>
      <ul className="mt-3 space-y-1.5">
        {MEMORY_IDS.map((id) =>
          found.includes(id) ? (
            <li key={id} className="flex items-center gap-3 rounded-lg bg-white/60 px-3 py-1.5">
              <PixelIcon name="photo" />
              <div className="min-w-0 flex-1">
                <p className="font-pixel text-cocoa">{MEMORIES[id].title}</p>
                <p className="text-sm leading-snug">{MEMORIES[id].name}</p>
              </div>
              <Button tone="plain" aria-label={`Look back: ${MEMORIES[id].title}`} onClick={() => setShowing(id)}>Look back</Button>
            </li>
          ) : (
            <li key={id} className="rounded-lg bg-white/30 px-3 py-2 font-pixel text-cocoa-light">???</li>
          ),
        )}
      </ul>
      <Button className="mt-4 w-full" onClick={onClose}>Close</Button>
    </Dialog>
  );
}
