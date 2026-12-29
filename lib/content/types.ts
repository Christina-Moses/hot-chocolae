import type { IconName } from "@/game/art/icons";
import type { PlaceId } from "@/game/map";

export type TimeSlot = "morning" | "midday" | "afternoon" | "evening";
export const TIME_SLOTS: readonly TimeSlot[] = ["morning", "midday", "afternoon", "evening"];

/** Something the target might reveal: a real interest or a red herring. */
export interface Topic {
  id: string;
  /** Reads naturally after "She loves" (interests) or "She" (herrings). */
  label: string;
  /** Words in the player's message that bring this up. Plurals are matched too. */
  keywords: string[];
  /** The player's way into this, which must not sound like fishing. */
  ask: string;
  /** How a villager would let it slip. Any of them may say it. */
  gossip: string;
  /** Written replies, in character. The first answers `follow`, or `ask` for a herring. */
  lines: string[];
  /** Said while unwrapping a gift that matches this. */
  reaction: string;
}

export interface Interest extends Topic {
  /** What somebody watching would notice. The snowman says these. */
  clue: string;
  /** Their answer to `ask`: a teaser that leaves something to pick up on. */
  opening: string;
  /** The question that picks up on it. */
  follow: string;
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

export interface ProloguePanel {
  /** These fade in one after another. */
  lines: string[];
  tip?: string;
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
  /** Told one panel at a time before the first day. */
  prologue: ProloguePanel[];
  /** What they say when you walk up. */
  arrival: string;
  /** What they do when handed the box, and when they work it out. */
  unwrapping: string;
  spilled: string;
  /** Where to find them: one row per day, in slot order. Null means out of sight at home. */
  schedule: Record<TimeSlot, PlaceId | null>[];
  /** Someone open, who now and then would rather say it another day. Never the first time they talk. */
  shy?: { chance: number; lines: string[] };
  /** Someone reserved, who warms up when you mention what they always order. */
  usual?: {
    order: string;
    /** Every one of these must be in the message. */
    mustMention: string[];
    reply: string;
    /** How they hold back until then. */
    guarded: string[];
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
