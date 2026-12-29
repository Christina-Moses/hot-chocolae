"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Grid } from "@/game/art/grid";
import { paint } from "@/game/art/paint";
import type { Jotting } from "@/lib/run";
import Button from "./Button";
import ContinueButton from "./ContinueButton";
import Dialog from "./Dialog";
import JotButton from "./JotButton";

function Picture({ draw, alt }: { draw: () => Grid; alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const picture = useMemo(() => draw(), [draw]);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx) paint(ctx, picture, 0, 0);
  }, [picture]);
  return (
    <canvas
      ref={canvas} width={picture.w} height={picture.h} role="img" aria-label={alt}
      className="mx-auto w-full max-w-[480px] rounded-xl border-4 border-cocoa [image-rendering:pixelated]"
    />
  );
}

interface Props {
  label: string;
  title: string;
  /** Kept the same between renders, so the picture is drawn once. */
  draw: () => Grid;
  alt: string;
  lines: readonly string[];
  /** What it tells the player, the first time only. */
  ending?: Jotting | null;
  closing: string;
  onClose: () => void;
}

/** A picture, and what happened, a line at a time. */
export default function Scene({ label, title, draw, alt, lines, ending = null, closing, onClose }: Props) {
  const pages = [...lines, ...(ending ? [ending.text] : [])];
  const [at, setAt] = useState(0);
  const isLast = at === pages.length - 1;
  // It only happens once, so leaving early still shows how it ends.
  const leave = () => (isLast || !ending ? onClose() : setAt(pages.length - 1));

  return (
    <Dialog label={label} onClose={leave} position="stage" className="max-w-xl">
      <h2 className="mb-3 text-center font-pixel text-2xl text-cocoa">{title}</h2>
      <Picture draw={draw} alt={alt} />
      <p key={at} aria-live="polite" className="story-page mt-4 min-h-20 text-center text-lg leading-snug">{pages[at]}</p>
      <div className="mt-2 flex min-h-11 items-center justify-center gap-3">
        {isLast ? (
          <>
            {ending && <JotButton jotting={ending} />}
            <Button onClick={onClose}>{closing}</Button>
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
