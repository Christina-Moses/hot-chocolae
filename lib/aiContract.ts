/** What the browser and the AI routes say to each other. Safe to import anywhere. */
import { z } from "zod";
import { PLACES, type PlaceId } from "@/game/map";
import { TIME_SLOTS } from "./content/types";

export const MESSAGE_MAX = 200;
export const NOTE_MAX = 160;
export const HISTORY_MAX = 8;

const seed = z.number().int().min(0).max(2 ** 32 - 1);
const level = z.string().max(40);

export const chatRequestSchema = z.object({
  seed,
  level,
  place: z.enum(PLACES.map((place) => place.id) as [PlaceId, ...PlaceId[]]),
  timeOfDay: z.enum(TIME_SLOTS),
  day: z.number().int().min(1).max(31),
  /** Earlier messages, oldest first. */
  history: z.array(z.object({ from: z.enum(["player", "target"]), text: z.string().max(800) })).max(HISTORY_MAX),
  message: z.string().trim().min(1).max(MESSAGE_MAX),
  /** Topics already in the journal. */
  known: z.array(z.string().max(40)).max(40),
  /** Whether this conversation has already turned up a hint. */
  hintedThisChat: z.boolean(),
  skating: z.boolean().default(false),
  warmedUp: z.boolean().default(false),
});
export type ChatRequest = z.input<typeof chatRequestSchema>;

export const chatReplySchema = z.object({
  reply: z.string().trim().min(1).max(800),
  directness: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  clue: z
    .object({ text: z.string(), interestId: z.string().nullable(), isHerring: z.boolean() })
    .nullable(),
  mood: z.enum(["happy", "neutral", "suspicious"]),
});

export const judgeRequestSchema = z.object({
  seed,
  level,
  giftId: z.string().max(40),
  note: z.string().max(NOTE_MAX),
});
export type JudgeRequest = z.input<typeof judgeRequestSchema>;

export const judgementSchema = z.object({
  reaction: z.string().trim().min(1).max(600),
  hearts: z.number().int().min(1).max(5),
  reason: z.string().trim().min(1).max(400),
});

/** "offline" asks the browser to answer with its own scripted engine. */
const orOffline = <T extends z.ZodType>(answer: T) =>
  z.discriminatedUnion("source", [
    z.object({ source: z.literal("ai"), answer }),
    z.object({ source: z.literal("offline") }),
  ]);
export const chatResponseSchema = orOffline(
  chatReplySchema.extend({
    clue: z.object({ text: z.string(), interestId: z.string(), isHerring: z.boolean() }).nullable(),
  }),
);
export const judgeResponseSchema = orOffline(judgementSchema);
