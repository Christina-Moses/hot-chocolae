import type { Interest } from "./content/types";
import { getLevel } from "./levels";
import { gossipTopic } from "./offline";
import { makeProfile } from "./profile";
import { pick, type Random } from "./random";
import type { Save } from "./storage";
import type { Jotting, Run } from "./run";

export const EGGS = {
  tea: { name: "Hold the tea", effect: "Holding the teapot three times lowers the Spill mug by 30, once per run." },
  snowman: { name: "The snowman heard everything", effect: "On an evening, the snowman shares one real hint per run." },
  window: { name: "Peek through the window", effect: "Behind Mistelle’s cottage, an evening light gives one of her loves away." },
  mail: { name: "Mail mix-up", effect: "On day 2, a stray catalogue in the post office’s mix-up sack points out a red herring." },
  skate: { name: "Skate and chat", effect: "Three laps on the pond. If they’re nearby they join you, and Spill rises half as fast." },
  hypothetical: { name: "Hypothetically speaking", effect: "“If you were…” questions barely fill the Spill mug." },
  order: { name: "The usual", effect: "Mention Sécrétte’s exact café order and she warms up for the rest of the run." },
} as const;

export type EggId = keyof typeof EGGS;
export const EGG_IDS = Object.keys(EGGS) as EggId[];
export const EGG_TOTAL = EGG_IDS.length;

export const eggsFound = (save: Save): EggId[] => EGG_IDS.filter((id) => save.eggs.includes(id));

const TEA_RELIEF = 30;
const HOLDS_NEEDED = 3;
const MAIL_DAY = 2;

export interface Discovery {
  run: Run;
  /** What the player reads. */
  message: string;
  /** The part worth writing down. */
  jotting?: Jotting;
  egg?: EggId;
}

export const withTold = (run: Run, id: string): Run => (run.told.includes(id) ? run : { ...run, told: [...run.told, id] });

/** A real interest the player has not heard about yet, in words they can write down as shown. */
function realHint(run: Run, source: string, describe: (topic: Interest) => string, random: Random) {
  const topic = gossipTopic(makeProfile(run.seed, getLevel(run.levelId)), run.told, random);
  if (!topic) return null;
  const text = describe(topic);
  const jotting: Jotting = { text, source, topicId: topic.id, isHerring: false };
  return { text, jotting, run: withTold(run, topic.id) };
}

function holdTeapot(run: Run, holds: number): Discovery {
  if (run.eggs.includes("tea")) return { run, message: "It’s only a teapot now. You gave it a good long hold." };
  if (holds < HOLDS_NEEDED) {
    return { run, message: holds === 1 ? "Still warm. You hold it for a moment." : "You hold it a little longer. Something settles." };
  }
  return {
    run: { ...run, spill: Math.max(0, run.spill - TEA_RELIEF) },
    message: "You held the tea. Whatever you nearly said, you didn’t. The Spill mug drains a little.",
    egg: "tea",
  };
}

function greetSnowman(run: Run, random: Random): Discovery {
  if (run.eggs.includes("snowman")) return { run, message: "He’s told you everything he knows. He looks lighter for it." };
  if (run.christmas || run.slot !== "evening") {
    return { run, message: "He has a very good listening face. People must tell him things all day." };
  }
  const { name } = getLevel(run.levelId);
  const found = realHint(run, "the snowman", (topic) => topic.clue, random);
  if (!found) return { run, message: `He overheard ${name} today, but you already know all of it.`, egg: "snowman" };
  return { run: found.run, message: `The snowman heard everything. About ${name}: ${found.text}`, jotting: found.jotting, egg: "snowman" };
}

function peekThroughWindow(run: Run, random: Random): Discovery {
  if (run.levelId !== "mistelle") return { run, message: "The blind is down, and perfectly level. You feel politely told off." };
  if (run.christmas || run.slot !== "evening") return { run, message: "The curtains are open, but it’s too bright out to see in." };
  if (run.eggs.includes("window")) return { run, message: "One peek is curious. Two is a bit much." };
  const found = realHint(
    run,
    "the back window",
    (topic) => `Past the frost on the glass, a whole corner of the room is given over to ${topic.label}.`,
    random,
  );
  if (!found) return { run, message: "A cosy, cluttered room. Nothing in it surprises you any more.", egg: "window" };
  return { run: found.run, message: found.text, jotting: found.jotting, egg: "window" };
}

/** The mailbox outside only points the way. */
const openMailbox = (run: Run): Discovery => ({
  run,
  message: !run.christmas && run.day === MAIL_DAY
    ? "Empty, apart from a note: “Bit of a mix-up in the sorting! Come in and see. Wren.”"
    : "Nothing inside but a little snow.",
});

function checkMail(run: Run, random: Random): Discovery {
  if (run.christmas || run.day !== MAIL_DAY) return { run, message: "Post that lost its way goes in here. Today, every last letter knows where it’s going." };
  if (run.eggs.includes("mail")) return { run, message: "You put the catalogue back. You were never here." };
  const level = getLevel(run.levelId);
  const { herrings } = makeProfile(run.seed, level);
  const solved = (id: string) => run.notes.some((note) => note.topicId === id && note.mark === "herring");
  const unsolved = herrings.filter((herring) => !solved(herring.id));
  const herring = pick(unsolved.length ? unsolved : herrings, random);
  // Anything already written about it is sorted for you.
  const written = run.notes.some((note) => note.topicId === herring.id);
  const page = `Not this. ${level.name} ${herring.label}.`;
  return {
    run: {
      ...withTold(run, herring.id),
      notes: run.notes.map((note) => (note.topicId === herring.id ? { ...note, mark: "herring" as const } : note)),
      stickers: run.stickers.map((sticker) => (sticker.topicId === herring.id ? { ...sticker, sort: "has" as const } : sticker)),
    },
    message: `A gift catalogue, put in the wrong box. One page is crossed out: “${page}”${written ? " You mark your note as a herring." : ""}`,
    jotting: { text: page, source: "a stray catalogue", topicId: herring.id, isHerring: true, mark: "herring" },
    egg: "mail",
  };
}

/** What happens at a secret spot, or null when the place has no secret. */
export function explore(spotId: string, run: Run, timesInARow: number, random: Random): Discovery | null {
  switch (spotId) {
    case "teapot": return holdTeapot(run, timesInARow);
    case "snowman": return greetSnowman(run, random);
    case "window": return peekThroughWindow(run, random);
    case "mailbox": return openMailbox(run);
    case "mailsack": return checkMail(run, random);
    default: return null;
  }
}
