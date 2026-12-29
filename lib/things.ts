/** Which belongings turn up where. The same run always deals the same ones. */
import type { RoomId } from "@/game/rooms";
import { DETAILS, TOPIC_THINGS, type Thing } from "./content/things";
import { getLevel } from "./levels";
import { makeProfile } from "./profile";
import { sample, seededRandom } from "./random";
import type { Run } from "./run";

/** Somewhere a small thing can sit. */
export interface Perch {
  id: string;
  /** The middle of the thing's base, and where the furniture under it stands. */
  x: number;
  y: number;
  on: number;
  /** Where the player stands to look. */
  standX: number;
  standY: number;
}

export interface PlacedThing extends Thing {
  /** Names its picture too. */
  id: string;
  topicId: string | null;
  isHerring: boolean;
}

/** The perches in Mistelle's cottage. Only she lives there, so they only matter on her level. */
const AT_HOME = ["home-1", "home-2", "home-3", "home-4", "home-5", "home-6"];

function deal(run: Pick<Run, "seed" | "levelId">): Map<string, PlacedThing> {
  const random = seededRandom(run.seed ^ 0x5e1f);
  const { interests, herrings } = makeProfile(run.seed, getLevel(run.levelId));
  const loves = sample(interests, interests.length, random).map((topic): PlacedThing => ({ ...TOPIC_THINGS[topic.id], id: topic.id, topicId: topic.id, isHerring: false }));
  const traps = sample(herrings, herrings.length, random).map((topic): PlacedThing => ({ ...TOPIC_THINGS[topic.id], id: topic.id, topicId: topic.id, isHerring: true }));
  const details = sample(Object.entries(DETAILS), Object.keys(DETAILS).length, random)
    .map(([id, thing]): PlacedThing => ({ ...thing, id, topicId: null, isHerring: false }));
  const placed = new Map<string, PlacedThing>();
  const lay = (perches: string[], telling: PlacedThing[]) => {
    const all = [...telling, ...details.splice(0, perches.length - telling.length)];
    sample(perches, perches.length, random).forEach((perch, i) => placed.set(perch, all[i]));
  };
  lay(AT_HOME, [loves[0], loves[1], traps[0]]);
  return placed;
}

let last: { seed: number; levelId: string; placed: Map<string, PlacedThing> } | null = null;

export function thingAt(run: Pick<Run, "seed" | "levelId">, perchId: string): PlacedThing | null {
  if (last?.seed !== run.seed || last.levelId !== run.levelId) {
    last = { seed: run.seed, levelId: run.levelId, placed: deal(run) };
  }
  return last.placed.get(perchId) ?? null;
}

/** Mistelle's own things, which she may not like people going through. */
export const isPrivate = (room: RoomId | null) => room === "mistelle";
