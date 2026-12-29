/** What each day is about. The last day is always the gathering, however many days there are. */
import type { Level } from "./content/types";

export const EVENT_IDS = ["snow", "mail", "carols", "busy", "eve"] as const;
export type EventId = (typeof EVENT_IDS)[number];

const BEFORE_EVE: EventId[] = ["snow", "mail", "carols", "busy"];

/** Null on a quiet day. `day` counts from 1. */
export function eventOn(level: Pick<Level, "days">, day: number): EventId | null {
  return day === level.days ? "eve" : (BEFORE_EVE[day - 1] ?? null);
}

/** Days when they are hard to catch, and somebody has to be asked: the busy one, or the last if there was no room for it. */
export const isHurried = (level: Level, day: number): boolean =>
  eventOn(level, day) === (level.days > EVENT_IDS.length - 1 ? "busy" : "eve");
