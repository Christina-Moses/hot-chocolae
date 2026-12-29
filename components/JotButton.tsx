"use client";

import { useEffect } from "react";
import type { Jotting } from "@/lib/run";
import { useGameStore } from "@/lib/store";
import { PixelIcon } from "./PixelArt";

/** A small pencil beside whatever was just said. It looks the same for a clue and for small talk. */
export default function JotButton({ jotting, hasKey = true }: { jotting: Jotting; /** Off where several are on show at once. */ hasKey?: boolean }) {
  const jotted = useGameStore((state) => state.run?.notes.some((note) => note.text === jotting.text && note.source === jotting.source) ?? false);
  const jot = useGameStore((state) => state.jot);

  useEffect(() => {
    if (!hasKey) return;
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
      if (event.key.toLowerCase() === "p" && !typing && !event.repeat && !event.ctrlKey && !event.metaKey) jot(jotting);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [jot, jotting, hasKey]);

  return (
    <button
      type="button"
      aria-pressed={jotted}
      title={`${jotted ? "Rub it out" : "Jot it down"}${hasKey ? " (P)" : ""}`}
      onMouseDown={(event) => event.preventDefault()} // keeps Enter and Space with the conversation
      onClick={() => jot(jotting)}
      className={`pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-cocoa/60 px-2.5 py-0.5 font-pixel text-xs text-cocoa ${jotted ? "bg-lantern" : "bg-white/60 hover:bg-lantern/50"}`}
    >
      <PixelIcon name="pencil" scale={2} />
      {jotted ? "Jotted down" : "Jot it down"}
    </button>
  );
}
