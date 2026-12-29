"use client";

import { useEffect } from "react";
import type { Notice } from "@/lib/run";
import { useGameStore } from "@/lib/store";
import { PixelIcon } from "./PixelArt";

/** Pins a sketch of what is being looked at. It looks the same whether or not it means anything. */
export default function NoticeButton({ thing }: { thing: Notice }) {
  const noticed = useGameStore((state) => state.run?.stickers.some(({ id }) => id === thing.id) ?? false);
  const notice = useGameStore((state) => state.notice);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "p" && !event.repeat && !event.ctrlKey && !event.metaKey) notice(thing);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [notice, thing]);

  return (
    <button
      type="button"
      aria-pressed={noticed}
      title={noticed ? "In your scrapbook" : "Pin a sketch in your scrapbook (P)"}
      onMouseDown={(event) => event.preventDefault()} // keeps Space with the game
      onClick={() => notice(thing)}
      className={`pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-cocoa/60 px-2.5 py-0.5 font-pixel text-xs text-cocoa ${noticed ? "bg-lantern" : "bg-white/60 hover:bg-lantern/50"}`}
    >
      <PixelIcon name="pin" scale={2} />
      {noticed ? "Noticed" : "Notice"}
    </button>
  );
}
