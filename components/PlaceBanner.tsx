"use client";

import { useEffect } from "react";
import { useGameStore } from "@/lib/store";

/** Matches the length of the place-banner animation. */
const SHOWN_MS = 2800;

/** Says where the player has just walked into, for a moment. */
export default function PlaceBanner() {
  const arrival = useGameStore((state) => state.arrival);
  const clearArrival = useGameStore((state) => state.clearArrival);

  useEffect(() => {
    if (!arrival) return;
    const timer = setTimeout(clearArrival, SHOWN_MS);
    return () => clearTimeout(timer);
  }, [arrival, clearArrival]);

  return (
    <div role="status" className="pointer-events-none absolute inset-x-0 top-44 z-40 flex justify-center px-4 md:top-4">
      {arrival && (
        <p key={arrival.id} data-testid="place-banner" className="panel-cream place-banner px-5 py-1.5 text-center font-pixel text-lg leading-tight text-cocoa">
          {arrival.text}
        </p>
      )}
    </div>
  );
}
