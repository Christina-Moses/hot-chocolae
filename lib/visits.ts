/** What a visit indoors allows, and what it costs. Walking about outside is always free. */
import { roomBehind } from "@/game/map";
import type { RoomId } from "@/game/rooms";
import { getLevel, isIn } from "./levels";
import type { Run } from "./run";
import { isPrivate } from "./things";

/** How many things can be looked at closely in one visit. */
export const LOOKS_PER_VISIT = 2;

/** Whether this door opens right now. Nobody else's home does while they are out. */
export const doorOpens = (room: RoomId, run: Run): boolean =>
  !isPrivate(room) || isIn(getLevel(run.levelId), run.day, run.slot);

/** Null outside, where nobody is counting. */
export const looksLeft = (run: Run): number | null => (run.visit ? LOOKS_PER_VISIT - run.visit.looked.length : null);

/** The player can come and go at home as they like. Only sleeping there takes time. */
const isFree = (room: RoomId) => room === "home";

/** Walking in. The moment passes when the player walks out again. */
export const walkIn = (run: Run, room: RoomId): Run => ({ ...run, visit: { room, looked: [], paid: run.christmas || isFree(room) } });

/** Whether using this door spends a moment. */
export function costsMoment(spotId: string, run: Run): boolean {
  const room = roomBehind(spotId, run.levelId);
  return !run.christmas && room !== undefined && !isFree(room) && doorOpens(room, run);
}
