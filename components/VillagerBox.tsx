"use client";

import { VILLAGERS } from "@/game/map";
import { isFriend } from "@/lib/friends";
import { nextHint } from "@/lib/gossip";
import { getLevel } from "@/lib/levels";
import { lineToJot, SPILL_MAX, useGameStore } from "@/lib/store";
import Button from "./Button";
import ContinueButton from "./ContinueButton";
import Dialog from "./Dialog";
import { PixelIcon, Portrait } from "./PixelArt";
import SpokenLine from "./SpokenLine";
import { useSpeech } from "./useSpeech";

export default function VillagerBox() {
  const run = useGameStore((state) => state.run);
  const talk = useGameStore((state) => state.villager);
  const gossip = useGameStore((state) => state.gossip);
  const cocoaMode = useGameStore((state) => state.save.marshmallow);
  const giveCookie = useGameStore((state) => state.giveCookie);
  const leaveVillager = useGameStore((state) => state.leaveVillager);
  const speech = useSpeech(talk?.line ?? "", talk?.line ?? "");
  const villager = VILLAGERS.find((v) => v.id === talk?.id);
  if (!run || !talk || !villager) return null;
  const level = getLevel(run.levelId);
  const friend = isFriend(run, villager.id);
  const more = run.christmas || talk.gossiped ? null : nextHint(run, villager.id, cocoaMode);
  const canGossip = more === "ready";

  return (
    <Dialog label={`Talking to ${villager.name}`} onClose={leaveVillager} position="bottom" nameTag={villager.name} className="max-w-xl">
      <div className="flex gap-3">
        <div className="shrink-0">
          <Portrait character={villager.texture} scale={4} />
          {friend && (
            <p className="mt-1 flex items-center justify-center gap-1 font-pixel text-xs text-cranberry"><PixelIcon name="heart" scale={1} /> Friend</p>
          )}
        </div>
        <div>
          {talk.hello && speech.index === 0 && <p className="mb-1 font-pixel text-cocoa">{talk.hello}</p>}
          <SpokenLine lineKey={`${talk.line}-${speech.index}`} jotting={lineToJot(speech.line, villager.name, talk.clue)} shown={speech.shown} />
        </div>
      </div>
      {speech.done && more && !canGossip && (
        <p className="mt-2 text-sm text-cocoa-light">
          {more === "friends" ? "There’s something they’re not saying. They might tell a friend." : "They might think of more on another day."}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {!speech.done ? (
          <ContinueButton key={`${talk.line}-${speech.index}`} onClick={speech.next} />
        ) : (
          <>
            {canGossip && (
              <Button onClick={gossip}>
                Gossip about {level.name} <span className="text-sm opacity-75">(uses 1 moment, {friend ? "just between friends" : "and word gets around"})</span>
              </Button>
            )}
            {run.cookies > 0 && !friend && (
              <Button tone="dusk" onClick={giveCookie} className="flex items-center gap-2"><PixelIcon name="cookie" scale={2} /> Give a cookie</Button>
            )}
            <Button tone={canGossip ? "plain" : "warm"} onClick={leaveVillager}>
              {run.spill >= SPILL_MAX ? "Oh no…" : "Goodbye"}
            </Button>
          </>
        )}
      </div>
    </Dialog>
  );
}
