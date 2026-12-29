"use client";

import { getLevel } from "@/lib/levels";
import type { SavedGame } from "@/lib/saves";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { SLOT_LABELS } from "./Hud";
import { Portrait } from "./PixelArt";

const when = (time: number) =>
  new Date(time).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Whose gift it is, how far along, and when it was last played. */
export function GameSummary({ game, scale = 3 }: { game: SavedGame | null; scale?: number }) {
  if (!game) return <span className="flex-1 py-2 text-cocoa-light">An empty slot</span>;
  const { run, savedAt } = game;
  const level = getLevel(run.levelId);
  return (
    <>
      <Portrait character={level.sprite} scale={scale} />
      <span className="min-w-0 flex-1">
        <span className="block font-pixel text-lg leading-tight text-cocoa">{level.name}</span>
        <span className="block font-sans text-sm leading-snug">
          {run.christmas ? "Christmas" : `Day ${run.day} of ${level.days}`}, {SLOT_LABELS[run.slot].toLowerCase()}
        </span>
        <span className="block font-sans text-xs text-cocoa">Saved {when(savedAt)}</span>
      </span>
    </>
  );
}

/** All three slots, to choose one from. */
export default function SavedGames({ title, hint, onPick, onClose }: {
  title: string;
  hint: string;
  onPick: (saveSlot: number) => void;
  onClose: () => void;
}) {
  const games = useGameStore((state) => state.games);
  return (
    <Dialog label={title} onClose={onClose} className="max-w-md">
      <h2 className="font-pixel text-2xl text-cocoa">{title}</h2>
      <p>{hint}</p>
      <ul className="mt-3 space-y-2">
        {games.map((game, i) => (
          <li key={i}>
            <button type="button" disabled={!game} onClick={() => onPick(i)} className="btn flex w-full items-center gap-3 border-cocoa bg-[#fffaf0] text-left text-night">
              <GameSummary game={game} />
            </button>
          </li>
        ))}
      </ul>
      <Button tone="plain" className="mt-4 w-full" onClick={onClose}>Never mind</Button>
    </Dialog>
  );
}
