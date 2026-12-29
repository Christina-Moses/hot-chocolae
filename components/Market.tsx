"use client";

import { useState } from "react";
import { NOTE_MAX } from "@/lib/aiContract";
import { getLevel, gold } from "@/lib/levels";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { PixelIcon } from "./PixelArt";

export default function Market() {
  const run = useGameStore((state) => state.run);
  const closePanel = useGameStore((state) => state.closePanel);
  const buyGift = useGameStore((state) => state.buyGift);
  const giveGift = useGameStore((state) => state.giveGift);
  const [chosenId, setChosenId] = useState<string | null>(run?.gift?.id ?? null);
  const [wrapping, setWrapping] = useState(false);
  const [note, setNote] = useState(run?.gift?.note ?? "");
  if (!run) return null;
  const level = getLevel(run.levelId);
  const chosen = level.gifts.find((gift) => gift.id === chosenId);

  if (wrapping && chosen) {
    return (
      <Dialog label="Write the tag" onClose={closePanel} className="max-w-md">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            buyGift(chosen.id, note);
          }}
        >
          <div className="flex items-center gap-4">
            <PixelIcon name={chosen.icon} scale={6} />
            <div>
              <h2 className="font-pixel text-2xl text-cocoa">{chosen.name}</h2>
              <p>for {level.name}, {gold(chosen.price)}</p>
            </div>
          </div>
          <label className="mt-4 block font-pixel text-cocoa" htmlFor="tag">A note on the tag (optional)</label>
          <textarea
            id="tag"
            autoFocus
            rows={3}
            maxLength={NOTE_MAX}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Mention something you noticed…"
            className="mt-1 w-full resize-none rounded-xl border-4 border-cocoa bg-white px-3 py-2 outline-none focus:border-cocoa-light"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="submit" className="flex-1 basis-full">Take it home to wrap</Button>
            <Button
              tone="plain"
              className="flex-1"
              onClick={() => {
                buyGift(chosen.id, note);
                void giveGift(null);
              }}
            >
              Give it just as it is
            </Button>
            <Button tone="plain" onClick={() => setWrapping(false)}>Back</Button>
          </div>
        </form>
      </Dialog>
    );
  }

  return (
    <Dialog label="Christmas market" onClose={closePanel} className="max-w-4xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-3 font-pixel text-2xl text-cocoa"><PixelIcon name="present" scale={2} /> Christmas market</h2>
          <p className="text-sm">
            {run.christmas
              ? run.gift ? "Changed your mind? The stalls will happily swap it." : `Choose one gift for ${level.name}. You have ${gold(level.budget)}.`
              : `Just browsing until Christmas morning. You’ll have ${gold(level.budget)}.`}
          </p>
        </div>
        <Button tone="plain" onClick={closePanel}>Close</Button>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {level.gifts.map((gift) => {
          const tooMuch = gift.price > level.budget;
          return (
            <li key={gift.id}>
              <button
                type="button"
                disabled={!run.christmas || tooMuch}
                aria-pressed={run.christmas ? gift.id === chosenId : undefined}
                onClick={() => setChosenId(gift.id)}
                className={`flex h-full w-full flex-col items-center rounded-2xl border-2 p-2.5 text-center ${
                  gift.id === chosenId ? "border-cranberry bg-lantern/40" : "border-cocoa/25 bg-[#fffaf0] enabled:hover:border-cocoa"
                } ${tooMuch ? "opacity-60" : ""}`}
              >
                <PixelIcon name={gift.icon} scale={4} />
                <span className="mt-2 font-pixel leading-tight text-cocoa">{gift.name}</span>
                <span className="mt-1 text-xs leading-snug">{gift.detail}</span>
                <span className={`mt-auto pt-1 font-bold ${tooMuch ? "text-cranberry" : ""}`}>
                  {gold(gift.price)}{tooMuch && " · over budget"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {run.christmas && (
        <div className="sticky -bottom-5 -mx-5 -mb-5 mt-3 border-t-2 border-dashed border-cocoa/30 bg-cream p-3 sm:-bottom-6 sm:-mx-6 sm:-mb-6">
          <Button className="w-full" disabled={!chosen} onClick={() => setWrapping(true)}>
            {chosen ? `Choose the ${chosen.name}` : "Pick a gift"}
          </Button>
        </div>
      )}
    </Dialog>
  );
}
