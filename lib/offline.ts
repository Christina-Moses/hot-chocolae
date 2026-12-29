/**
 * The scripted engine. It plays the whole game without any network, and has the
 * same inputs and outputs as the AI routes.
 */
import type { PlaceId } from "@/game/map";
import type { Gift, Interest, Level, Topic } from "./content/types";
import { giftFit, type GiftFit, type Profile } from "./profile";
import { pick, sample, seededRandom, type Random } from "./random";

export type Directness = 0 | 1 | 2 | 3;
export type Mood = "happy" | "neutral" | "suspicious";

export interface Clue {
  /** Exactly what was said or seen. The journal keeps it word for word. */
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
const GOSSIP_SPILL = 15;
/** Hardly worth repeating. */
const VAGUE_SPILL = 5;

export function spillFor(directness: Directness, level: Level, skating = false): number {
  return Math.round(SPILL_BY_DIRECTNESS[directness] * level.spillRate * (skating ? 0.5 : 1));
}

/** Gossip travels. */
export const gossipSpill = (level: Level, isVague = false) => Math.round((isVague ? VAGUE_SPILL : GOSSIP_SPILL) * level.spillRate);

const SNOOP_SPILL = 12;

/** Being seen going through someone's things. */
export const snoopSpill = (level: Level) => Math.round(SNOOP_SPILL * level.spillRate);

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

/** How many of a topic's giveaway words turn up in a message. */
export function mentionCount(message: string, topic: Topic): number {
  const text = normalise(message);
  return topic.keywords.filter((word) => new RegExp(`\\b${word.replace("-", "[- ]")}(s|es)?\\b`).test(text)).length;
}

export const mentions = (message: string, topic: Topic) => mentionCount(message, topic) > 0;

const GREETING = /^\s*(hi+|hey+|hello+|yo|good (morning|afternoon|evening)|morning|evening)\b/;
/** Everyday questions that let them talk about their own life. */
const OPEN_QUESTION =
  /\?|\b(how|what|where|why|tell me|been up to|lately|weekend|today|yesterday|plans?|hobby|hobbies|free time|relax|busy|day)\b/;

/** How freely anyone talks once they have warmed up. */
const WARM_OPENNESS = 1.5;

/** Does this message get their usual order exactly right? */
export function namesUsual(message: string, level: Level): boolean {
  const text = normalise(message);
  return level.usual !== undefined && level.usual.mustMention.every((words) => text.includes(words));
}

export interface PlanContext {
  level: Level;
  profile: Profile;
  place: PlaceId;
  /** Topics already in the journal. */
  known: readonly string[];
  /** Whether this conversation has already turned up a hint. */
  hintedThisChat: boolean;
  /** Whether the player has won over someone reserved. */
  warmedUp: boolean;
  random: Random;
}

export interface ReplyPlan {
  directness: Directness;
  /** Topics from the profile that the player brought up. */
  raised: Topic[];
  /** The one new thing that may slip out unprompted, if any. */
  volunteer: Topic | null;
  isOpen: boolean;
}

/**
 * Decides what a reply may give away. Both the offline engine and the AI follow
 * this, so hints arrive at the same pace whichever one is talking.
 */
export function planReply(message: string, context: PlanContext): ReplyPlan {
  const { level, profile, place, known, hintedThisChat, warmedUp, random } = context;
  const directness = scoreDirectness(message);
  const isOpen = OPEN_QUESTION.test(normalise(message));
  if (directness === 3) return { directness, raised: [], volunteer: null, isOpen };

  const secrets: Topic[] = [...profile.interests, ...profile.herrings];
  const raised = secrets.filter((topic) => mentions(message, topic));
  const plan: ReplyPlan = { directness, raised, volunteer: null, isOpen };
  // At most one unprompted hint per conversation, so there is a reason to come back.
  if (raised.length || hintedThisChat) return plan;

  // Open and indirect questions get them talking about themselves, and the place
  // they are standing in comes to mind first.
  const untold = secrets.filter((topic) => !known.includes(topic.id));
  const nearby = profile.interests.filter((topic) => topic.places.includes(place) && untold.includes(topic));
  const chance = (directness > 0 ? 0.5 : isOpen ? 0.2 : 0) + (nearby.length ? 0.15 : 0);
  const willing = chance * (warmedUp ? WARM_OPENNESS : level.openness);
  if (untold.length && random() < willing) plan.volunteer = pick(nearby.length ? nearby : untold, random);
  return plan;
}

export interface ChatContext extends PlanContext {
  /** Lines already said this run, so they are not repeated while others remain. */
  heard: readonly string[];
  /** This is the message that won them over. */
  justWarmedUp: boolean;
}

export function offlineChat(message: string, context: ChatContext): ChatReply {
  const { level, profile, known, heard, warmedUp, justWarmedUp, random } = context;
  const say = (lines: readonly string[]) => {
    const fresh = lines.filter((line) => !heard.some((said) => said.includes(line)));
    return pick(fresh.length ? fresh : lines, random);
  };
  if (justWarmedUp && level.usual) {
    return { reply: level.usual.reply, directness: 0, clue: null, mood: "happy" };
  }

  const dud = level.interests.find((topic) => mentions(message, topic));
  const plan = planReply(message, context);
  const { directness, raised, isOpen } = plan;

  if (directness === 3) {
    return { reply: say(level.deflections), directness, clue: null, mood: "suspicious" };
  }

  const isNew = (topic: Topic) => !known.includes(topic.id);
  const tell = (topic: Topic): ChatReply => {
    let line = say(topic.lines);
    if (warmedUp) line = `${line} ${say(topic.lines.filter((other) => other !== line))}`;
    const reply = directness === 2 ? `${pick(level.teases, random)} ${line}` : line;
    return {
      reply,
      directness,
      clue: { text: reply, interestId: topic.id, isHerring: profile.herrings.includes(topic) },
      mood: directness === 2 ? "neutral" : "happy",
    };
  };

  // 1. The player brought something up.
  if (raised.length) return tell(raised.find(isNew) ?? pick(raised, random));
  if (dud) {
    const reply = say(level.notMyThing).replace("{topic}", dud.label);
    return { reply, directness, clue: null, mood: "neutral" };
  }

  // 2. Something new slips out.
  if (plan.volunteer) return tell(plan.volunteer);

  // 3. They say more about something you already know.
  const more = [...profile.interests, ...profile.herrings].filter(
    (topic) => !isNew(topic) && topic.lines.some((line) => !heard.some((said) => said.includes(line))),
  );
  if (more.length && (directness > 0 || isOpen) && random() < 0.5) return tell(pick(more, random));

  // 4. Just being cozy.
  const smallTalk = warmedUp && level.usual ? level.usual.smallTalk : level.smallTalk;
  const lines = GREETING.test(normalise(message)) ? level.greetings : smallTalk;
  return { reply: say(lines), directness, clue: null, mood: "happy" };
}

/**
 * What each villager has noticed this run, dealt out from the run's own seed: four
 * real interests and two herrings, with one herring in every three. Each has two
 * things of their own, then falls back on what the others know.
 */
export function villagerTopic(profile: Profile, seed: number, villager: number, told: readonly string[]): Topic | null {
  const random = seededRandom(seed ^ 0x60551b);
  const real = sample(profile.interests, profile.interests.length, random);
  const herrings = sample(profile.herrings, profile.herrings.length, random);
  const deal = (from: number) => sample<Topic>([...real.slice(from * 2, from * 2 + 2), herrings[from]], 3, random);
  const dealt = [...deal(0), ...deal(1)];
  const own = [dealt[villager % 3], dealt[(villager % 3) + 3]];
  return [...own, ...dealt].find((topic) => !told.includes(topic.id)) ?? null;
}

/** A real interest the player has not found, if any remain. */
export function gossipTopic(profile: Profile, known: readonly string[], random: Random): Interest | null {
  const untold = profile.interests.filter((interest) => !known.includes(interest.id));
  return untold.length ? pick(untold, random) : null;
}

// ------------------------------------------------------------------- judge

export const noteShowsListening = (profile: Profile, note: string) =>
  profile.interests.some((interest) => mentions(note, interest));

/** Applies the game's rules to a first impression of 1 to 5 hearts. */
export function settleHearts(base: number, fit: GiftFit, gift: Gift, noted: boolean): number {
  if (fit.trap) return 1;
  let hearts = base;
  if (fit.matches.length >= 2) hearts = Math.max(4, hearts);
  if (!fit.matches.length) hearts = Math.min(3, hearts);
  if (noted) hearts += 1;
  return Math.min(gift.generic ? 2 : 5, hearts);
}

export function judge(level: Level, profile: Profile, gift: Gift, note: string): Judgement {
  const fit = giftFit(profile, gift);
  const { matches, trap } = fit;
  const noted = noteShowsListening(profile, note);
  const hearts = settleHearts(Math.min(5, matches.length + 2), fit, gift, noted);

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
