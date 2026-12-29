import { z } from "zod";
import { CATALOG_LIMIT, outfitKey, outfitSchema } from "./snowman";

const KEY = "hot-chocolae";

/** What is kept from one game to the next, and travels in a save code. */
export const progressSchema = z.object({
  /** Most hearts earned, by level. */
  best: z.record(z.string(), z.number().int().min(1).max(5)),
  /** Easter eggs ever found. */
  eggs: z.array(z.string()),
  /** Memories of Mistelle ever found. */
  memories: z.array(z.string()).default([]),
  /** The Cocoa Code's reward. */
  marshmallow: z.boolean().default(false),
  /** Torn pieces of Grandma's recipe, whether it has been cooked, and whether the last scene of all has been seen. */
  scraps: z.array(z.string().max(40)).max(20).default([]),
  recipe: z.boolean().default(false),
  midnight: z.boolean().default(false),
  /** Snowmen worth keeping, for every game. */
  catalog: z.array(outfitSchema).max(CATALOG_LIMIT).default([]).catch([]),
  /** The Christmas Eve story has been read to the end once. */
  storySeen: z.boolean().default(false),
});
export type Progress = z.infer<typeof progressSchema>;

const saveSchema = progressSchema.extend({
  /** Opens every level, for testing. */
  devUnlock: z.boolean().default(false),
});

export type Save = z.infer<typeof saveSchema>;
export const EMPTY_SAVE: Save = {
  best: {}, eggs: [], memories: [], marshmallow: false, scraps: [], recipe: false, midnight: false, catalog: [], storySeen: false, devUnlock: false,
};

export function loadSave(): Save {
  try {
    const parsed = saveSchema.safeParse(JSON.parse(localStorage.getItem(KEY) ?? "null"));
    return parsed.success ? parsed.data : EMPTY_SAVE;
  } catch {
    return EMPTY_SAVE; // storage is blocked or damaged: play on without it
  }
}

/** Brings progress from another device together with what is here. Nothing earned is lost. */
export function mergeProgress(save: Save, other: Progress): Save {
  const best = { ...save.best };
  for (const [level, hearts] of Object.entries(other.best)) best[level] = Math.max(best[level] ?? 0, hearts);
  return {
    ...save,
    best,
    eggs: [...new Set([...save.eggs, ...other.eggs])],
    memories: [...new Set([...save.memories, ...other.memories])],
    marshmallow: save.marshmallow || other.marshmallow,
    scraps: [...new Set([...save.scraps, ...other.scraps])],
    recipe: save.recipe || other.recipe,
    midnight: save.midnight || other.midnight,
    catalog: [...new Map([...save.catalog, ...other.catalog].map((outfit) => [outfitKey(outfit), outfit])).values()].slice(0, CATALOG_LIMIT),
    storySeen: save.storySeen || other.storySeen,
  };
}

export function writeSave(save: Save): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private browsing or a full disk. The score simply won't be remembered.
  }
}
