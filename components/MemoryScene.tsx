"use client";

import { MEMORY_PICTURES } from "@/game/art/memories";
import { MEMORIES } from "@/lib/content/memories";
import type { MemoryId } from "@/lib/memories";
import type { Jotting } from "@/lib/run";
import Scene from "./Scene";

/** One remembered day. `ending` is what it tells the player, the first time only. */
export default function MemoryScene({ id, ending, onClose }: { id: MemoryId; ending: Jotting | null; onClose: () => void }) {
  const { title, lines } = MEMORIES[id];
  return (
    <Scene
      label={`Memory: ${title}`} title={title} draw={MEMORY_PICTURES[id]} alt="You and Mistelle, years ago"
      lines={lines} ending={ending} closing="Keep it safe" onClose={onClose}
    />
  );
}
