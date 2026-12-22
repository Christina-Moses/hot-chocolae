"use client";

import { useState } from "react";
import { speechLines } from "@/lib/speech";

/** Shows what someone says one line at a time. A new `turn` starts from the first line. */
export function useSpeech(text: string, turn: string | number) {
  const [at, setAt] = useState({ turn, index: 0 });
  if (at.turn !== turn) setAt({ turn, index: 0 });
  const lines = speechLines(text);
  const index = at.turn === turn ? Math.min(at.index, lines.length - 1) : 0;
  return {
    line: lines[index] ?? "",
    index,
    done: index >= lines.length - 1,
    next: () => setAt({ turn, index: index + 1 }),
  };
}
