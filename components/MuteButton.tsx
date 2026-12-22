"use client";

import { useGameStore } from "@/lib/store";

export default function MuteButton() {
  const muted = useGameStore((state) => state.save.muted);
  const toggleMute = useGameStore((state) => state.toggleMute);
  return (
    <button
      type="button"
      aria-pressed={!muted}
      className="hud-button px-3 py-1.5 font-pixel text-sm text-cream"
      onClick={(event) => {
        event.stopPropagation(); // clicking anywhere else in the story turns the page
        if (event.detail > 0) event.currentTarget.blur(); // so Space goes back to the game
        toggleMute();
      }}
    >
      Sound: {muted ? "off" : "on"}
    </button>
  );
}
