/** Which belongings turn up where. The same run always deals the same ones on the same day. */
import { PERCHES } from "@/game/map";
import { ROOMS, type RoomId } from "@/game/rooms";
import { DETAILS, TOPIC_THINGS, type Thing } from "./content/things";
import { SECRETTE } from "./content/secrette";
import type { Topic } from "./content/types";
import { getLevel, isIn } from "./levels";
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

/** Somebody's home, which they may not like people going through. */
export const isPrivate = (room: RoomId | null) => room === "mistelle" || room === "secrette";

type Dealt = Pick<Run, "seed" | "levelId" | "day">;

const perchesIn = (room: RoomId) => (ROOMS[room].perches ?? []).map(({ id }) => id);
const PUBLIC_ROOMS: RoomId[] = ["cafe", "bookshop", "post", "library"];

/** How many evenings they have been in before this day. */
function eveningsIn({ levelId, day }: Dealt): number {
  let count = 0;
  for (let before = 1; before < day; before++) if (isIn(getLevel(levelId), before, "evening")) count++;
  return count;
}

/**
 * No room ever holds more than one real interest at a time, so no visit can turn up
 * two. Their home puts a different one out on each evening they are in.
 */
function deal(run: Dealt): Map<string, PlacedThing> {
  const random = seededRandom(run.seed ^ 0x5e1f);
  const level = getLevel(run.levelId);
  const { interests, herrings } = makeProfile(run.seed, level);
  const telling = (topics: Topic[], isHerring: boolean) =>
    sample(topics, topics.length, random).map(({ id }): PlacedThing => ({ ...TOPIC_THINGS[id], id, topicId: id, isHerring }));
  const loves = telling(interests, false);
  const traps = telling(herrings, true);
  const details = sample(Object.entries(DETAILS), Object.keys(DETAILS).length, random)
    .map(([id, thing]): PlacedThing => ({ ...thing, id, topicId: null, isHerring: false }));
  const placed = new Map<string, PlacedThing>();
  const lay = (perches: string[], things: PlacedThing[]) => perches.forEach((perch, i) => placed.set(perch, things[i]));

  // Around the village: one real interest and one herring, in different rooms. Everything has a name tag.
  // Sécrétte leaves hers where she works. The fourth interest is never lying about: somebody has to say it.
  const rooms = sample(PUBLIC_ROOMS, PUBLIC_ROOMS.length, random);
  const real = level.id === SECRETTE.id ? "library" : rooms[0];
  const trap = rooms.find((room) => room !== real) ?? rooms[1];
  const tagged = (thing: PlacedThing) => ({ ...thing, line: `${thing.line} The name tag says “${level.name}”.` });
  for (const room of PUBLIC_ROOMS) {
    const perches = sample(perchesIn(room), perchesIn(room).length, random);
    const things = room === real ? [loves[2]] : room === trap ? [traps[1]] : [];
    lay(perches, [...things, ...details.splice(0, perches.length - things.length)].map(tagged));
  }
  lay(PERCHES.map(({ id }) => id), details.splice(0, PERCHES.length).map(tagged));

  const turn = eveningsIn(run) % 2;
  const theirs = perchesIn(level.id === SECRETTE.id ? "secrette" : "mistelle");
  lay(sample(theirs, theirs.length, seededRandom(run.seed ^ (0x40e + turn))), [loves[turn], traps[0], ...details.splice(0, theirs.length - 2)]);
  return placed;
}

let last: (Dealt & { placed: Map<string, PlacedThing> }) | null = null;

export function thingAt(run: Dealt, perchId: string): PlacedThing | null {
  const { seed, levelId, day } = run;
  if (last?.seed !== seed || last.levelId !== levelId || last.day !== day) last = { seed, levelId, day, placed: deal(run) };
  return last.placed.get(perchId) ?? null;
}
