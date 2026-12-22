"use client";

import dynamic from "next/dynamic";
import { useGameStore } from "@/lib/store";
import Hud from "./Hud";
import InteractPrompt from "./InteractPrompt";
import Logo from "./Logo";

// Phaser touches `window` as soon as it is imported, so it never runs on the server.
const VillageCanvas = dynamic(() => import("./VillageCanvas"), { ssr: false });

export default function Game() {
  const ready = useGameStore((state) => state.ready);

  return (
    <main className="fixed inset-0 overflow-hidden bg-night select-none">
      <VillageCanvas />
      {ready ? (
        <>
          <Hud />
          <InteractPrompt />
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-8 bg-night p-6">
          <Logo />
          <p role="status" className="animate-pulse text-snow-shadow">Warming the cocoa…</p>
        </div>
      )}
    </main>
  );
}
