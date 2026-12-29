"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { IconName } from "@/game/art/icons";
import { aiIsResting } from "@/lib/aiClient";
import { COPYRIGHT } from "@/lib/copyright";
import { previewMusicBox } from "@/lib/musicBox";
import { playSound } from "@/lib/sounds";
import { NAME_MAX, SIDES, STICKS, TEXT_SPEEDS, useSettings, type Settings as SettingValues, type TextSpeed } from "@/lib/settings";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import HowToPlay, { Key } from "./HowToPlay";
import { PixelIcon } from "./PixelArt";
import SavesTab from "./SavesTab";
import Row from "./SettingsRow";

type Toggle = { [K in keyof SettingValues]: SettingValues[K] extends boolean ? K : never }[keyof SettingValues];

function Switch({ setting, title, note }: { setting: Toggle; title: string; note?: ReactNode }) {
  const on = useSettings((state) => state[setting]);
  const change = useSettings((state) => state.change);
  return (
    <Row title={title} note={note}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={title}
        onClick={() => change({ [setting]: !on })}
        className="switch"
      />
    </Row>
  );
}

function Volume({ title, note, value, disabled, onChange, onRelease }: {
  title: string;
  note?: string;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
  /** Plays a sample, so the level can be judged by ear. */
  onRelease: () => void;
}) {
  return (
    <Row title={title} note={note}>
      <input
        type="range"
        min={0}
        max={10}
        value={Math.round(value * 10)}
        disabled={disabled}
        aria-label={title}
        onChange={(event) => onChange(Number(event.target.value) / 10)}
        onPointerUp={onRelease}
        onKeyUp={(event) => {
          if (event.key.startsWith("Arrow")) onRelease();
        }}
        className="volume"
      />
    </Row>
  );
}

function SoundTab() {
  const muted = useSettings((state) => state.muted);
  const music = useSettings((state) => state.music);
  const effects = useSettings((state) => state.effects);
  const change = useSettings((state) => state.change);
  return (
    <>
      <Switch setting="muted" title="Mute all" note="The village is quiet until you turn this off." />
      <Volume
        title="Music"
        note="The music box in the Christmas story."
        value={music}
        disabled={muted}
        onChange={(value) => change({ music: value })}
        onRelease={() => previewMusicBox(useSettings.getState().music)}
      />
      <Volume
        title="Sound effects"
        note="Footsteps, doors, bells, and a kettle when the Spill mug rises."
        value={effects}
        disabled={muted}
        onChange={(value) => change({ effects: value })}
        onRelease={() => playSound("bell")}
      />
    </>
  );
}

const AI_STATES = {
  offline: { label: "Offline", note: "Everyone speaks from the written script.", dot: "bg-snow-shadow" },
  resting: { label: "Resting", note: "It didn’t answer last time, so the script is standing in. It will be tried again soon.", dot: "bg-lantern" },
  online: { label: "Online", note: "It answers when you type your own words.", dot: "bg-pine" },
};

function AiStatus() {
  const offlineOnly = useSettings((state) => state.offlineOnly);
  // Resting ends by itself, so keep looking.
  const [, look] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => look((count) => count + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const { label, note, dot } = AI_STATES[offlineOnly || !navigator.onLine ? "offline" : aiIsResting() ? "resting" : "online"];
  return (
    <Row title="AI villagers" note={note}>
      <span role="status" className="flex items-center gap-2 font-pixel text-cocoa">
        <span aria-hidden className={`size-3 rounded-full border-2 border-cocoa ${dot}`} />
        {label}
      </span>
    </Row>
  );
}

const SPEED_LABELS: Record<TextSpeed, string> = { slow: "Slow", normal: "Normal", instant: "Instant" };

/** A few short answers, side by side. */
function Pick<T extends string>({ title, note, options, labels, value, onPick }: {
  title: string;
  note?: string;
  options: readonly T[];
  labels: Record<T, string>;
  value: T;
  onPick: (value: T) => void;
}) {
  return (
    <Row title={title} note={note}>
      <div role="group" aria-label={title} className="flex flex-wrap justify-end gap-1">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={option === value} onClick={() => onPick(option)} className="pill">
            {labels[option]}
          </button>
        ))}
      </div>
    </Row>
  );
}

function PlayTab() {
  const textSpeed = useSettings((state) => state.textSpeed);
  const name = useSettings((state) => state.name);
  const cocoaMode = useGameStore((state) => state.save.marshmallow);
  const change = useSettings((state) => state.change);
  return (
    <>
      <Switch setting="offlineOnly" title="Play offline" note="You pick from written replies, and nothing is sent to an AI." />
      <AiStatus />
      <Pick title="Text speed" note="How quickly people talk." options={TEXT_SPEEDS} labels={SPEED_LABELS} value={textSpeed} onPick={(speed) => change({ textSpeed: speed })} />
      {cocoaMode && (
        <Row title="Your name" note="What the villagers call you. It never leaves this device.">
          <input
            aria-label="Your name"
            value={name}
            maxLength={NAME_MAX}
            autoComplete="off"
            onChange={(event) => change({ name: event.target.value })}
            className="w-32 rounded-xl border-2 border-cocoa bg-white px-2 py-1 text-night outline-none focus:border-cocoa-light"
          />
        </Row>
      )}
    </>
  );
}

const KEYS: { does: string; keys: string[]; touch: string }[] = [
  { does: "Walk", keys: ["W", "A", "S", "D", "or arrows"], touch: "The pad or joystick" },
  { does: "Interact", keys: ["E", "Space"], touch: "The round E button" },
  { does: "Jump", keys: ["Shift", "or C"], touch: "The small arrow button" },
  { does: "Next line", keys: ["E", "Enter"], touch: "Tap Continue" },
  { does: "Pick a reply", keys: ["1", "2", "3"], touch: "Tap it" },
  { does: "Jot down or notice", keys: ["P"], touch: "Tap the pencil or pin" },
  { does: "Journal", keys: ["J"], touch: "Tap Journal" },
  { does: "Close a page", keys: ["Esc"], touch: "Tap Close" },
];

function ControlsTab() {
  const stick = useSettings((state) => state.stick);
  const stickSide = useSettings((state) => state.stickSide);
  const change = useSettings((state) => state.change);
  return (
    <>
      <div className="hidden touch:block">
        <Pick title="Walk with" note="The joystick goes any way you push it, as slowly as you like." options={STICKS} labels={{ pad: "D-pad", joystick: "Joystick" }} value={stick} onPick={(value) => change({ stick: value })} />
        <Pick title="Walk with your" note="The buttons go under your other thumb." options={SIDES} labels={{ left: "Left hand", right: "Right hand" }} value={stickSide} onPick={(value) => change({ stickSide: value })} />
      </div>
      <dl>
        {KEYS.map(({ does, keys, touch }) => (
          <div key={does} className="flex items-center justify-between gap-4 border-b-2 border-dashed border-cocoa/15 py-2 last:border-0">
            <dt className="font-pixel text-cocoa">{does}</dt>
            <dd className="flex flex-wrap items-center justify-end gap-1 touch:hidden">
              {keys.map((key) => (key.startsWith("or ") ? <span key={key} className="text-sm">{key}</span> : <Key key={key}>{key}</Key>))}
            </dd>
            <dd className="hidden text-right text-sm touch:block">{touch}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function ComfortTab() {
  return (
    <>
      <Switch setting="reduceMotion" title="Reduce motion" note="Lighter snow, and no bouncing or wobbling." />
      <Switch setting="largeText" title="Larger text" />
      <Switch setting="highContrast" title="High-contrast text" note="Darker ink, and brighter words on dark pages." />
    </>
  );
}

function VillageTab() {
  return <Switch setting="keepSnowman" title="Keep the snowman" note="He stays as you dressed him. Turn this off, and he’s back to his old hat and scarf every morning." />;
}

const CREDITS = [
  ["Pixel art", "Drawn by hand, in code"],
  ["Music", "“Silent Night”, Franz Gruber, 1818"],
  ["The Christmas story", "Luke 2, King James Version (public domain)"],
  ["Lettering", "Pixelify Sans and Nunito (open font licences)"],
  ["Made with", "Next.js, React and Phaser"],
];

function AboutTab() {
  const [helpOpen, setHelpOpen] = useState(false);
  return (
    <div className="pt-3">
      <p className="font-pixel text-xl leading-tight text-cocoa">Hot Chocolae: Hold the T(ea)</p>
      <p className="text-sm">Version <span className="font-digits font-bold">{process.env.APP_VERSION}</span></p>
      <dl className="my-3 space-y-1.5 text-sm">
        {CREDITS.map(([what, who]) => (
          <div key={what} className="flex justify-between gap-4">
            <dt className="shrink-0 font-bold text-cocoa">{what}</dt>
            <dd className="text-right">{who}</dd>
          </div>
        ))}
      </dl>
      <Button tone="plain" className="w-full" onClick={() => setHelpOpen(true)}>How to play</Button>
      <p className="mt-3 text-center text-xs text-cocoa">{COPYRIGHT}</p>
      {helpOpen && <div className="fixed inset-0 z-10"><HowToPlay onClose={() => setHelpOpen(false)} /></div>}
    </div>
  );
}

const TABS: { name: string; icon: IconName; content: ReactNode }[] = [
  { name: "Sound", icon: "bell", content: <SoundTab /> },
  { name: "Play", icon: "mug", content: <PlayTab /> },
  { name: "Controls", icon: "keycap", content: <ControlsTab /> },
  { name: "Village", icon: "snowman", content: <VillageTab /> },
  { name: "Saves", icon: "journal", content: <SavesTab /> },
  { name: "Comfort", icon: "heart", content: <ComfortTab /> },
  { name: "About", icon: "snowflake", content: <AboutTab /> },
];

/** Everything that would otherwise clutter the title screen and the village. */
export default function Settings() {
  const closePanel = useGameStore((state) => state.closePanel);
  const [open, setOpen] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const id = useId();

  const onArrow = (event: KeyboardEvent) => {
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    const next = (open + by + TABS.length) % TABS.length;
    setOpen(next);
    tabs.current?.querySelectorAll("button")[next].focus();
  };

  return (
    <div className="absolute inset-0 z-40">
      <Dialog label="Settings" onClose={closePanel} className="max-w-lg">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-3 font-pixel text-2xl text-cocoa"><PixelIcon name="mitten" scale={2} /> Settings</h2>
          <Button tone="plain" onClick={closePanel}>Close</Button>
        </div>
        <div ref={tabs} role="tablist" aria-label="Settings" onKeyDown={onArrow} className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-7">
          {TABS.map(({ name, icon }, i) => (
            <button
              key={name}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={i === open}
              aria-controls={`${id}-page`}
              tabIndex={i === open ? 0 : -1}
              onClick={() => setOpen(i)}
              className="tab"
            >
              <span className="flex size-8 items-center justify-center rounded-lg border-2 border-cocoa bg-dusk"><PixelIcon name={icon} scale={2} /></span>
              {name}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`${id}-page`} aria-labelledby={`${id}-tab-${open}`} className="mt-2 min-h-64">
          {TABS[open].content}
        </div>
      </Dialog>
    </div>
  );
}
