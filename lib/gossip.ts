/** What the villagers know. Each keeps one of the run's six topics, and tells it a little more plainly each time. */
import { VAGUE, VILLAGER_TALK, type VillagerId } from "./content/villagers";
import type { Topic } from "./content/types";
import { isFriend } from "./friends";
import { getLevel } from "./levels";
import { makeProfile } from "./profile";
import { sample, seededRandom } from "./random";
import type { Jotting, Run } from "./run";

const IDS = Object.keys(VILLAGER_TALK) as VillagerId[];
export const HINTS_EACH = 3;
/** Days of chatting before somebody says more than the first thing that struck them. */
const DAYS_FOR_MORE = 2;

/** Nobody passes on gossip that has them in it. */
const isAbout = (id: VillagerId, topic: Topic) => `${topic.gossip} ${VAGUE[topic.id]}`.includes(NAMES[id]);

const NAMES: Record<VillagerId, string> = { bram: "Bram", pip: "Pip", wren: "Wren", nutmeg: "Granny Nutmeg", tobias: "Tobias", odette: "Odette" };

/** Whose topic is whose: four real interests and two herrings, dealt from the run's own seed. */
export function villagerSecrets({ seed, levelId }: Pick<Run, "seed" | "levelId">): Record<VillagerId, Topic> {
  const { interests, herrings } = makeProfile(seed, getLevel(levelId));
  const random = seededRandom(seed ^ 0x60551b);
  for (;;) {
    const dealt = sample<Topic>([...interests, ...herrings], IDS.length, random);
    if (IDS.every((id, i) => !isAbout(id, dealt[i]))) return Object.fromEntries(IDS.map((id, i) => [id, dealt[i]])) as Record<VillagerId, Topic>;
  }
}

/** How many of their three hints this villager has given. */
export const hintsGiven = (run: Run, id: string): number => run.gossiped.filter((one) => one === id).length;

/**
 * What it would take to hear more: nothing, another day, or being friends. Null once they have said it all.
 * In Cocoa mode (`freely`) everybody is one step more forthcoming.
 */
export function nextHint(run: Run, id: string, freely = false): "ready" | "another day" | "friends" | null {
  const given = hintsGiven(run, id);
  if (given >= HINTS_EACH) return null;
  if (given === 0 || isFriend(run, id)) return "ready";
  const knowsThem = (run.talks[id]?.days ?? 0) >= DAYS_FOR_MORE;
  if (given === 1) return knowsThem || freely ? "ready" : "another day";
  if (freely) return knowsThem ? "ready" : "another day";
  return "friends";
}

/** The next hint, word for word. */
export function hintFrom(run: Run, id: VillagerId): Omit<Jotting, "source"> & { topicId: string } {
  const level = getLevel(run.levelId);
  const topic = villagerSecrets(run)[id];
  const isHerring = makeProfile(run.seed, level).herrings.includes(topic);
  const { plainly } = VILLAGER_TALK[id];
  const plain = (isHerring ? plainly.herring : plainly.real).replace("{name}", level.name).replace("{topic}", topic.label);
  return { text: [VAGUE[topic.id], topic.gossip, plain][hintsGiven(run, id)], topicId: topic.id, isHerring };
}
