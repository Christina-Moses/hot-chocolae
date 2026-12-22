import { z } from "zod";

const KEY = "hot-chocolae";

const saveSchema = z.object({
  /** Most hearts earned, by level. */
  best: z.record(z.string(), z.number().int().min(1).max(5)),
  /** Easter eggs ever found. */
  eggs: z.array(z.string()),
  muted: z.boolean().default(true),
  /** Never ask the AI. */
  offlineOnly: z.boolean().default(false),
  /** The Cocoa Code's reward. */
  marshmallow: z.boolean().default(false),
  /** The Christmas Eve story has been read to the end once. */
  storySeen: z.boolean().default(false),
  /** Opens every level, for testing. */
  devUnlock: z.boolean().default(false),
});

export type Save = z.infer<typeof saveSchema>;
export const EMPTY_SAVE: Save = {
  best: {}, eggs: [], muted: true, offlineOnly: false, marshmallow: false, storySeen: false, devUnlock: false,
};

export function loadSave(): Save {
  try {
    const parsed = saveSchema.safeParse(JSON.parse(localStorage.getItem(KEY) ?? "null"));
    return parsed.success ? parsed.data : EMPTY_SAVE;
  } catch {
    return EMPTY_SAVE; // storage is blocked or damaged: play on without it
  }
}

export function writeSave(save: Save): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private browsing or a full disk. The score simply won't be remembered.
  }
}
