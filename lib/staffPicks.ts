/** The staff picks board in the bookshop. The same run always shows the same cards on the same day. */
import { VILLAGERS } from "@/game/map";
import { ROOMS } from "@/game/rooms";
import { TOPIC_PICKS, VILLAGER_PICKS, type Pick } from "./content/staffPicks";
import { getLevel } from "./levels";
import { sample, seededRandom } from "./random";
import type { Jotting } from "./run";
import { tellingOrder, thingAt, type Dealt } from "./things";

export const PICKS_SPOT = "picks";
const SOURCE = "the staff picks board";

const card = (name: string, [title, note]: Pick, topicId: string | null = null, isHerring = false): Jotting =>
  ({ text: `“${title}.” ${name} says, “${note}”`, source: SOURCE, topicId, isHerring });

/** Today's three cards. One is always from whoever the player is shopping for. */
export function staffPicks(run: Dealt): Jotting[] {
  const { loves, traps } = tellingOrder(run);
  const cycle = [loves[0], traps[0], loves[1], traps[1]];
  const turn = run.day + (run.seed % 4);
  // One visit never turns up two real clues, so the board gives way to anything left on the shelves.
  const shelved = (ROOMS.bookshop.perches ?? []).some(({ id }) => {
    const thing = thingAt(run, id);
    return thing?.topicId && !thing.isHerring;
  });
  const topic = shelved ? traps[turn % 2] : cycle[turn % 4];
  const random = seededRandom(run.seed ^ (0xb00c + run.day));
  const others = sample(Object.entries(VILLAGER_PICKS), 2, random).map(([id, picks]) => card(VILLAGERS.find((villager) => villager.id === id)?.name ?? id, picks[turn % picks.length]));
  const theirs = card(getLevel(run.levelId).name, TOPIC_PICKS[topic.id], topic.id, traps.includes(topic));
  return sample([theirs, ...others], 3, random);
}
