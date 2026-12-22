"use client";

import { useState } from "react";
import { EGG_TOTAL, eggsFound } from "@/lib/eggs";
import { isUnlocked, LEVELS, rupees } from "@/lib/levels";
import { useGameStore } from "@/lib/store";
import { useSecretCodes } from "@/lib/useSecretCodes";
import Button from "./Button";
import Dialog from "./Dialog";
import EggList from "./EggList";
import Hearts from "./Hearts";
import Logo from "./Logo";
import MuteButton from "./MuteButton";
import { PixelIcon, Portrait } from "./PixelArt";

export default function TitleScreen() {
  const save = useGameStore((state) => state.save);
  const startRun = useGameStore((state) => state.startRun);
  const openStory = useGameStore((state) => state.openStory);
  const toggleOfflineOnly = useGameStore((state) => state.toggleOfflineOnly);
  const [helpOpen, setHelpOpen] = useState(false);
  const [eggsOpen, setEggsOpen] = useState(false);
  useSecretCodes();

  return (
    <section aria-label="Title screen" className="screen bg-night/70!">
      <div className="flex w-full max-w-xl flex-col items-center gap-6">
        <Logo />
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
                      {level.relation} · {level.days} days · {rupees(level.budget)}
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
          <Button tone="dusk" onClick={openStory}>Christmas Eve story</Button>
          <MuteButton />
          <Button tone="dusk" className="text-lantern!" onClick={() => setEggsOpen(true)}>
            Eggs: <span className="font-digits font-bold">{eggsFound(save).length}/{EGG_TOTAL}</span>
          </Button>
        </div>
      </div>

      {eggsOpen && <EggList onClose={() => setEggsOpen(false)} />}
      {helpOpen && (
        <Dialog label="How to play" onClose={() => setHelpOpen(false)} className="max-w-lg">
          <h2 className="font-pixel text-2xl text-cocoa">How to play</h2>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            {[
              ["Walk", "Arrow keys or WASD"],
              ["Interact", "E or Space, when an arrow bounces"],
              ["Journal", "J"],
              ["Chat", "You get three messages, then the day moves on. The person you’re shopping for moves around, so ask the villagers where to look."],
              ["Gossip", "Each villager has one good hint. It takes time, and it fills the Spill mug."],
              ["Spill", "Small talk is safe. Asking about wishes isn’t. If the mug overflows, the surprise is ruined."],
              ["Gift", "The best gifts match more than one thing they love. A tag that mentions a hint helps."],
            ].map(([term, meaning]) => (
              <div key={term} className="contents">
                <dt className="font-pixel text-cocoa">{term}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
          <label className="mt-4 flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={save.offlineOnly}
              onChange={toggleOfflineOnly}
              className="mt-0.5 size-4 accent-cranberry"
            />
            Play offline. Conversations use written lines instead of AI.
          </label>
          <Button className="mt-4 w-full" onClick={() => setHelpOpen(false)}>Got it</Button>
        </Dialog>
      )}
    </section>
  );
}
