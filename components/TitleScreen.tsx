"use client";

import { useState } from "react";
import { COPYRIGHT } from "@/lib/copyright";
import { EGG_TOTAL, eggsFound } from "@/lib/eggs";
import { isUnlocked, LEVELS, gold, VILLAGE } from "@/lib/levels";
import { memoriesFound, MEMORY_TOTAL } from "@/lib/memories";
import { useGameStore } from "@/lib/store";
import { latestGame } from "@/lib/saves";
import { useSecretCodes } from "@/lib/useSecretCodes";
import Button from "./Button";
import EggList from "./EggList";
import FrostedDoor from "./FrostedDoor";
import Hearts from "./Hearts";
import HowToPlay from "./HowToPlay";
import Logo from "./Logo";
import MemoryList from "./MemoryList";
import { PixelIcon, Portrait } from "./PixelArt";
import SavedGames, { GameSummary } from "./SavedGames";
import SettingsButton from "./SettingsButton";

export default function TitleScreen() {
  const save = useGameStore((state) => state.save);
  const startRun = useGameStore((state) => state.startRun);
  const openReading = useGameStore((state) => state.openReading);
  const openStory = useGameStore((state) => state.openStory);
  const [helpOpen, setHelpOpen] = useState(false);
  const [memoriesOpen, setMemoriesOpen] = useState(false);
  const [eggsOpen, setEggsOpen] = useState(false);
  const games = useGameStore((state) => state.games);
  const continueRun = useGameStore((state) => state.continueRun);
  const [choosing, setChoosing] = useState(false);
  /** The level waiting for a save slot, when all of them are taken. */
  const [replacingFor, setReplacingFor] = useState<string | null>(null);
  const latest = latestGame(games);
  const saved = games.filter(Boolean).length;

  const begin = (levelId: string) => {
    const free = games.indexOf(null);
    if (free < 0) setReplacingFor(levelId);
    else startRun(levelId, free);
  };
  useSecretCodes();

  return (
    <section aria-label="Title screen" className="screen bg-night/70! pb-20!">
      <div className="flex w-full max-w-xl flex-col items-center gap-6">
        <Logo />
        <p className="-mt-2 text-center text-snow-shadow">A few days before Christmas, in {VILLAGE}</p>
        {latest !== null && (
          <section aria-label="Continue" className="w-full">
            <div className="mb-2 flex items-center justify-between font-pixel">
              <h2 className="text-xl text-lantern">Continue</h2>
              {saved > 1 && (
                <button type="button" className="cursor-pointer text-snow-shadow underline" onClick={() => setChoosing(true)}>
                  All saved games ({saved})
                </button>
              )}
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => continueRun(latest)}
              className="btn flex w-full items-center gap-4 border-cocoa bg-lantern p-3 text-left text-night"
            >
              <GameSummary game={games[latest]} />
              <span aria-hidden className="text-xl text-cocoa">▸</span>
            </button>
            <h2 className="mt-5 font-pixel text-xl text-lantern">New game</h2>
          </section>
        )}
        <ul className={`w-full space-y-3 ${latest === null ? "" : "-mt-4"}`}>
          {Object.values(LEVELS).map((level, i) => (
            <li key={level.id}>
              {isUnlocked(level, save) ? (
                <button
                  type="button"
                  autoFocus={i === 0 && latest === null}
                  onClick={() => begin(level.id)}
                  className="btn flex w-full items-center gap-4 border-cocoa bg-cream p-3 text-left text-night"
                >
                  <Portrait character={level.sprite} scale={4} />
                  <span className="flex-1">
                    <span className="block font-pixel text-2xl text-cocoa">{level.name}</span>
                    <span className="block font-sans text-sm">
                      {level.relation} · {level.days} days · {gold(level.budget)}
                    </span>
                  </span>
                  {save.best[level.id] ? (
                    <span className="text-center font-sans text-xs">Best<Hearts count={save.best[level.id]} scale={2} /></span>
                  ) : (
                    <span className="text-xl text-cranberry">Play</span>
                  )}
                </button>
              ) : (
                <FrostedDoor />
              )}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
          <Button tone="dusk" className="flex items-center gap-2" onClick={() => setHelpOpen(true)}>
            <PixelIcon name="book" scale={2} />
            How to play</Button>
          <Button tone="dusk" className="flex items-center gap-2" onClick={openStory}>
            <PixelIcon name="heart" scale={2} />
            The Reason for Christmas: He really loves me...</Button>
          {save.storySeen && (
            <Button tone="dusk" className="flex items-center gap-2" onClick={openReading}>
              <PixelIcon name="openBook" scale={2} />
              Read it as Written: Luke 2
            </Button>
          )}
          <Button tone="dusk" className="flex items-center gap-2" onClick={() => setEggsOpen(true)}>
            <PixelIcon name="egg" scale={2} />
            Eggs: <span className="font-digits font-bold">{eggsFound(save).length}/{EGG_TOTAL}</span>
          </Button>
          <Button tone="dusk" className="flex items-center gap-2" onClick={() => setMemoriesOpen(true)}>
            <PixelIcon name="photo" scale={2} />
            Memories: <span className="font-digits font-bold">{memoriesFound(save).length}/{MEMORY_TOTAL}</span>
          </Button>
        </div>
        <p className="text-center text-xs text-snow-shadow/80">{COPYRIGHT}</p>
      </div>

      <div className="fixed right-4 bottom-0"><SettingsButton /></div>
      {/* Fixed, so they open in view however far down the page has been scrolled. */}
      <div className="fixed inset-0 z-30 empty:hidden">
        {choosing && (
          <SavedGames title="Saved games" hint="Pick up where you left off." onPick={continueRun} onClose={() => setChoosing(false)} />
        )}
        {replacingFor && (
          <SavedGames
            title="All three saves are full"
            hint="Choose one to make room for a new game. It can’t be brought back."
            onPick={(slot) => startRun(replacingFor, slot)}
            onClose={() => setReplacingFor(null)}
          />
        )}
        {memoriesOpen && <MemoryList onClose={() => setMemoriesOpen(false)} />}
        {eggsOpen && <EggList onClose={() => setEggsOpen(false)} />}
        {helpOpen && <HowToPlay onClose={() => setHelpOpen(false)} />}
      </div>
    </section>
  );
}
