/** The ice on the pond: it takes three jumps, and mends overnight. */
import type { Point } from "@/game/map";
import type { Run } from "./run";

/** Hairline crack, big crack, hole. */
export const BREAKS_AT = 3;

/** Where the ice was jumped on today, oldest first. */
export const cracksToday = (run: Run | null): Point[] => (run?.ice && run.ice.day === run.day ? run.ice.marks : []);

/** The hole, if there is one today. */
export const holeToday = (run: Run | null): Point | null => cracksToday(run)[BREAKS_AT - 1] ?? null;

/** Nobody walks into a hole they can see. */
export const isInHole = (hole: Point | null, x: number, y: number): boolean =>
  hole !== null && Math.hypot((x - hole.x) / 15, (y - 2 - hole.y) / 8) < 1;

/** Lands on the ice. The third time, it gives way, and only cocoa will help. */
export function landOnIce(run: Run, { x, y }: Point): Run {
  const marks = [...cracksToday(run), { x, y }].slice(0, BREAKS_AT);
  return { ...run, ice: { day: run.day, marks }, cold: run.cold || marks.length === BREAKS_AT };
}

/** What people say to somebody blue and dripping. Nobody will hear another word until there has been cocoa. */
export const SHIVERS: Record<string, string> = {
  mistelle: "“You’re BLUE! Properly blue! Café. Cocoa. Now! I’m not saying one more word until you’ve stopped dripping!”",
  secrette: "“You are dripping on my shoes. The café is that way. We can speak when you’re dry.”",
  bram: "“Good grief, you’re an icicle! Into the café with you, and don’t come out till you’re pink.”",
  pip: "“Did you fall IN? Was it COLD? Mum says you have to have cocoa straight away or your ears come off!”",
  wren: "“Oh no, no, no. Café first, talking after. I’ve seen parcels come out of a flood looking better.”",
  nutmeg: "“Look at the state of you! Cocoa, this minute. I’ll still be here when you’ve thawed.”",
  tobias: "“Pond, was it? Go and stand by something warm. The café’s closest.”",
  odette: "“Not near the books, please! The café has cocoa. And towels.”",
};
