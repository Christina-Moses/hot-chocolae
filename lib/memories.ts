import { MEMORIES, REMEMBERED, type Memory } from "./content/memories";
import { MISTELLE } from "./content/mistelle";
import { withTold } from "./eggs";
import { getLevel } from "./levels";
import { gossipTopic } from "./offline";
import { makeProfile } from "./profile";
import { pick, seededRandom } from "./random";
import type { Jotting, Run } from "./run";
import type { Save } from "./storage";

export type MemoryId = keyof typeof MEMORIES;
export const MEMORY_IDS = Object.keys(MEMORIES) as MemoryId[];
export const MEMORY_TOTAL = MEMORY_IDS.length;

export const memoriesFound = (save: Save): MemoryId[] => MEMORY_IDS.filter((id) => save.memories.includes(id));

/** The memory still hidden at this spot. They are Mistelle's, so only her level has them, and each is found once. */
export function hiddenAt(spotId: string, run: Run, save: Save): (Memory & { id: MemoryId }) | null {
  if (run.levelId !== MISTELLE.id || run.christmas) return null;
  const id = MEMORY_IDS.find((one) => MEMORIES[one].spot === spotId && !save.memories.includes(one));
  return id ? { ...MEMORIES[id], id } : null;
}

/** Ends a memory with something she loves, preferring what the player has not heard about. */
export function remember(run: Run, id: MemoryId): { run: Run; jotting: Jotting } {
  const random = seededRandom(run.seed ^ MEMORY_IDS.indexOf(id));
  const profile = makeProfile(run.seed, getLevel(run.levelId));
  const topic = gossipTopic(profile, run.told, random) ?? pick(profile.interests, random);
  return {
    run: withTold(run, topic.id),
    jotting: { text: REMEMBERED[topic.id], source: `a memory: ${MEMORIES[id].title}`, topicId: topic.id, isHerring: false },
  };
}
