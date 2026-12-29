"use client";

import { useEffect, useState } from "react";
import { useSettings, type TextSpeed } from "@/lib/settings";

const LETTERS_PER_SECOND: Record<TextSpeed, number> = { slow: 26, normal: 60, instant: Infinity };
const TICK_MS = 33;

/** Writes a line out letter by letter, at the speed chosen in the settings. A new `key` starts again. */
export function useTyping(text: string, key: string) {
  const rate = LETTERS_PER_SECOND[useSettings((state) => state.textSpeed)];
  const [progress, setProgress] = useState({ key, shown: 0 });
  const { length } = text;

  useEffect(() => {
    if (rate === Infinity) return;
    const start = performance.now();
    const timer = setInterval(() => {
      const shown = Math.floor(((performance.now() - start) / 1000) * rate);
      setProgress((now) => ({ key, shown: Math.min(length, now.key === key ? Math.max(now.shown, shown) : shown) }));
      if (shown >= length) clearInterval(timer);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [key, length, rate]);

  const shown = rate === Infinity ? length : progress.key === key ? progress.shown : 0;
  return { shown, typing: shown < length, finish: () => setProgress({ key, shown: length }) };
}
