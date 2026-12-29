"use client";

import { useEffect, useState } from "react";
import { getLevel } from "@/lib/levels";
import { useSettings, type TextSpeed } from "@/lib/settings";
import { useGameStore } from "@/lib/store";
import ContinueButton from "./ContinueButton";
import Dialog from "./Dialog";

/** How long each line waits for the one before it. */
const LINE_MS: Record<TextSpeed, number> = { slow: 2000, normal: 1300, instant: 0 };

const FLAKES = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37 + 5) % 100}%`,
  opacity: 0.25 + ((i * 7) % 5) / 10,
  scale: String(0.5 + ((i * 3) % 4) / 6),
  animationDelay: `${-((i * 53) % 19)}s`,
  animationDuration: `${13 + ((i * 7) % 9)}s`,
}));
const STARS = Array.from({ length: 34 }, (_, i) => ({ left: `${(i * 61 + 7) % 100}%`, top: `${(i * 29 + 3) % 62}%`, opacity: 0.2 + ((i * 11) % 6) / 10 }));

function Page({ lines, tip, isLast, onNext }: { lines: string[]; tip?: string; isLast: boolean; onNext: () => void }) {
  const speed = useSettings((state) => state.textSpeed);
  const calm = useSettings((state) => state.reduceMotion);
  const pause = calm ? 0 : LINE_MS[speed];
  const count = lines.length + (tip ? 1 : 0);
  const [isTold, setIsTold] = useState(pause === 0);

  useEffect(() => {
    const timer = setTimeout(() => setIsTold(true), pause * (count - 1) + 400);
    return () => clearTimeout(timer);
  }, [pause, count]);

  const fade = (i: number) => (isTold ? {} : { className: "story-line", style: { animationDelay: `${i * pause}ms` } });
  return (
    <>
      <div aria-live="polite" className="flex flex-1 flex-col items-center justify-center gap-5 py-6 text-center">
        {lines.map((line, i) => (
          <div key={line} {...fade(i)}><p className="max-w-xl text-xl leading-relaxed text-balance text-cream sm:text-2xl sm:leading-relaxed">{line}</p></div>
        ))}
        {tip && <div {...fade(lines.length)}><p className="font-pixel text-lg text-lantern">{tip}</p></div>}
      </div>
      {/* The first press brings in whatever has not faded in yet. */}
      <div className="mx-auto w-52 p-2 pb-4">
        <ContinueButton onClick={() => (isTold ? onNext() : setIsTold(true))}>{isLast ? "Into the snow" : "Continue"}</ContinueButton>
      </div>
    </>
  );
}

/** Sets the scene before the first day: a storybook told under the night sky, one line at a time. */
export default function Prologue() {
  const run = useGameStore((state) => state.run);
  const closePanel = useGameStore((state) => state.closePanel);
  const [page, setPage] = useState(0);
  if (!run) return null;
  const { name, prologue } = getLevel(run.levelId);
  const { lines, tip } = prologue[page];
  const isLast = page === prologue.length - 1;

  return (
    <Dialog label={`${name}: the story so far`} onClose={closePanel} position="sky" className="h-full max-w-2xl" backdrop={
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {STARS.map((style, i) => <span key={i} className="absolute size-0.5 bg-cream" style={style} />)}
        {FLAKES.map((style, i) => <span key={i} className="book-snow" style={style} />)}
      </div>
    }>
      <div className="flex items-center justify-between">
        <div role="img" aria-label={`Page ${page + 1} of ${prologue.length}`} className="flex gap-1.5">
          {prologue.map((_, i) => (
            <span key={i} className={`size-2 rounded-full ${i <= page ? "bg-lantern" : "bg-cream/25"}`} />
          ))}
        </div>
        <button type="button" onClick={closePanel} className="cursor-pointer px-2 py-1 font-pixel text-sm text-snow-shadow underline">
          Skip
        </button>
      </div>
      <Page key={page} lines={lines} tip={tip} isLast={isLast} onNext={isLast ? closePanel : () => setPage(page + 1)} />
    </Dialog>
  );
}
