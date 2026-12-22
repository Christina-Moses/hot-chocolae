"use client";

import { VILLAGERS } from "@/game/map";
import { getLevel } from "@/lib/levels";
import { SPILL_MAX, useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { Portrait } from "./PixelArt";

export default function VillagerBox() {
  const run = useGameStore((state) => state.run);
  const talk = useGameStore((state) => state.villager);
  const gossip = useGameStore((state) => state.gossip);
  const leaveVillager = useGameStore((state) => state.leaveVillager);
  const villager = VILLAGERS.find((v) => v.id === talk?.id);
  if (!run || !talk || !villager) return null;
  const level = getLevel(run.levelId);
  const canGossip = !run.christmas && !run.gossiped.includes(villager.id);

  return (
    <Dialog label={`Talking to ${villager.name}`} onClose={leaveVillager} position="bottom" className="max-w-2xl">
      <div className="flex gap-4">
        <Portrait character={villager.texture} />
        <div>
          <h2 className="font-pixel text-xl text-cocoa">{villager.name}</h2>
          <p key={talk.line} aria-live="polite" className="pop-in mt-1 text-lg leading-snug">{talk.line}</p>
          {talk.gossiped && (
            <p role="status" className="pop-in mt-1 font-pixel text-pine">+ New hint in your journal</p>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {canGossip && (
          <Button onClick={gossip}>
            Gossip about {level.name} <span className="text-sm opacity-75">(takes time, and word gets around)</span>
          </Button>
        )}
        <Button tone={canGossip ? "plain" : "warm"} onClick={leaveVillager}>
          {run.spill >= SPILL_MAX ? "Oh no…" : "Goodbye"}
        </Button>
      </div>
    </Dialog>
  );
}
