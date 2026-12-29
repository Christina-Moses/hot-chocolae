"use client";

import { drawMidnight } from "@/game/art/memories";
import { MIDNIGHT } from "@/lib/recipe";
import Scene from "./Scene";

/** The secret ending. */
export default function Midnight({ onClose }: { onClose: () => void }) {
  return (
    <Scene
      label={MIDNIGHT.title} title={MIDNIGHT.title} draw={drawMidnight} alt="You and Mistelle on the doorstep, under marshmallow snow"
      lines={MIDNIGHT.lines} closing="Merry Christmas" onClose={onClose}
    />
  );
}
