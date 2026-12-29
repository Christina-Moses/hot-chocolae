/** What each day is about. The last day is always the gathering, however many days there are. */
import type { Level } from "./content/types";

export const EVENT_IDS = ["snow", "mail", "carols", "busy", "eve"] as const;
export type EventId = (typeof EVENT_IDS)[number];

const BEFORE_EVE: EventId[] = ["snow", "mail", "carols", "busy"];

/** Null on a quiet day. `day` counts from 1. */
export function eventOn(level: Pick<Level, "days">, day: number): EventId | null {
  return day === level.days ? "eve" : (BEFORE_EVE[day - 1] ?? null);
}
