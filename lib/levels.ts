import type { PlaceId } from "@/game/map";
import { MISTELLE } from "./content/mistelle";
import type { Level, TimeSlot } from "./content/types";

export const LEVELS: Record<string, Level> = { [MISTELLE.id]: MISTELLE };

export function getLevel(id: string): Level {
  const level = LEVELS[id];
  if (!level) throw new Error(`Unknown level "${id}"`);
  return level;
}

/** Where the target is right now. `day` counts from 1. */
export function targetPlace(level: Level, day: number, slot: TimeSlot): PlaceId {
  return level.schedule[(day - 1) % level.schedule.length][slot];
}

/** The last evening before Christmas, when the village gathers at the big tree. */
export function isChristmasEve(level: Level, day: number, slot: TimeSlot): boolean {
  return day === level.days && slot === "evening";
}

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
