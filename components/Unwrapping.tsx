"use client";

import { useMemo, useState } from "react";
import { drawParcel } from "@/game/art/wrapping";
import { getLevel } from "@/lib/levels";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Hearts from "./Hearts";
import { PixelArt, PixelIcon, Portrait } from "./PixelArt";

export default function Unwrapping() {
  const run = useGameStore((state) => state.run);
  const outcome = useGameStore((state) => state.outcome);
  const showResults = useGameStore((state) => state.showResults);
  const wrap = useGameStore((state) => state.wrap);
  const parcel = useMemo(() => wrap && drawParcel(wrap.paper, wrap.ribbon).cells, [wrap]);
  const [open, setOpen] = useState(false);
  if (!run) return null;
  const level = getLevel(run.levelId);
  const gift = level.gifts.find((g) => g.id === outcome?.giftId);

  return (
    <section aria-label="Unwrapping" className="screen">
      <div className="flex w-full max-w-lg flex-col items-center text-center">
        <div><Portrait character={level.sprite} scale={8} /></div>
        {open && outcome && gift ? (
          <>
            <div className="pop-in mt-6"><PixelIcon name={gift.icon} scale={8} /></div>
            <p className="mt-2 font-pixel text-lantern">{gift.name}</p>
            <p aria-live="polite" className="panel-cream pop-in mt-4 px-5 py-4 text-lg text-night">{outcome.reaction}</p>
            <div className="mt-5"><Hearts count={outcome.hearts} scale={4} reveal /></div>
            <p className="mt-3 text-snow-shadow">{outcome.reason}</p>
            <Button autoFocus className="mt-5" onClick={showResults}>What were the hints?</Button>
          </>
        ) : (
          <>
            <div className="wobble mt-6">{parcel ? <PixelArt rows={parcel} scale={5} /> : <PixelIcon name="present" scale={8} />}</div>
            <p className="mt-5 text-lg">{level.unwrapping}</p>
            {/* The verdict may still be on its way. */}
            <Button autoFocus className="mt-5" aria-disabled={open} onClick={() => setOpen(true)}>
              {open ? "Undoing the ribbon…" : "Go on, open it"}
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
