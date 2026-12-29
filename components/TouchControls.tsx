"use client";

import { useEffect, useState, type PointerEvent } from "react";
import { pushJump, pushPad } from "@/lib/pad";
import { useSettings } from "@/lib/settings";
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

/** How far the knob travels, as a part of the base's radius, and how much of that is ignored. */
const REACH = 0.62;
const STICK_DEAD_ZONE = 0.14;

/** Follows the thumb in any direction. The further it is pushed, the quicker the walk. */
function Joystick() {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  useEffect(() => () => pushPad(0, 0), []);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const reach = (box.width / 2) * REACH;
    const x = (event.clientX - (box.left + box.width / 2)) / reach;
    const y = (event.clientY - (box.top + box.height / 2)) / reach;
    const distance = Math.hypot(x, y);
    const within = Math.max(1, distance);
    setKnob({ x: (x / within) * reach, y: (y / within) * reach });
    const push = distance < STICK_DEAD_ZONE ? 0 : (Math.min(1, distance) - STICK_DEAD_ZONE) / (1 - STICK_DEAD_ZONE);
    pushPad(push && (x / distance) * push, push && (y / distance) * push);
  };
  const release = () => {
    pushPad(0, 0);
    setKnob({ x: 0, y: 0 });
  };

  return (
    <div
      data-testid="joystick"
      className="pointer-events-auto relative flex size-36 touch-none items-center justify-center rounded-full border-4 border-cocoa bg-dusk/70"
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
      <span className={`size-14 rounded-full border-4 border-cocoa bg-cream shadow-[inset_0_-4px_0_#e6d3b3] ${knob.x || knob.y ? "" : "transition-transform duration-150"}`} style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
}

/** A pad and an action button, only where a finger is the only pointer. */
export default function TouchControls() {
  const nearby = useGameStore((state) => state.nearby);
  const interact = useGameStore((state) => state.interact);
  const stick = useSettings((state) => state.stick);
  const isRight = useSettings((state) => state.stickSide === "right");
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden items-end justify-between p-4 font-pixel touch:flex ${isRight ? "flex-row-reverse" : ""}`}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div aria-hidden>{stick === "joystick" ? <Joystick /> : <DPad />}</div>
      <div className={`mb-10 flex items-end gap-3 ${isRight ? "ml-2 flex-row-reverse" : "mr-2"}`}>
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
