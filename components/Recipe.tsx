"use client";

import { useEffect, useRef, useState } from "react";
import { DANCE, STEPS, type Step } from "@/lib/recipe";
import { NAME_MAX, useSettings } from "@/lib/settings";
import { playSound } from "@/lib/sounds";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { PixelIcon } from "./PixelArt";

const STIRS: { step: Step; place: string }[] = [
  { step: "up", place: "col-start-2 row-start-1" },
  { step: "left", place: "col-start-1 row-start-2" },
  { step: "right", place: "col-start-3 row-start-2" },
  { step: "down", place: "col-start-2 row-start-3" },
];
const JARS: Step[] = ["butter", "almonds"];

const SIMMERING = ["The pan is warm. The scraps fit together, edge to edge.", "It’s turning glossy.", "It’s starting to smell like somebody’s kitchen.", "Nearly. Don’t rush her."];

/** Bram's stove, once the whole recipe is in hand. */
export default function Recipe() {
  const cocoaMode = useGameStore((state) => state.save.marshmallow);
  const cook = useGameStore((state) => state.cook);
  const toggleMarshmallow = useGameStore((state) => state.toggleMarshmallow);
  const closePanel = useGameStore((state) => state.closePanel);
  const change = useSettings((state) => state.change);
  const [done, setDone] = useState(0);
  const [slipped, setSlipped] = useState(false);
  const [name, setName] = useState(() => useSettings.getState().name);
  const isCooked = done === DANCE.length;

  const add = (step: Step) => {
    if (isCooked) return;
    const right = DANCE[done] === step;
    setSlipped(!right);
    setDone(right ? done + 1 : 0);
    if (right && done + 1 === DANCE.length) cook();
    else if (right) playSound("rustle");
  };
  const latest = useRef(add);
  useEffect(() => {
    latest.current = add;
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.target instanceof HTMLInputElement) return;
      const step = (Object.keys(STEPS) as Step[]).find((one) => STEPS[one].key === event.key.toLowerCase());
      if (!step) return;
      event.preventDefault();
      latest.current(step);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pour = () => {
    change({ name: name.trim() });
    closePanel();
  };

  if (isCooked) {
    return (
      <Dialog label="Bram’s stove" onClose={pour} className="max-w-md">
        <div className="mx-auto w-fit rounded-2xl border-4 border-cocoa bg-dusk p-3"><PixelIcon name="mug" scale={5} /></div>
        <p className="mt-3">It goes thick, then glossy, then quiet. Outside the window, the snow turns soft and round.</p>
        <p className="mt-2">Bram puts his head round the door, tastes it, and has to sit down. “That’s hers,” he says. “That’s hers exactly. Who do I thank, love?”</p>
        <form
          className="mt-3 flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            pour();
          }}
        >
          <label className="min-w-0 flex-1 basis-40 font-pixel text-sm text-cocoa">
            Your name, if you like
            <input
              value={name}
              maxLength={NAME_MAX}
              autoComplete="off"
              onChange={(event) => setName(event.target.value)}
              className="mt-1 block w-full rounded-xl border-2 border-cocoa bg-white px-3 py-1.5 font-sans text-base text-night outline-none focus:border-cocoa-light"
            />
          </label>
          <Button type="submit">Pour two cups</Button>
        </form>
        <p className="mt-2 text-sm text-cocoa-light">Only the villagers will use it. It never leaves this device.</p>
      </Dialog>
    );
  }

  return (
    <Dialog label="Bram’s stove" onClose={closePanel} className="max-w-md">
      <h2 className="font-pixel text-2xl text-cocoa">Bram’s stove</h2>
      <p aria-live="polite" className="min-h-12 leading-snug">
        {slipped ? "Blub. The pan sulks, and settles again. From the top." : SIMMERING[Math.floor((done / DANCE.length) * SIMMERING.length)]}
      </p>
      <ol aria-label="The recipe" className="mt-2 grid grid-cols-5 gap-1.5 sm:grid-cols-10">
        {DANCE.map((step, i) => (
          <li
            key={i}
            aria-current={i === done ? "step" : undefined}
            className={`flex aspect-square items-center justify-center rounded-lg border-2 ${i < done ? "border-pine bg-pine/20" : i === done ? "border-cocoa bg-lantern" : "border-cocoa/25 bg-[#fffaf0]"}`}
          >
            <PixelIcon name={STEPS[step].icon} scale={2} />
            <span className="sr-only">{STEPS[step].label}{i < done ? ", done" : ""}</span>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex items-center justify-center gap-6">
        <div role="group" aria-label="The spoon" className="grid grid-cols-3 grid-rows-3">
          {STIRS.map(({ step, place }) => (
            <button key={step} type="button" aria-label={STEPS[step].label} onClick={() => add(step)} className={`stir ${place}`}>
              <PixelIcon name={STEPS[step].icon} scale={2} />
            </button>
          ))}
        </div>
        <div role="group" aria-label="The jars" className="flex flex-col gap-2">
          {JARS.map((step) => (
            <Button key={step} tone="plain" className="flex items-center gap-2" onClick={() => add(step)}>
              <PixelIcon name={STEPS[step].icon} scale={2} /> {STEPS[step].label}
            </Button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        {cocoaMode && <Button tone="plain" onClick={() => { toggleMarshmallow(); closePanel(); }}>Let the pan cool</Button>}
        <Button tone="plain" onClick={closePanel}>Leave it for now</Button>
      </div>
    </Dialog>
  );
}
