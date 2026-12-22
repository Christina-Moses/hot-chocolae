"use client";

import { useEffect, useRef, useState } from "react";
import { useGameStore } from "@/lib/store";
import { DEV_WORD } from "@/lib/useSecretCodes";
import { PixelIcon } from "./PixelArt";

const HOLD_MS = 3000;

/** The locked level. On a touch screen, holding it long enough lets you whisper a word through the keyhole. */
export default function FrostedDoor() {
  const toggleDevUnlock = useGameStore((state) => state.toggleDevUnlock);
  const [open, setOpen] = useState(false);
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const release = () => clearTimeout(hold.current);
  useEffect(() => release, []);

  return (
    <div
      data-testid="frosted-door"
      className="panel-dusk flex items-center gap-4 p-3"
      style={{ WebkitTouchCallout: "none" }}
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" || open) return;
        release();
        hold.current = setTimeout(() => setOpen(true), HOLD_MS);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
    >
      <PixelIcon name="frostedDoor" scale={4} />
      <div className="min-w-0 flex-1">
        <p className="font-pixel text-2xl">???</p>
        {open ? (
          <input
            autoFocus
            aria-label="Whisper through the keyhole"
            placeholder="Whisper something…"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={20}
            onChange={(event) => {
              if (event.target.value.trim().toLowerCase() === DEV_WORD) toggleDevUnlock();
            }}
            className="mt-1 w-full rounded-lg border-2 border-cocoa bg-cream px-2 py-1 text-base text-night outline-none"
          />
        ) : (
          <p className="text-sm text-snow-shadow">A frosted door with a keyhole. A truly good gift might thaw it.</p>
        )}
      </div>
      <PixelIcon name="lock" />
    </div>
  );
}
