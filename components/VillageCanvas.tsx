"use client";

import { useEffect, useRef } from "react";
import { createGame } from "@/game/createGame";
import { useGameStore } from "@/lib/store";

export default function VillageCanvas() {
  const parent = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!parent.current) return;
    const destroy = createGame(parent.current);
    return () => {
      destroy();
      useGameStore.getState().setReady(false);
    };
  }, []);

  return (
    <div
      ref={parent}
      role="img"
      aria-label="A snowy village at night, seen from above"
      className="absolute inset-0 overflow-hidden"
    />
  );
}
