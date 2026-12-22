import type { PlaceId } from "@/game/map";
import { MISTELLE } from "./content/mistelle";
import { SECRETTE } from "./content/secrette";
import type { Level, TimeSlot } from "./content/types";
import type { Save } from "./storage";

export const LEVELS: Record<string, Level> = { [MISTELLE.id]: MISTELLE, [SECRETTE.id]: SECRETTE };

export function getLevel(id: string): Level {
  const level = LEVELS[id];
  if (!level) throw new Error(`Unknown level "${id}"`);
  return level;
}

export function isUnlocked(level: Level, save: Save): boolean {
  const { unlock } = level;
  return !unlock || save.devUnlock || (save.best[unlock.levelId] ?? 0) >= unlock.hearts;
}

/** Where the target is right now, or null when they are at home. `day` counts from 1. */
export function targetPlace(level: Level, day: number, slot: TimeSlot): PlaceId | null {
  return level.schedule[(day - 1) % level.schedule.length][slot];
}

/** The last evening before Christmas, when the village gathers at the big tree. */
export function isChristmasEve(level: Level, day: number, slot: TimeSlot): boolean {
  return day === level.days && slot === "evening";
}

/** The village where it all happens. */
export const VILLAGE = "Marshmallow Hollow";

export const gold = (amount: number) => `${amount} gold`;
