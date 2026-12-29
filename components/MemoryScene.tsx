"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { drawMemory } from "@/game/art/memories";
import { paint } from "@/game/art/paint";
import { MEMORIES } from "@/lib/content/memories";
import type { MemoryId } from "@/lib/memories";
import type { Jotting } from "@/lib/run";
import Button from "./Button";
import ContinueButton from "./ContinueButton";
import Dialog from "./Dialog";
import JotButton from "./JotButton";

function Picture({ id }: { id: MemoryId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const picture = useMemo(() => drawMemory(id), [id]);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx) paint(ctx, picture, 0, 0);
  }, [picture]);
  return (
    <canvas
      ref={canvas} width={picture.w} height={picture.h} role="img" aria-label="You and Mistelle, years ago"
      className="mx-auto w-full max-w-[480px] rounded-xl border-4 border-cocoa [image-rendering:pixelated]"
    />
  );
}

/** One remembered day, a line at a time. `ending` is what it tells the player, the first time only. */
export default function MemoryScene({ id, ending, onClose }: { id: MemoryId; ending: Jotting | null; onClose: () => void }) {
  const { title, lines } = MEMORIES[id];
  const pages = [...lines, ...(ending ? [ending.text] : [])];
  const [at, setAt] = useState(0);
  const isLast = at === pages.length - 1;
  // It only happens once, so leaving early still shows how it ends.
  const leave = () => (isLast || !ending ? onClose() : setAt(pages.length - 1));

  return (
    <Dialog label={`Memory: ${title}`} onClose={leave} position="stage" className="max-w-xl">
      <h2 className="mb-3 text-center font-pixel text-2xl text-cocoa">{title}</h2>
      <Picture id={id} />
      <p key={at} aria-live="polite" className="story-page mt-4 min-h-20 text-center text-lg leading-snug">{pages[at]}</p>
      <div className="mt-2 flex min-h-11 items-center justify-center gap-3">
        {isLast ? (
          <>
            {ending && <JotButton jotting={ending} />}
            <Button onClick={onClose}>Keep it safe</Button>
          </>
        ) : (
          <>
            <ContinueButton key={at} onClick={() => setAt(at + 1)} />
            <Button tone="plain" onClick={leave}>Skip</Button>
          </>
        )}
      </div>
    </Dialog>
  );
}
