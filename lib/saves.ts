/** The three save slots, and the codes that carry a game to another device. */
import { z } from "zod";
import * as choices from "./content/choices";
import { getLevel } from "./levels";
import { runSchema, type Run } from "./run";
import { progressSchema, type Progress } from "./storage";

const KEY = "hot-chocolae-games";
export const SAVE_SLOTS = 3;

const gameSchema = z.object({ run: runSchema, savedAt: z.number() });
export type SavedGame = z.infer<typeof gameSchema>;
export type Games = (SavedGame | null)[];

export const NO_GAMES: Games = Array<null>(SAVE_SLOTS).fill(null);

export function loadGames(): Games {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!Array.isArray(stored)) return NO_GAMES;
    // One damaged slot must not take the others with it.
    return NO_GAMES.map((_, i) => gameSchema.safeParse(stored[i]).data ?? null);
  } catch {
    return NO_GAMES;
  }
}

/** Changes one slot, and returns all three as they are now. */
export function writeGame(at: number, game: SavedGame | null): Games {
  // Read again first: another tab may have saved in the meantime.
  const games = loadGames().map((saved, i) => (i === at ? game : saved));
  try {
    localStorage.setItem(KEY, JSON.stringify(games));
  } catch {
    // Private browsing or a full disk. The game goes on, unsaved.
  }
  return games;
}

export function clearGames(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing could have been saved either.
  }
}

/** The slot played most recently, or null when all are empty. */
export function latestGame(games: Games): number | null {
  const order = games.flatMap((game, i) => (game ? [{ i, savedAt: game.savedAt }] : []));
  return order.sort((a, b) => b.savedAt - a.savedAt)[0]?.i ?? null;
}

// -------------------------------------------------------------- save codes

const PREFIX = "COCOA1-";
/** Far more than any real game needs. */
const CODE_MAX = 40_000;
const TEXT_MAX = 400_000;

/**
 * Lines already heard are remembered so they are not repeated. Written out they
 * would make a code enormous, so it carries a short fingerprint of each instead.
 * This also leaves out anything the player typed.
 */
const fingerprint = (line: string) => {
  let hash = 0x811c9dc5;
  for (const letter of line) hash = Math.imul(hash ^ (letter.codePointAt(0) ?? 0), 0x01000193) >>> 0;
  return hash.toString(36).slice(-4);
};

function writtenLines(levelId: string): string[] {
  const lines: string[] = [];
  const collect = (value: unknown) => {
    if (typeof value === "string") {
      if (value.includes(" ")) lines.push(value);
    } else if (value && typeof value === "object") Object.values(value).forEach(collect);
  };
  collect(getLevel(levelId));
  collect({ ...choices });
  return lines;
}

const codeSchema = z.object({
  progress: progressSchema,
  run: z.record(z.string(), z.unknown()).nullable(),
  heard: z.string().max(20_000),
});

export interface SaveCode {
  progress: Progress;
  run: Run | null;
}

async function pipe(bytes: Uint8Array<ArrayBuffer>, through: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const reader = new Blob([bytes]).stream().pipeThrough(through).getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > TEXT_MAX) throw new Error("Too long to be a save");
    parts.push(value);
  }
  const whole = new Uint8Array(size);
  parts.reduce((at, part) => (whole.set(part, at), at + part.length), 0);
  return whole;
}

export async function writeCode({ progress, run }: SaveCode): Promise<string> {
  const heard = run
    ? writtenLines(run.levelId).filter((line) => run.heard.some((said) => said.includes(line))).map(fingerprint).join(" ")
    : "";
  const text = JSON.stringify({ progress, run: run && { ...run, heard: [], history: [], gift: run.gift && { ...run.gift, note: "" } }, heard });
  const small = await pipe(new TextEncoder().encode(text), new CompressionStream("deflate"));
  const letters = btoa(Array.from(small, (byte) => String.fromCharCode(byte)).join(""));
  return PREFIX + letters.replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/** Null when the code is incomplete, mistyped or not a save code at all. */
export async function readCode(code: string): Promise<SaveCode | null> {
  // Messaging apps like to add line breaks.
  const tidy = code.replace(/\s+/g, "");
  if (!tidy.startsWith(PREFIX) || tidy.length > CODE_MAX) return null;
  try {
    const letters = atob(tidy.slice(PREFIX.length).replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(letters, (letter) => letter.charCodeAt(0));
    // The format has a checksum, so a mistyped letter is noticed here.
    const text = new TextDecoder().decode(await pipe(bytes, new DecompressionStream("deflate")));
    const { progress, run, heard } = codeSchema.parse(JSON.parse(text));
    if (!run) return { progress, run: null };
    const whole = runSchema.parse({ ...run, heard: [] });
    const known = new Set(heard.split(" "));
    return { progress, run: { ...whole, heard: writtenLines(whole.levelId).filter((line) => known.has(fingerprint(line))) } };
  } catch {
    return null;
  }
}
