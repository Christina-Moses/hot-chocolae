"use client";

import { useRef, type PointerEvent } from "react";
import { useGameStore } from "@/lib/store";
import { PixelIcon } from "./PixelArt";

const TAPS_NEEDED = 5;
/** Taps further apart than this start again. */
const TAP_GAP_MS = 1500;

/** "Hot Chocolate" with the t held, which leaves "Hot Chocolae". */
export default function Logo() {
  const toggleMarshmallow = useGameStore((state) => state.toggleMarshmallow);
  const taps = useRef({ count: 0, last: 0 });

  /** The Cocoa Code, for screens without a keyboard. */
  const tapT = (event: PointerEvent) => {
    if (event.pointerType === "mouse") return;
    const { count, last } = taps.current;
    const now = event.timeStamp;
    taps.current = { count: now - last < TAP_GAP_MS ? count + 1 : 1, last: now };
    if (taps.current.count < TAPS_NEEDED) return;
    taps.current = { count: 0, last: 0 };
    toggleMarshmallow();
  };

  return (
    <h1 aria-label="Hot Chocolae: Hold the T(ea)" className="text-center font-pixel text-cream">
      <span aria-hidden className="logo-shadow block text-[min(3rem,12vw)] font-semibold whitespace-nowrap sm:text-7xl">
        Hot Chocola
        <span data-testid="held-t" className="relative inline-block touch-manipulation" onPointerDown={tapT}>
          <span className="opacity-55">t</span>
          <span className="logo-strike" />
        </span>
        e
      </span>
      <span aria-hidden className="mt-3 flex items-center justify-center gap-3 text-xl text-lantern sm:text-2xl">
        <PixelIcon name="mug" />
        Hold the T(ea)
        <PixelIcon name="mug" />
      </span>
    </h1>
  );
}
