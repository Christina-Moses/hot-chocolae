"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useSettings } from "@/lib/settings";
import { useGameStore, type Screen } from "@/lib/store";
import { useTouchScreen } from "@/lib/useTouchScreen";
import Bedtime from "./Bedtime";
import ChatBox from "./ChatBox";
import DayCard from "./DayCard";
import EventBanner from "./EventBanner";
import EveStory from "./EveStory";
import Gathering from "./Gathering";
import Hud from "./Hud";
import InteractPrompt from "./InteractPrompt";
import PlaceBanner from "./PlaceBanner";
import Prologue from "./Prologue";
import Journal from "./Journal";
import Logo from "./Logo";
import LukeReader from "./LukeReader";
import Market from "./Market";
import MemoryScene from "./MemoryScene";
import Menu from "./Menu";
import Postcard from "./Postcard";
import Midnight from "./Midnight";
import Recipe from "./Recipe";
import Results from "./Results";
import Settings from "./Settings";
import SettingsButton from "./SettingsButton";
import SnowmanBuilder from "./SnowmanBuilder";
import Spilled from "./Spilled";
import StaffPicks from "./StaffPicks";
import TitleScreen from "./TitleScreen";
import Toast from "./Toast";
import TouchControls from "./TouchControls";
import Unwrapping from "./Unwrapping";
import VillagerBox from "./VillagerBox";
import WrappingTable from "./WrappingTable";

// Phaser touches `window` as soon as it is imported, so it never runs on the server.
const VillageCanvas = dynamic(() => import("./VillageCanvas"), { ssr: false });

function Remembering() {
  const memory = useGameStore((state) => state.memory);
  const closePanel = useGameStore((state) => state.closePanel);
  return memory && <MemoryScene id={memory.id} ending={memory.ending} onClose={closePanel} />;
}

const PANELS = {
  prologue: <Prologue />,
  chat: <ChatBox />,
  villager: <VillagerBox />,
  journal: <Journal />,
  market: <Market />,
  menu: <Menu />,
  bed: <Bedtime />,
  picks: <StaffPicks />,
  postcard: <Postcard />,
  recipe: <Recipe />,
  wrapping: <WrappingTable />,
  snowman: <SnowmanBuilder />,
  memory: <Remembering />,
  gathering: <Gathering />,
  story: null, // these are drawn over every screen, below
  reading: null,
  settings: null,
};

function Village() {
  const panel = useGameStore((state) => state.panel);
  return (
    <>
      <Hud />
      {panel ? PANELS[panel] : (
        <>
          <InteractPrompt />
          <TouchControls />
          <div className="absolute right-4 bottom-0 z-10 touch:top-44 touch:-right-1 touch:bottom-auto touch:-rotate-90">
            <SettingsButton />
          </div>
        </>
      )}
      <DayCard />
      <EventBanner />
      {!panel && <PlaceBanner />}
    </>
  );
}

function LastScene() {
  const showResults = useGameStore((state) => state.showResults);
  return <Midnight onClose={showResults} />;
}

const SCREENS = {
  title: <TitleScreen />,
  village: <Village />,
  spilled: <Spilled />,
  unwrapping: <Unwrapping />,
  midnight: <LastScene />,
  results: <Results />,
};

/** Matches the length of the fade-away animation. */
const FADE_MS = 450;

/** Shows the current screen, with the one before it fading away on top. */
function Screens({ inert }: { inert: boolean }) {
  const screen = useGameStore((state) => state.screen);
  const [layers, setLayers] = useState<{ now: Screen; leaving: Screen | null }>({ now: screen, leaving: null });
  if (layers.now !== screen) setLayers({ now: screen, leaving: layers.now });

  useEffect(() => {
    if (!layers.leaving) return;
    const timer = setTimeout(() => setLayers(({ now }) => ({ now, leaving: null })), FADE_MS);
    return () => clearTimeout(timer);
  }, [layers]);

  return (
    <>
      <div key={layers.now} inert={inert}>{SCREENS[layers.now]}</div>
      {layers.leaving && (
        <div key={layers.leaving} inert className="fade-away">{SCREENS[layers.leaving]}</div>
      )}
    </>
  );
}

export default function Game() {
  const ready = useGameStore((state) => state.ready);
  const loadSaved = useGameStore((state) => state.loadSaved);
  const telling = useGameStore((state) => state.panel === "story");
  const reading = useGameStore((state) => state.panel === "reading");
  const choosing = useGameStore((state) => state.panel === "settings");
  const { reduceMotion, largeText, highContrast } = useSettings();
  const closePanel = useGameStore((state) => state.closePanel);

  useEffect(loadSaved, [loadSaved]);
  useTouchScreen();
  useEffect(() => {
    const page = document.documentElement;
    page.toggleAttribute("data-calm", reduceMotion);
    page.toggleAttribute("data-large", largeText);
    page.toggleAttribute("data-contrast", highContrast);
  }, [reduceMotion, largeText, highContrast]);

  return (
    <main className="fixed inset-0 overflow-hidden bg-night select-none">
      <VillageCanvas />
      {ready ? (
        <>
          <Screens inert={telling || reading || choosing} />
          {telling && <EveStory />}
          {reading && <LukeReader onClose={closePanel} />}
          {choosing && <Settings />}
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
