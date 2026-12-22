"use client";

import { useEffect, useRef } from "react";
import { LUKE_2, LUKE_SOURCE, LUKE_TITLE } from "@/lib/content/luke2";
import Button from "./Button";

/** Left and right edges only, so the snow never falls over the words. */
const FLAKES = Array.from({ length: 18 }, (_, i) => ({
  [i % 2 ? "right" : "left"]: `${(i * 37) % 9}%`,
  animationDelay: `${-((i * 53) % 14)}s`,
  animationDuration: `${11 + ((i * 7) % 8)}s`,
}));

/** Luke 2:1–20 on the pages of an open book. */
export default function LukeReader({ onClose }: { onClose: () => void }) {
  const page = useRef<HTMLDivElement>(null);
  // The page takes focus, so the arrow keys scroll it.
  useEffect(() => page.current?.focus(), []);

  return (
    <section
      role="dialog"
      aria-modal
      aria-label={`${LUKE_TITLE}: ${LUKE_SOURCE}`}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Escape") onClose();
      }}
      className="book-backdrop"
    >
      <div aria-hidden>{FLAKES.map((style, i) => <span key={i} className="book-snow" style={style} />)}</div>
      <div className="book">
        <div ref={page} tabIndex={0} className="book-page">
          <h2 className="text-center text-3xl font-semibold sm:text-4xl">{LUKE_TITLE}</h2>
          <p className="mt-1 text-center italic">{LUKE_SOURCE}</p>
          <div className="mt-6 gap-14 space-y-3 text-lg leading-relaxed md:columns-2">
            {LUKE_2.map((verse, i) => (
              <p key={i} className="break-inside-avoid">
                <sup className="book-verse">{i + 1}</sup> {verse}
              </p>
            ))}
          </div>
        </div>
        <div className="flex justify-center border-t-2 border-cocoa/20 p-3">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </section>
  );
}
