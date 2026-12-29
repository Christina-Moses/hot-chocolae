"use client";

import { useEffect, useState, type PointerEvent } from "react";
import { pushJump, pushPad } from "@/lib/pad";
import { useGameStore } from "@/lib/store";
import { PixelIcon } from "./PixelArt";

/** Pushes shorter than this fraction of the pad's radius are ignored. */
const DEAD_ZONE = 0.2;
/** How far off an axis a push must lean to count as a diagonal (the sine of 22.5°). */
const DIAGONAL = 0.383;

const ARROWS = [
  { right: 0, down: -1, glyph: "▲", place: "left-1/3 top-0" },
  { right: 0, down: 1, glyph: "▼", place: "left-1/3 bottom-0" },
  { right: -1, down: 0, glyph: "◀", place: "left-0 top-1/3" },
  { right: 1, down: 0, glyph: "▶", place: "right-0 top-1/3" },
];

function DPad() {
  const [push, setPush] = useState({ right: 0, down: 0 });
  // Opening a dialog removes the pad mid-push. Don't keep walking.
  useEffect(() => () => pushPad(0, 0), []);

  const apply = (right: number, down: number) => {
    pushPad(right, down);
    setPush((now) => (now.right === right && now.down === down ? now : { right, down }));
  };
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - (box.left + box.width / 2);
    const y = event.clientY - (box.top + box.height / 2);
    const distance = Math.hypot(x, y);
    if (distance < (box.width / 2) * DEAD_ZONE) return apply(0, 0);
    const lean = (along: number) => (Math.abs(along) / distance > DIAGONAL ? Math.sign(along) : 0);
    apply(lean(x), lean(y));
  };
  const release = () => apply(0, 0);

  return (
    <div
      data-testid="d-pad"
      className="pointer-events-auto relative size-36 touch-none"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        follow(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) follow(event);
      }}
      onLostPointerCapture={release}
      onPointerCancel={release}
    >
      {ARROWS.map(({ right, down, glyph, place }) => {
        const pressed = (right !== 0 && right === push.right) || (down !== 0 && down === push.down);
        return (
          <span
            key={glyph}
            className={`absolute flex size-1/3 items-center justify-center rounded-lg border-4 border-cocoa text-lg ${place} ${
              pressed ? "bg-lantern text-night" : "bg-dusk/85 text-cream"
            }`}
          >
            {glyph}
          </span>
        );
      })}
      <span className="absolute left-1/3 top-1/3 size-1/3 bg-cocoa" />
    </div>
  );
}

/** A pad and an action button, only where a finger is the only pointer. */
export default function TouchControls() {
  const nearby = useGameStore((state) => state.nearby);
  const interact = useGameStore((state) => state.interact);
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden items-end justify-between p-4 font-pixel touch:flex"
      onContextMenu={(event) => event.preventDefault()}
    >
      <div aria-hidden><DPad /></div>
      <div className="mr-2 mb-10 flex items-end gap-3">
      <button type="button" aria-label="Jump" onPointerDown={pushJump} className="touch-key pointer-events-auto size-11! animate-none! bg-cream!">
        <PixelIcon name="arrowUp" scale={2} />
      </button>
      <button
        type="button"
        disabled={!nearby}
        aria-label={nearby ? `${nearby.action}: ${nearby.name}` : "Nothing nearby"}
        onClick={interact}
        className="touch-key pointer-events-auto"
      >
        E
      </button>
      </div>
    </div>
  );
}
