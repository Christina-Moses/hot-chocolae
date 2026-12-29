"use client";

import { useGameStore } from "@/lib/store";
import { PixelIcon } from "./PixelArt";

/** A knitted mitten, waving from just off the edge of the screen. */
export default function SettingsButton() {
  const openSettings = useGameStore((state) => state.openSettings);
  return (
    <button
      type="button"
      aria-label="Settings"
      title="Settings"
      className="mitten"
      onClick={(event) => {
        event.currentTarget.blur(); // so Space goes back to the village
        openSettings();
      }}
    >
      <PixelIcon name="mitten" />
    </button>
  );
}
