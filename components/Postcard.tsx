"use client";

import { useState } from "react";
import type { IconName } from "@/game/art/icons";
import { VILLAGERS } from "@/game/map";
import { isFriend } from "@/lib/friends";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { PixelIcon, Portrait } from "./PixelArt";

const CARDS: { icon: IconName; words: string }[] = [
  { icon: "snowflake", words: "No reason. Just hello." },
  { icon: "mug", words: "Saw this and thought of you." },
  { icon: "bell", words: "The Hollow’s better with you in it." },
];

/** Who it is for, and which card. It is with them by morning. */
export default function Postcard() {
  const run = useGameStore((state) => state.run);
  const closePanel = useGameStore((state) => state.closePanel);
  const sendPostcard = useGameStore((state) => state.sendPostcard);
  const [to, setTo] = useState<string | null>(null);
  const [card, setCard] = useState(0);
  if (!run) return null;
  return (
    <Dialog label="Send a postcard" onClose={closePanel} className="max-w-md">
      <h2 className="font-pixel text-2xl text-cocoa">Send a postcard</h2>
      <p className="text-sm">One a day. It’s with them by morning.</p>
      <div role="radiogroup" aria-label="Which card" className="mt-3 grid grid-cols-3 gap-2">
        {CARDS.map(({ icon, words }, i) => (
          <button
            key={icon}
            type="button"
            role="radio"
            aria-checked={card === i}
            onClick={() => setCard(i)}
            className={`flex flex-col items-center rounded-xl border-2 p-2 ${card === i ? "border-cranberry bg-lantern/40" : "border-cocoa/25 bg-[#fffaf0] hover:border-cocoa"}`}
          >
            <span className="flex h-14 w-full items-center justify-center rounded-md bg-dusk"><PixelIcon name={icon} /></span>
            <span className="mt-1.5 text-xs leading-snug">{words}</span>
          </button>
        ))}
      </div>
      <h3 className="mt-3 font-pixel text-cocoa">Who’s it for?</h3>
      <div role="radiogroup" aria-label="Who it is for" className="mt-1 grid grid-cols-3 gap-2">
        {VILLAGERS.map(({ id, name, texture }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={to === id}
            onClick={() => setTo(id)}
            className={`flex flex-col items-center rounded-xl border-2 p-2 ${to === id ? "border-cranberry bg-lantern/40" : "border-cocoa/25 bg-[#fffaf0] hover:border-cocoa"}`}
          >
            <div><Portrait character={texture} scale={2} /></div>
            <span className="mt-1 font-pixel text-sm leading-tight text-cocoa">{name}</span>
            {isFriend(run, id) && <span className="text-xs text-cranberry">Friend</span>}
          </button>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <Button className="flex-1" disabled={to === null} onClick={() => to && sendPostcard(to)}>Stamp it</Button>
        <Button tone="plain" onClick={closePanel}>Not today</Button>
      </div>
    </Dialog>
  );
}
