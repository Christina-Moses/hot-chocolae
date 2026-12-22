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
  /** Where to find them: one row per day, in slot order. */
  schedule: Record<TimeSlot, PlaceId>[];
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
