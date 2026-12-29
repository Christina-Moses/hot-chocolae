"use client";

import { useState } from "react";
import { useGameStore } from "@/lib/store";
import { PixelIcon } from "./PixelArt";

/** A gingerbread cog in the top corner. It wobbles when touched. */
export default function SettingsButton() {
  const openSettings = useGameStore((state) => state.openSettings);
  const [tapped, setTapped] = useState(false);
  return (
    <button
      type="button"
      aria-label="Settings"
      title="Settings"
      data-tapped={tapped || undefined}
      className="gingerbread"
      onAnimationEnd={() => setTapped(false)}
      onClick={(event) => {
        event.currentTarget.blur(); // so Space goes back to the village
        setTapped(true);
        openSettings();
      }}
    >
      <PixelIcon name="gingerbread" />
    </button>
  );
}
