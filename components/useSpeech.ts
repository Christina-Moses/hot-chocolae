"use client";

import { useState } from "react";
import { speechLines } from "@/lib/speech";
import { useTyping } from "./useTyping";

/** Shows what someone says one line at a time. A new `turn` starts from the first line. */
export function useSpeech(text: string, turn: string | number) {
  const [at, setAt] = useState({ turn, index: 0 });
  if (at.turn !== turn) setAt({ turn, index: 0 });
  const lines = speechLines(text);
  const index = at.turn === turn ? Math.min(at.index, lines.length - 1) : 0;
  const line = lines[index] ?? "";
  const { shown, typing, finish } = useTyping(line, `${turn}-${index}-${line}`);
  return {
    line,
    index,
    /** How many letters of the line have been written so far. */
    shown,
    done: index >= lines.length - 1,
    /** Finishes writing the line, or moves on if it is already all there. */
    next: () => (typing ? finish() : setAt({ turn, index: index + 1 })),
  };
}
