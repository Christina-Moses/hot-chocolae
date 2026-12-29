/** The singers by the big tree, on the day of the carols. */
import { CAROLS } from "./content/events";
import { withTold } from "./eggs";
import { eventOn } from "./events";
import { getLevel } from "./levels";
import { gossipTopic } from "./offline";
import { makeProfile } from "./profile";
import { seededRandom } from "./random";
import type { Jotting, Run } from "./run";

/** They go in for soup at dusk. */
export const areSinging = (run: Run | null): boolean =>
  run !== null && !run.christmas && run.slot !== "evening" && eventOn(getLevel(run.levelId), run.day) === "carols";

/** Once a run, the singer in the middle hums something that is not in the song. */
export function hearCarols(run: Run, timesSoFar: number): { run: Run; message: string; jotting: Jotting | null } {
  const verse = { run, message: CAROLS[timesSoFar % CAROLS.length], jotting: null };
  if (run.heardCarols) return verse;
  const level = getLevel(run.levelId);
  const topic = gossipTopic(makeProfile(run.seed, level), run.told, seededRandom(run.seed ^ 0xca401));
  if (!topic) return verse;
  return {
    run: { ...withTold(run, topic.id), heardCarols: true },
    message: `The one in the green hat hums a verse, and then leans over about ${level.name}: “${topic.gossip}”`,
    jotting: { text: topic.gossip, source: "a carol singer", topicId: topic.id, isHerring: false },
  };
}
