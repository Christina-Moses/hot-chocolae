"use client";

import { THING_ART } from "@/game/art/things";
import type { Sort, Sticker } from "@/lib/run";
import { useGameStore } from "@/lib/store";
import { SLOT_LABELS } from "./Hud";
import { PixelArt } from "./PixelArt";

const PILES: { sort: Sort; label: string; on: string }[] = [
  { sort: "loves", label: "She’d love", on: "bg-pine text-cream" },
  { sort: "has", label: "She already has", on: "bg-cranberry text-cream" },
  { sort: "unsure", label: "Not sure", on: "bg-lantern text-night" },
];

function StickerCard({ sticker }: { sticker: Sticker }) {
  const sortSticker = useGameStore((state) => state.sortSticker);
  const peel = useGameStore((state) => state.notice);
  return (
    <li className="relative flex flex-col rounded-2xl border border-cocoa/30 bg-[#fffaf0] p-3">
      <span aria-hidden className="absolute -top-1.5 left-1/2 h-3 w-12 -translate-x-1/2 -rotate-3 bg-lantern/70" />
      <div className="flex gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center self-start rounded-xl bg-snow-shadow/60">
          <PixelArt rows={THING_ART[sticker.id]?.cells ?? ["."]} scale={4} />
        </span>
        <div className="min-w-0">
          <p className="font-pixel leading-tight text-cocoa">{sticker.name}</p>
          <p className="text-sm leading-snug">{sticker.text}</p>
          <p className="text-xs text-cocoa-light">Day {sticker.day}, {SLOT_LABELS[sticker.slot].toLowerCase()} · {sticker.source}</p>
        </div>
        <button
          type="button"
          aria-label={`Peel off: ${sticker.name}`}
          onClick={() => peel(sticker)}
          className="ml-auto size-6 shrink-0 cursor-pointer rounded-full font-pixel text-xs text-cocoa hover:bg-lantern/50 touch:size-8"
        >
          ✕
        </button>
      </div>
      <div role="group" aria-label={`Sort: ${sticker.name}`} className="mt-auto flex flex-wrap gap-1 pt-2">
        {PILES.map(({ sort, label, on }) => (
          <button
            key={sort}
            type="button"
            aria-pressed={sticker.sort === sort}
            onClick={() => sortSticker(sticker.id, sort)}
            className={`rounded-full border border-cocoa px-2 py-0.5 font-pixel text-xs ${sticker.sort === sort ? on : "bg-cream text-cocoa"}`}
          >
            {label}
          </button>
        ))}
      </div>
    </li>
  );
}

/** Everything the player has noticed, sorted into piles. */
export default function Scrapbook({ stickers }: { stickers: Sticker[] }) {
  if (!stickers.length) {
    return <p className="py-8 text-center">Nothing pinned yet. When something catches your eye, look closer and choose Notice.</p>;
  }
  const piles = [{ sort: undefined, label: "Not sorted yet" }, ...PILES];
  return (
    <>
      <p className="mt-1 text-sm text-cocoa">Would she love it, or does she have it already (or can’t stand it)? Some things mean nothing at all.</p>
      {piles.map(({ sort, label }) => {
        const pile = stickers.filter((sticker) => sticker.sort === sort);
        return pile.length > 0 && (
          <section key={label} aria-label={label}>
            <h3 className="mt-3 font-pixel text-cocoa">{label}</h3>
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {pile.map((sticker) => <StickerCard key={sticker.id} sticker={sticker} />)}
            </ul>
          </section>
        );
      })}
    </>
  );
}
