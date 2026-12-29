/**
 * The three replies offered in every conversation: a natural one that leads to
 * something real, a misleading one, and one that is far too direct. All of it is
 * written, so it plays the same with or without the AI.
 */
import type { PlaceId } from "@/game/map";
import { CATCH_UP, LINGER, NO_RUSH, PATIENT, PICK_UP, PLACE_TALK, SWERVE } from "./content/choices";
import type { Interest, Level, Topic } from "./content/types";
import { scoreDirectness, type ChatReply } from "./offline";
import type { Profile } from "./profile";
import { pick, sample, type Random } from "./random";

/** A subject they have opened but not explained yet. It carries over between conversations. */
export interface Thread {
  topicId: string;
  /** Someone reserved has been asked once, and held back. */
  heldBack: boolean;
  /** They would rather not go on with it in this conversation. */
  resting?: boolean;
}

type Move =
  | { type: "usual" | "direct" | "catchUp" }
  | { type: "open" | "holdBack" | "reveal" | "linger" | "herring" | "notTheirs"; topicId: string };

export interface Choice {
  text: string;
  move: Move;
}

export interface GuideContext {
  level: Level;
  profile: Profile;
  place: PlaceId;
  known: readonly string[];
  /** Everything said this run, by either side. */
  heard: readonly string[];
  thread: Thread | null;
  /** The topic whose real hint came out in this conversation. One is enough. */
  revealed: string | null;
  isFirst: boolean;
  readMenu: boolean;
  warmedUp: boolean;
  random: Random;
}

function holdsBack({ level, warmedUp, known, random }: GuideContext): boolean {
  if (level.usual) return !warmedUp;
  return level.shy !== undefined && known.length > 0 && random() < level.shy.chance;
}

/** Prefers something that has not been said yet. */
function fresh(lines: readonly string[], { heard, random }: GuideContext): string {
  const unsaid = lines.filter((line) => !heard.some((said) => said.includes(line)));
  return pick(unsaid.length ? unsaid : lines, random);
}

function naturalChoice(context: GuideContext): Choice {
  const { level, profile, place, known, thread, revealed, isFirst, readMenu, random } = context;
  if (level.usual && readMenu && !context.warmedUp) {
    return { text: `${level.usual.order}. Did I get that right?`, move: { type: "usual" } };
  }
  if (revealed) return { text: fresh(LINGER, context), move: { type: "linger", topicId: revealed } };

  const open = profile.interests.find((topic) => topic.id === thread?.topicId && !known.includes(topic.id));
  if (open) {
    if (thread?.resting && !isFirst) return { text: fresh(NO_RUSH, context), move: { type: "catchUp" } };
    if (thread?.heldBack && !isFirst) return { text: fresh(PATIENT, context), move: { type: "reveal", topicId: open.id } };
    const text = isFirst ? `${fresh(PICK_UP, context)} ${open.follow}` : open.follow;
    const type = !thread?.heldBack && holdsBack(context) ? "holdBack" : "reveal";
    return { text, move: { type, topicId: open.id } };
  }

  // The place they are in comes to mind first.
  const untold = profile.interests.filter((topic) => !known.includes(topic.id));
  if (!untold.length) return { text: fresh(CATCH_UP, context), move: { type: "catchUp" } };
  const nearby = untold.filter((topic) => topic.places.includes(place));
  const topic = pick(nearby.length ? nearby : untold, random);
  const text = isFirst ? `${fresh(PLACE_TALK[place].leads, context)} ${topic.ask}` : topic.ask;
  return { text, move: { type: "open", topicId: topic.id } };
}

function misleadingChoice(context: GuideContext): Choice {
  const { level, profile, place, known, isFirst, random } = context;
  const herrings = profile.herrings.filter((topic) => !known.includes(topic.id));
  // With both herrings found, they lead to things that were never this person's at all.
  const others = level.interests.filter((topic) => !profile.interests.includes(topic));
  const unasked = others.filter((topic) => !context.heard.some((said) => said.includes(topic.ask)));
  const topic: Topic = pick(herrings.length ? herrings : unasked.length ? unasked : others, random);
  const lead = isFirst ? PLACE_TALK[place].leads : SWERVE;
  return {
    text: `${fresh(lead, context)} ${topic.ask}`,
    move: { type: herrings.length ? "herring" : "notTheirs", topicId: topic.id },
  };
}

export function makeChoices(context: GuideContext): Choice[] {
  const natural = naturalChoice(context);
  let misleading = misleadingChoice(context);
  // Both arriving with the same remark would look odd side by side.
  for (let i = 0; i < 8 && natural.text.split(". ")[0] === misleading.text.split(". ")[0]; i++) {
    misleading = misleadingChoice(context);
  }
  const direct: Choice = { text: fresh(PLACE_TALK[context.place].direct, context), move: { type: "direct" } };
  return sample([natural, misleading, direct], 3, context.random);
}

export interface GuidedReply extends ChatReply {
  thread: Thread | null;
  warmedUp: boolean;
  revealed: string | null;
}

/** What they say to one of the offered replies. */
export function answerChoice({ text, move }: Choice, context: GuideContext): GuidedReply {
  const { level, profile, warmedUp, revealed, random } = context;
  // A new conversation is a new chance to ask.
  const thread = context.thread && context.isFirst ? { ...context.thread, resting: false } : context.thread;
  // A hypothetical is a small risk. Anything else, apart from asking outright, is free.
  const careful = scoreDirectness(text) === 1 ? 1 : 0;
  const base: GuidedReply = { reply: "", directness: careful, clue: null, mood: "happy", thread, warmedUp, revealed };
  const interest = (id: string): Interest => {
    const topic = level.interests.find((t) => t.id === id);
    if (!topic) throw new Error(`Unknown topic "${id}"`);
    return topic;
  };

  /** More about something they have already told you. */
  const about = (topic: Interest): GuidedReply => {
    const reply = fresh(topic.lines, context);
    return { ...base, reply, clue: { text: reply, interestId: topic.id, isHerring: false } };
  };

  switch (move.type) {
    case "usual":
      return { ...base, reply: level.usual?.reply ?? "", warmedUp: true, directness: 0 };
    case "direct":
      return { ...base, reply: fresh(level.deflections, context), directness: 3, mood: "suspicious" };
    case "open":
      return { ...base, reply: interest(move.topicId).opening, thread: { topicId: move.topicId, heldBack: false } };
    case "holdBack":
      return {
        ...base,
        reply: fresh(level.usual?.guarded ?? level.shy?.lines ?? [], context),
        mood: "neutral",
        thread: { topicId: move.topicId, heldBack: true, resting: level.shy !== undefined },
      };
    case "reveal": {
      const { lines } = interest(move.topicId);
      const reply = warmedUp ? `${lines[0]} ${lines[1]}` : lines[0];
      return {
        ...base,
        reply,
        clue: { text: reply, interestId: move.topicId, isHerring: false },
        thread: null,
        revealed: move.topicId,
      };
    }
    case "linger":
      return about(interest(move.topicId));
    case "herring": {
      const topic = profile.herrings.find((t) => t.id === move.topicId);
      const reply = topic?.lines[0] ?? "";
      return { ...base, reply, clue: { text: reply, interestId: move.topicId, isHerring: true } };
    }
    case "notTheirs":
      return {
        ...base,
        reply: fresh(level.notMyThing, context).replace("{topic}", interest(move.topicId).label),
        mood: "neutral",
      };
    case "catchUp": {
      // Never something they have just decided to keep for later.
      const known = profile.interests.filter((topic) => context.known.includes(topic.id) && topic.lines.some((line) => !context.heard.some((said) => said.includes(line))));
      if (known.length) return about(pick(known, random));
      const smallTalk = warmedUp && level.usual ? level.usual.smallTalk : level.smallTalk;
      return { ...base, reply: fresh(smallTalk, context) };
    }
  }
}
