"use client";

import { useMemo, useState } from "react";
import { drawPaper, drawParcel, drawRibbon } from "@/game/art/wrapping";
import type { Grid } from "@/game/art/grid";
import type { Wrapping } from "@/lib/content/wrapping";
import { getLevel } from "@/lib/levels";
import { playSound } from "@/lib/sounds";
import { useGameStore } from "@/lib/store";
import { onTheTable } from "@/lib/wrapping";
import Button from "./Button";
import Dialog from "./Dialog";
import { PixelArt } from "./PixelArt";

function Choice({ title, options, chosen, draw, onChoose }: {
  title: string;
  options: Wrapping[];
  chosen: string;
  draw: (id: string) => Grid;
  onChoose: (id: string) => void;
}) {
  const pictures = useMemo(() => options.map(({ id }) => draw(id).cells), [options, draw]);
  const now = options.find(({ id }) => id === chosen);
  return (
    <section className="mt-3">
      <h3 className="font-pixel text-cocoa">{title}</h3>
      <div role="radiogroup" aria-label={title} className="mt-1 flex flex-wrap gap-1.5">
        {options.map(({ id, name }, i) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={id === chosen}
            aria-label={name}
            title={name}
            onClick={() => {
              playSound("rustle");
              onChoose(id);
            }}
            className={`flex h-11 min-w-12 items-center justify-center rounded-xl border-2 px-1 ${id === chosen ? "border-cranberry bg-lantern/40" : "border-cocoa/25 bg-[#fffaf0] hover:border-cocoa"}`}
          >
            <PixelArt rows={pictures[i]} scale={2} />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-1 min-h-10 text-sm leading-snug"><span className="font-bold text-cocoa">{now?.name}.</span> {now?.line}</p>
    </section>
  );
}

export default function WrappingTable() {
  const run = useGameStore((state) => state.run);
  const giveGift = useGameStore((state) => state.giveGift);
  const closePanel = useGameStore((state) => state.closePanel);
  const table = useMemo(() => run && onTheTable(run), [run]);
  const [paper, setPaper] = useState(table?.papers[0].id ?? "");
  const [ribbon, setRibbon] = useState(table?.ribbons[0].id ?? "");
  const parcel = useMemo(() => paper && ribbon ? drawParcel(paper, ribbon).cells : null, [paper, ribbon]);
  if (!run?.gift || !table || !parcel) return null;
  const level = getLevel(run.levelId);
  const gift = level.gifts.find(({ id }) => id === run.gift?.id);

  return (
    <Dialog label="The wrapping table" onClose={closePanel} className="max-w-md">
      <div className="flex items-center gap-4">
        <div role="img" aria-label="The present so far" className="shrink-0 rounded-2xl border-4 border-cocoa bg-dusk p-2"><PixelArt rows={parcel} scale={3} /></div>
        <div>
          <h2 className="font-pixel text-2xl leading-tight text-cocoa">The wrapping table</h2>
          <p className="mt-1 text-sm leading-snug">{gift?.name}, for {level.name}. What would they like to unwrap?</p>
        </div>
      </div>
      <Choice title="Paper" options={table.papers} chosen={paper} draw={drawPaper} onChoose={setPaper} />
      <Choice title="Ribbon" options={table.ribbons} chosen={ribbon} draw={drawRibbon} onChoose={setRibbon} />
      <div className="mt-3 flex gap-2">
        <Button className="flex-1" onClick={() => void giveGift({ paper, ribbon })}>Tie the bow and give it</Button>
        <Button tone="plain" onClick={closePanel}>Not yet</Button>
      </div>
    </Dialog>
  );
}
