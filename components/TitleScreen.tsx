"use client";

import { useState } from "react";
import { EGG_TOTAL, eggsFound } from "@/lib/eggs";
import { isUnlocked, LEVELS, gold, VILLAGE } from "@/lib/levels";
import { useGameStore } from "@/lib/store";
import { useSecretCodes } from "@/lib/useSecretCodes";
import Button from "./Button";
import EggList from "./EggList";
import Hearts from "./Hearts";
import HowToPlay from "./HowToPlay";
import Logo from "./Logo";
import MuteButton from "./MuteButton";
import { PixelIcon, Portrait } from "./PixelArt";

export default function TitleScreen() {
  const save = useGameStore((state) => state.save);
  const startRun = useGameStore((state) => state.startRun);
  const openReading = useGameStore((state) => state.openReading);
  const openStory = useGameStore((state) => state.openStory);
  const [helpOpen, setHelpOpen] = useState(false);
  const [eggsOpen, setEggsOpen] = useState(false);
  useSecretCodes();

  return (
    <section aria-label="Title screen" className="screen bg-night/70!">
      <div className="flex w-full max-w-xl flex-col items-center gap-6">
        <Logo />
        <p className="-mt-2 text-center text-snow-shadow">A few days before Christmas, in {VILLAGE}</p>
        <ul className="w-full space-y-3">
          {Object.values(LEVELS).map((level, i) => (
            <li key={level.id}>
              {isUnlocked(level, save) ? (
                <button
                  type="button"
                  autoFocus={i === 0}
                  onClick={() => startRun(level.id)}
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
                <div className="panel-dusk flex items-center gap-4 p-3">
                  <PixelIcon name="frostedDoor" scale={4} />
                  <div className="flex-1">
                    <p className="font-pixel text-2xl">???</p>
                    <p className="text-sm text-snow-shadow">A frosted door with a keyhole. A truly good gift might thaw it.</p>
                  </div>
                  <PixelIcon name="lock" />
                </div>
              )}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
          <Button tone="dusk" onClick={() => setHelpOpen(true)}>How to play</Button>
          <Button tone="dusk" onClick={openStory}>The Reason for Christmas: He really loves me...</Button>
          {save.storySeen && (
            <Button tone="dusk" className="flex items-center gap-2" onClick={openReading}>
              <PixelIcon name="openBook" scale={2} />
              Read it as Written: Luke 2
            </Button>
          )}
          <MuteButton />
          <Button tone="dusk" className="text-lantern!" onClick={() => setEggsOpen(true)}>
            Eggs: <span className="font-digits font-bold">{eggsFound(save).length}/{EGG_TOTAL}</span>
          </Button>
        </div>
      </div>

      {eggsOpen && <EggList onClose={() => setEggsOpen(false)} />}
      {helpOpen && <HowToPlay onClose={() => setHelpOpen(false)} />}
    </section>
  );
}
