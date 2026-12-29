"use client";

import { useState } from "react";
import { EGG_IDS, EGG_TOTAL, EGGS, eggsFound } from "@/lib/eggs";
import { SECRETS } from "@/lib/recipe";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import Midnight from "./Midnight";
import { PixelIcon } from "./PixelArt";

/** Every egg found so far. The others stay a mystery. */
export default function EggList({ onClose }: { onClose: () => void }) {
  const save = useGameStore((state) => state.save);
  const [replaying, setReplaying] = useState(false);
  const found = eggsFound(save);
  if (replaying) return <Midnight onClose={() => setReplaying(false)} />;
  return (
    <Dialog label="Easter eggs" onClose={onClose} className="max-w-lg">
      <h2 className="font-pixel text-2xl text-cocoa">
        Easter eggs <span className="font-digits font-bold">{found.length}/{EGG_TOTAL}</span>
      </h2>
      <p className="text-sm">The village keeps a few secrets. Each one helps.</p>
      <ul className="mt-3 space-y-1.5">
        {EGG_IDS.map((id) =>
          found.includes(id) ? (
            <li key={id} className="flex items-center gap-3 rounded-lg bg-white/60 px-3 py-1.5">
              <PixelIcon name="egg" />
              <div>
                <p className="font-pixel text-cocoa">{EGGS[id].name}</p>
                <p className="text-sm leading-snug">{EGGS[id].effect}</p>
              </div>
            </li>
          ) : (
            <li key={id} className="rounded-lg bg-white/30 px-3 py-2 font-pixel text-cocoa-light">???</li>
          ),
        )}
      </ul>
      <h3 className="mt-4 font-pixel text-lg text-cocoa">Older secrets</h3>
      <ul className="mt-1.5 space-y-1.5">
        {SECRETS.map(({ id, name, effect, icon, found: isFound }) => isFound(save) ? (
          <li key={id} className="flex items-center gap-3 rounded-lg bg-white/60 px-3 py-1.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-cocoa bg-dusk"><PixelIcon name={icon} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-pixel text-cocoa">{name}</p>
              <p className="text-sm leading-snug">{effect}</p>
            </div>
            {id === "midnight" && <Button tone="plain" onClick={() => setReplaying(true)}>Look back</Button>}
          </li>
        ) : (
          <li key={id} className="rounded-lg bg-white/30 px-3 py-2 font-pixel text-cocoa-light">???</li>
        ))}
      </ul>
      <Button className="mt-4 w-full" onClick={onClose}>Close</Button>
    </Dialog>
  );
}
