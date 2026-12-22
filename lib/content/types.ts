import type { IconName } from "@/game/art/icons";
import type { PlaceId } from "@/game/map";

export type TimeSlot = "morning" | "afternoon" | "evening";
export const TIME_SLOTS: readonly TimeSlot[] = ["morning", "afternoon", "evening"];

/** Something the target might reveal: a real interest or a red herring. */
export interface Topic {
  id: string;
  /** Reads naturally after "She loves" (interests) or "She" (herrings). */
  label: string;
  /** Words in the player's message that bring this up. Plurals are matched too. */
  keywords: string[];
  /** What the journal says once it comes up. A hint, never the answer. */
  clue: string;
  /** How a villager would let it slip. Interests only. */
  gossip?: string;
  /** Written replies, in character. */
  lines: string[];
  /** Said while unwrapping a gift that matches this. */
  reaction: string;
}

export interface Interest extends Topic {
  gossip: string;
  /** Places where this comes up by itself. */
  places: PlaceId[];
}

export interface Gift {
  id: string;
  name: string;
  /** Shorter names that would give it away too. */
  aka?: string[];
  detail: string;
  price: number;
  icon: IconName;
  interests: string[];
  /** The red herrings this gift walks straight into. */
  herrings: string[];
  generic?: boolean;
}

export interface Level {
  id: string;
  name: string;
  /** Texture name in the village, and the portrait. */
  sprite: string;
  relation: string;
  /** How they talk and behave, for the AI. */
  personality: string;
  days: number;
  budget: number;
  /** Multiplies every rise of the Spill meter. */
  spillRate: number;
  /** Multiplies how likely they are to let something slip. */
  openness: number;
  /** Locked until this result is earned. Left out for levels that start open. */
  unlock?: { levelId: string; hearts: number };
  /** Extra advice before the first day. */
  tip?: string;
  /** What they do when you walk up, when handed the box, and when they work it out. */
  arrival: string;
  unwrapping: string;
  spilled: string;
  /** Where to find them: one row per day, in slot order. Null means out of sight at home. */
  schedule: Record<TimeSlot, PlaceId | null>[];
  /** Someone reserved, who warms up when you mention what they always order. */
  usual?: {
    order: string;
    /** Every one of these must be in the message. */
    mustMention: string[];
    reply: string;
    /** Replaces their small talk from then on. */
    smallTalk: string[];
  };
  interests: Interest[];
  herrings: Topic[];
  gifts: Gift[];
  greetings: string[];
  smallTalk: string[];
  /** When asked outright about gifts. */
  deflections: string[];
  /** Said before answering a pointed question. */
  teases: string[];
  /** When asked about something they don't care for. "{topic}" is replaced. */
  notMyThing: string[];
  /** Unwrapping a generic gift, and one that matches nothing. */
  genericReaction: string;
  missReaction: string;
}
