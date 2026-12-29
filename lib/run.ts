/** One playthrough, from the first morning to Christmas. Checked when loaded, so a damaged save can never break the game. */
import { z } from "zod";
import { HISTORY_MAX, NOTE_MAX } from "./aiContract";
import { TIME_SLOTS } from "./content/types";
import { EGG_IDS, type EggId } from "./eggs";
import { ROOMS, type RoomId } from "@/game/rooms";
import { ITEM_IDS } from "./items";
import { LEVELS } from "./levels";
import { outfitSchema } from "./snowman";

/** Something that was said or seen, which the player may write down. */
const jottingSchema = z.object({
  /** Exactly as it was said or shown. */
  text: z.string().max(2000),
  source: z.string().max(60),
  /** What it gives away, if anything. The player only learns this at the end. */
  topicId: z.string().max(40).nullable(),
  isHerring: z.boolean(),
  /** Set when it comes already sorted. */
  mark: z.enum(["real", "herring"]).optional(),
});
export type Jotting = z.infer<typeof jottingSchema>;
export type Mark = NonNullable<Jotting["mark"]>;

const timeSlot = z.enum(TIME_SLOTS);

export const SORTS = ["loves", "has", "unsure"] as const;
export type Sort = (typeof SORTS)[number];

/** Something noticed: a sketch in the scrapbook, with a caption. */
const noticeSchema = jottingSchema.omit({ mark: true }).extend({
  /** Names its picture. */
  id: z.string().max(40),
  name: z.string().max(60),
});
export type Notice = z.infer<typeof noticeSchema>;

const stickerSchema = noticeSchema.extend({
  day: z.number().int().min(1).max(31),
  slot: timeSlot,
  sort: z.enum(SORTS).optional(),
});
export type Sticker = z.infer<typeof stickerSchema>;

/** A line in the journal. */
const noteSchema = jottingSchema.extend({ day: z.number().int().min(1).max(31), slot: timeSlot });
export type Note = z.infer<typeof noteSchema>;

const ids = z.array(z.string().max(40)).max(60);

export const runSchema = z
  .object({
    seed: z.number().int().min(0).max(2 ** 32 - 1),
    levelId: z.string().refine((id) => Object.hasOwn(LEVELS, id)),
    day: z.number().int().min(1),
    slot: timeSlot,
    christmas: z.boolean(),
    /** 0-100. The mug overflows at 100. */
    spill: z.number().min(0).max(99),
    /** Topics that have come up, whether or not they were written down. */
    told: ids,
    /** What the player chose to write down. */
    notes: z.array(noteSchema).max(300),
    /** Everything the player and the target have said to each other. */
    heard: z.array(z.string().max(2000)).max(2000),
    /** The latest messages, oldest first, so the AI remembers earlier chats. */
    history: z.array(z.object({ from: z.enum(["player", "target"]), text: z.string().max(800) })).max(HISTORY_MAX),
    /** A subject the target has opened but not explained yet. */
    thread: z.object({ topicId: z.string().max(40), heldBack: z.boolean(), resting: z.boolean().optional() }).nullable(),
    /** Villagers who have shared a hint, once for each. */
    gossiped: ids,
    /** Eggs found this run. Most only work once. */
    eggs: z.array(z.enum(EGG_IDS as [EggId, ...EggId[]])),
    /** Whether the café's menu board has been read. */
    readMenu: z.boolean(),
    /** Whether someone reserved has been won over. */
    warmedUp: z.boolean(),
    /** The player skated enough laps this moment. */
    skating: z.boolean(),
    /** What the player has noticed. */
    stickers: z.array(stickerSchema).max(60).default([]),
    /** What is in the player's pocket. */
    items: z.array(z.enum(ITEM_IDS)).default([]),
    /** Lamps, fires and the like that have been turned on. */
    switched: ids.default([]),
    /** The room the player is in, and what they have looked at closely there. */
    visit: z
      .object({
        room: z.custom<RoomId>((id) => typeof id === "string" && Object.hasOwn(ROOMS, id)),
        looked: ids,
        /** The moment this visit costs has already passed. */
        paid: z.boolean(),
      })
      .nullable()
      .default(null),
    /** How often the player has talked to each villager: on how many days, the last of them, and how many times. */
    talks: z.record(z.string().max(40), z.object({ days: z.number().int().min(1).max(31), last: z.number().int().min(1).max(31), times: z.number().int().min(1) })).default({}),
    /** The last day the player came across the target. */
    foundOn: z.number().int().min(0).default(0),
    /** The singers have given their hint away. */
    heardCarols: z.boolean().default(false),
    /** Where the pond has been jumped on, and on which day. It mends overnight. */
    ice: z.object({ day: z.number().int().min(1).max(31), marks: z.array(z.object({ x: z.number(), y: z.number() })).max(3) }).nullable().default(null),
    /** Fell in, and has not had any cocoa yet. */
    cold: z.boolean().default(false),
    /** What the player last dressed the snowman in, and when. */
    snowman: z.object({ day: z.number().int().min(1).max(31), outfit: outfitSchema }).nullable().default(null).catch(null),
    /** Bought on Christmas morning, and not given yet. */
    gift: z.object({ id: z.string().max(40), note: z.string().max(NOTE_MAX) }).nullable().default(null),
    /** Bram has mentioned his grandmother's cocoa. He only does it once. */
    heardOfRecipe: z.boolean().default(false),
    /** The marshmallow on the Spill mug has caught its one mistake. */
    lidSpent: z.boolean().default(false),
    /** The last day the player baked, and the cookies still in their pocket. */
    baked: z.number().int().min(0).default(0),
    cookies: z.number().int().min(0).max(99).default(0),
    /** Villagers who have been won over. */
    friends: ids.default([]),
    /** Postcards sent, and the day each was posted. They arrive the next morning. */
    postcards: z.array(z.object({ to: z.string().max(40), day: z.number().int().min(1).max(31) })).max(31).default([]),
    /** The last day the next table in the café gave something away. */
    overheard: z.number().int().min(0).default(0),
  })
  // A game saved when the level was longer carries on from its last day.
  .transform((run) => {
    const days = LEVELS[run.levelId]?.days ?? 1;
    return { ...run, day: run.christmas ? days + 1 : Math.min(run.day, days) };
  });

export type Run = z.infer<typeof runSchema>;

export const newRun = (levelId: string, seed: number): Run => ({
  seed,
  levelId,
  day: 1,
  slot: "morning",
  christmas: false,
  spill: 0,
  told: [],
  notes: [],
  heard: [],
  history: [],
  thread: null,
  gossiped: [],
  eggs: [],
  readMenu: false,
  warmedUp: false,
  skating: false,
  stickers: [],
  items: [],
  switched: [],
  visit: null,
  talks: {},
  foundOn: 0,
  heardCarols: false,
  ice: null,
  cold: false,
  snowman: null,
  gift: null,
  heardOfRecipe: false,
  lidSpent: false,
  baked: 0,
  cookies: 0,
  friends: [],
  postcards: [],
  overheard: 0,
});
