"use client";

import { useSettings } from "@/lib/settings";

/** Only for the story, which has its own music. Everywhere else, sound is in the settings. */
export default function MuteButton() {
  const muted = useSettings((state) => state.muted);
  const change = useSettings((state) => state.change);
  return (
    <button
      type="button"
      aria-pressed={!muted}
      className="hud-button px-3 py-1.5 font-pixel text-sm text-cream"
      onClick={(event) => {
        event.stopPropagation(); // clicking anywhere else in the story turns the page
        if (event.detail > 0) event.currentTarget.blur(); // so Space goes back to the game
        change({ muted: !muted });
      }}
    >
      Sound: {muted ? "off" : "on"}
    </button>
  );
}
