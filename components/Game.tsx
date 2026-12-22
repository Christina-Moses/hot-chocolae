"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useGameStore } from "@/lib/store";
import ChatBox from "./ChatBox";
import DayCard from "./DayCard";
import EveStory from "./EveStory";
import Gathering from "./Gathering";
import Hud from "./Hud";
import InteractPrompt from "./InteractPrompt";
import Intro from "./Intro";
import Journal from "./Journal";
import Logo from "./Logo";
import Market from "./Market";
import Menu from "./Menu";
import Results from "./Results";
import Spilled from "./Spilled";
import TitleScreen from "./TitleScreen";
import Toast from "./Toast";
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
  menu: <Menu />,
  gathering: <Gathering />,
  story: null, // drawn over every screen, below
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
  const telling = useGameStore((state) => state.panel === "story");

  useEffect(loadSaved, [loadSaved]);

  return (
    <main className="fixed inset-0 overflow-hidden bg-night select-none">
      <VillageCanvas />
      {ready ? (
        <>
          <div inert={telling}>{SCREENS[screen]}</div>
          {telling && <EveStory />}
          <Toast />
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
