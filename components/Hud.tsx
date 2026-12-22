"use client";

import type { IconName } from "@/game/art/icons";
import { useGameStore, type TimeSlot } from "@/lib/store";
import PixelIcon from "./PixelIcon";

const SLOTS: { id: TimeSlot; label: string; icon: IconName }[] = [
  { id: "morning", label: "Morning", icon: "sun" },
  { id: "afternoon", label: "Afternoon", icon: "cloud" },
  { id: "evening", label: "Evening", icon: "moon" },
];

/** The frame of the HUD. The clock, meter and journal come to life in Phase 2. */
export default function Hud() {
  const day = useGameStore((state) => state.day);
  const timeSlot = useGameStore((state) => state.timeSlot);
  const spill = useGameStore((state) => state.spill);
  const hintCount = useGameStore((state) => state.hintCount);
  const now = SLOTS.findIndex((slot) => slot.id === timeSlot);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 font-pixel text-cream sm:p-4">
      <section aria-label="Day and time" className="panel-dusk flex items-center gap-3 px-3 py-2">
        <PixelIcon name={SLOTS[now].icon} />
        <div>
          <p className="text-lg leading-tight">Day {day}</p>
          <p className="text-sm leading-tight text-lantern">{SLOTS[now].label}</p>
        </div>
        <div aria-hidden className="flex flex-col gap-1">
          {SLOTS.map((slot, i) => (
            <span key={slot.id} className={`size-1.5 ${i === now ? "bg-lantern" : "bg-night"}`} />
          ))}
        </div>
      </section>

      <div className="flex flex-col items-end gap-2">
        <section aria-label="Spill meter" className="panel-dusk flex items-center gap-3 px-3 py-2">
          <PixelIcon name="mug" />
          <div>
            <p className="text-sm leading-tight">Spill</p>
            <div
              role="meter"
              aria-label="Spill"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={spill}
              className="mt-1 h-3 w-20 border-2 border-night bg-night sm:w-28"
            >
              <div className="h-full bg-cranberry" style={{ width: `${spill}%` }} />
            </div>
          </div>
        </section>
        <section aria-label="Journal" className="panel-dusk flex items-center gap-2 px-3 py-2 text-sm">
          <PixelIcon name="journal" scale={2} />
          {hintCount} {hintCount === 1 ? "hint" : "hints"}
        </section>
      </div>
    </div>
  );
}
