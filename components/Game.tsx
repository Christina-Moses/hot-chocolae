"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useGameStore } from "@/lib/store";
import ChatBox from "./ChatBox";
import DayCard from "./DayCard";
import Hud from "./Hud";
import InteractPrompt from "./InteractPrompt";
import Intro from "./Intro";
import Journal from "./Journal";
import Logo from "./Logo";
import Market from "./Market";
import Results from "./Results";
import Spilled from "./Spilled";
import TitleScreen from "./TitleScreen";
import Unwrapping from "./Unwrapping";
import VillagerBox from "./VillagerBox";

// Phaser touches `window` as soon as it is imported, so it never runs on the server.
const VillageCanvas = dynamic(() => import("./VillageCanvas"), { ssr: false });

const PANELS = {
  intro: <Intro />,
  chat: <ChatBox />,
  villager: <VillagerBox />,
  journal: <Journal />,
  market: <Market />,
};

function Village() {
  const panel = useGameStore((state) => state.panel);
  return (
    <>
      <Hud />
      {panel ? PANELS[panel] : <InteractPrompt />}
      <DayCard />
    </>
  );
}

const SCREENS = {
  title: <TitleScreen />,
  village: <Village />,
  spilled: <Spilled />,
  unwrapping: <Unwrapping />,
  results: <Results />,
};

export default function Game() {
  const ready = useGameStore((state) => state.ready);
  const loadSaved = useGameStore((state) => state.loadSaved);
  const screen = useGameStore((state) => state.screen);

  useEffect(loadSaved, [loadSaved]);

  return (
    <main className="fixed inset-0 overflow-hidden bg-night select-none">
      <VillageCanvas />
      {ready ? (
        SCREENS[screen]
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-8 bg-night p-6">
          <Logo />
          <p role="status" className="animate-pulse text-snow-shadow">Warming the cocoa…</p>
        </div>
      )}
    </main>
  );
}
