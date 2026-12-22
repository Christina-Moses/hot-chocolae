"use client";

import { VILLAGERS } from "@/game/map";
import { STORY_INVITATION } from "@/lib/content/eveStory";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { Portrait } from "./PixelArt";

const TELLER = VILLAGERS.find((villager) => villager.id === "bram");

/** Christmas Eve at the big tree, just before the story. */
export default function Gathering() {
  const openStory = useGameStore((state) => state.openStory);
  const closePanel = useGameStore((state) => state.closePanel);
  if (!TELLER) return null;
  return (
    <Dialog label="Christmas Eve at the big tree" onClose={closePanel} position="bottom" className="max-w-2xl">
      <div className="flex gap-4">
        <Portrait character={TELLER.texture} />
        <div>
          <h2 className="font-pixel text-xl text-cocoa">{TELLER.name}</h2>
          <p className="mt-1 text-lg leading-snug">“{STORY_INVITATION}”</p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button className="flex-1" onClick={openStory}>Sit by the tree</Button>
        <Button tone="plain" onClick={closePanel}>Skip</Button>
      </div>
    </Dialog>
  );
}
