/**
 * The scripted engine. It plays the whole game without any network, and has the
 * same inputs and outputs the AI routes will have.
 */
import type { PlaceId } from "@/game/map";
import type { Gift, Interest, Level, Topic } from "./content/types";
import { giftFit, type Profile } from "./profile";
import { pick, type Random } from "./random";

export type Directness = 0 | 1 | 2 | 3;
export type Mood = "happy" | "neutral" | "suspicious";

export interface Clue {
  text: string;
  interestId: string;
  isHerring: boolean;
}

export interface ChatReply {
  reply: string;
  directness: Directness;
  clue: Clue | null;
  mood: Mood;
}

export interface Judgement {
  reaction: string;
  hearts: number;
  reason: string;
}

const SPILL_BY_DIRECTNESS: Record<Directness, number> = { 0: 0, 1: 4, 2: 14, 3: 35 };
/** Gossip travels. */
export const GOSSIP_SPILL = 15;

export function spillFor(directness: Directness, level: Level): number {
  return Math.round(SPILL_BY_DIRECTNESS[directness] * level.spillRate);
}

const normalise = (text: string) => text.toLowerCase().replace(/[’‘`]/g, "'");

// --------------------------------------------------------------- directness

const ABOUT_GIFTS = /\b(christmas|xmas|gifts?|presents?|wish ?lists?)\b/;
const HYPOTHETICAL = /\b(if you|imagine|would you rather|hypothetical(ly)?)\b/;
const WANTING = /\b(want(s|ed)?|wanna)\b/;
const LIKING = /\b(favou?rites?|likes?|loves?)\b/;
/** "I love your coat" or "it looks like snow" asks nothing about them. */
const NOT_ABOUT_THEM =
  /\b(i|we)( (really|just|also|do|would|don't))* (like|love|want)\b|\bi'd (like|love)\b|\b(looks?|feels?|sounds?|seems?|smells?|tastes?) like\b/g;

export function scoreDirectness(message: string): Directness {
  const text = normalise(message);
  if (ABOUT_GIFTS.test(text)) return 3;
  if (HYPOTHETICAL.test(text)) return 1;
  const aboutThem = text.replace(NOT_ABOUT_THEM, " ");
  if (WANTING.test(aboutThem)) return 3;
  if (LIKING.test(aboutThem)) return 2;
  return 0;
}

// -------------------------------------------------------------------- chat

export function mentions(message: string, topic: Topic): boolean {
  const words = topic.keywords.map((word) => word.replace("-", "[- ]")).join("|");
  return new RegExp(`\\b(${words})(s|es)?\\b`).test(normalise(message));
}

const GREETING = /^\s*(hi+|hey+|hello+|yo|good (morning|afternoon|evening)|morning|evening)\b/;
/** Everyday questions that let them talk about their own life. */
const OPEN_QUESTION =
  /\?|\b(how|what|where|why|tell me|been up to|lately|weekend|today|yesterday|plans?|hobby|hobbies|free time|relax|busy|day)\b/;

export interface ChatContext {
  level: Level;
  profile: Profile;
  place: PlaceId;
  /** Topics already in the journal. */
  known: readonly string[];
  /** Lines already said this run, so they are not repeated while others remain. */
  heard: readonly string[];
  /** Whether this conversation has already turned up a hint. */
  hintedThisChat: boolean;
  random: Random;
}

export function offlineChat(message: string, context: ChatContext): ChatReply {
  const { level, profile, place, known, heard, hintedThisChat, random } = context;
  const directness = scoreDirectness(message);
  const say = (lines: readonly string[]) => {
    const fresh = lines.filter((line) => !heard.some((said) => said.includes(line)));
    return pick(fresh.length ? fresh : lines, random);
  };

  if (directness === 3) {
    return { reply: say(level.deflections), directness, clue: null, mood: "suspicious" };
  }

  const isNew = (topic: Topic) => !known.includes(topic.id);
  const tell = (topic: Topic): ChatReply => {
    const line = say(topic.lines);
    return {
      reply: directness === 2 ? `${pick(level.teases, random)} ${line}` : line,
      directness,
      clue: { text: topic.clue, interestId: topic.id, isHerring: profile.herrings.includes(topic) },
      mood: directness === 2 ? "neutral" : "happy",
    };
  };

  // 1. The player brought something up.
  const secrets: Topic[] = [...profile.interests, ...profile.herrings];
  const raised = secrets.filter((topic) => mentions(message, topic));
  if (raised.length) return tell(raised.find(isNew) ?? pick(raised, random));

  const dud = level.interests.find((topic) => mentions(message, topic));
  if (dud) {
    const reply = say(level.notMyThing).replace("{topic}", dud.label);
    return { reply, directness, clue: null, mood: "neutral" };
  }

  // 2. An open or indirect question gets them talking about themselves, and the
  //    place they are standing in comes to mind first. Only one new thing slips
  //    out per conversation this way, so there is a reason to come back.
  const isOpen = OPEN_QUESTION.test(normalise(message));
  const untold = hintedThisChat ? [] : secrets.filter(isNew);
  const nearby = profile.interests.filter((topic) => topic.places.includes(place) && untold.includes(topic));
  const willing = (directness > 0 ? 0.5 : isOpen ? 0.2 : 0) + (nearby.length ? 0.15 : 0);
  if (untold.length && random() < willing) return tell(pick(nearby.length ? nearby : untold, random));

  // 3. Otherwise they may say more about something you already know.
  const more = secrets.filter(
    (topic) => !isNew(topic) && topic.lines.some((line) => !heard.some((said) => said.includes(line))),
  );
  if (more.length && (directness > 0 || isOpen) && random() < 0.5) return tell(pick(more, random));

  // 4. Just being cozy.
  const lines = GREETING.test(normalise(message)) ? level.greetings : level.smallTalk;
  return { reply: say(lines), directness, clue: null, mood: "happy" };
}

/** A villager lets slip a real interest the player has not found, if any remain. */
export function gossipTopic(profile: Profile, known: readonly string[], random: Random): Interest | null {
  const untold = profile.interests.filter((interest) => !known.includes(interest.id));
  return untold.length ? pick(untold, random) : null;
}

// ------------------------------------------------------------------- judge

export function judge(level: Level, profile: Profile, gift: Gift, note: string): Judgement {
  const { matches, trap } = giftFit(profile, gift);
  const noted = profile.interests.some((interest) => mentions(note, interest));

  let hearts = [2, 3, 4, 5][Math.min(matches.length, 3)];
  if (noted) hearts = Math.min(5, hearts + 1);
  if (gift.generic) hearts = Math.min(2, hearts);
  if (trap) hearts = 1;

  if (trap) {
    return { hearts, reaction: trap.reaction, reason: `${level.name} ${trap.label}. That one was a red herring.` };
  }
  const noteLine = noted ? " And your note showed you’d been listening." : "";
  if (gift.generic) {
    return {
      hearts,
      reaction: level.genericReaction,
      reason: "A kind thought, but it could have been for anyone.",
    };
  }
  if (!matches.length) {
    return { hearts, reaction: level.missReaction, reason: `A nice idea, just not a very ${level.name} one.${noteLine}` };
  }
  const loves = matches.map((interest) => interest.label);
  const list = loves.length > 1 ? `${loves.slice(0, -1).join(", ")} and ${loves.at(-1)}` : loves[0];
  return {
    hearts,
    reaction: matches[0].reaction,
    reason: `It fits ${list}.${matches.length === 1 ? " You caught one of the hints." : " You put the hints together."}${noteLine}`,
  };
}
