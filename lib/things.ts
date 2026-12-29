/** Which belongings turn up where. The same run always deals the same ones on the same day. */
import { PERCHES } from "@/game/map";
import { ROOMS, type RoomId } from "@/game/rooms";
import { COAT_LINES, CROSSWORD_ANSWERS, DETAILS, PLAIN_ANSWER, PLAIN_COAT, TOPIC_THINGS, type Thing } from "./content/things";
import { SECRETTE } from "./content/secrette";
import type { Topic } from "./content/types";
import { getLevel, isIn } from "./levels";
import { makeProfile } from "./profile";
import { sample, seededRandom, type Random } from "./random";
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

export type Dealt = Pick<Run, "seed" | "levelId" | "day">;

/** Where Sécrétte works. Only there on her own level. */
const HER_PLACES = { crossword: "library-1", desk: "library-2", coat: "library-coat" };

const perchesIn = (room: RoomId) => (ROOMS[room].perches ?? []).map(({ id }) => id).filter((id) => id !== HER_PLACES.coat);
const PUBLIC_ROOMS: RoomId[] = ["cafe", "bookshop", "post", "library"];

/** How many evenings they have been in before this day. */
function eveningsIn({ levelId, day }: Dealt): number {
  let count = 0;
  for (let before = 1; before < day; before++) if (isIn(getLevel(levelId), before, "evening")) count++;
  return count;
}

/** The order in which topics come to light. The last real interest is never left lying about. */
export function tellingOrder(run: Dealt, random: Random = seededRandom(run.seed ^ 0x5e1f)): { loves: Topic[]; traps: Topic[] } {
  const { interests, herrings } = makeProfile(run.seed, getLevel(run.levelId));
  const loves = sample<Topic>(interests, interests.length, random);
  return { loves, traps: sample<Topic>(herrings, herrings.length, random) };
}

/** Her desk, her coat and the shared crossword: one says something real, one is a herring, and one says nothing. */
function herPlaces(real: PlacedThing, trap: PlacedThing, detail: PlacedThing, random: Random): [string, PlacedThing][] {
  const [desk, coat, crossword] = sample([real, trap, detail], 3, random);
  const answer = crossword.topicId ? CROSSWORD_ANSWERS[crossword.topicId] : PLAIN_ANSWER;
  return [
    [HER_PLACES.desk, desk],
    [HER_PLACES.coat, { ...coat, id: "herCoat", name: "Sécrétte’s coat", line: coat.topicId ? COAT_LINES[coat.topicId] : PLAIN_COAT }],
    [HER_PLACES.crossword, { ...crossword, id: "herCrossword", name: "A half-done crossword", line: `Everyone in the library does a little. One answer is in Sécrétte’s handwriting: ${answer}` }],
  ];
}

/**
 * No room ever holds more than one real interest at a time, so no visit can turn up
 * two. Their home puts a different one out on each evening they are in.
 */
function deal(run: Dealt): Map<string, PlacedThing> {
  const random = seededRandom(run.seed ^ 0x5e1f);
  const level = getLevel(run.levelId);
  const order = tellingOrder(run, random);
  const telling = (topics: Topic[], isHerring: boolean) =>
    topics.map(({ id }): PlacedThing => ({ ...TOPIC_THINGS[id], id, topicId: id, isHerring }));
  const loves = telling(order.loves, false);
  const traps = telling(order.traps, true);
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

  if (level.id === SECRETTE.id) {
    const taken = Object.values(HER_PLACES);
    const spare = perchesIn("library").flatMap((perch) => {
      const thing = placed.get(perch);
      return thing && !thing.topicId ? [thing] : [];
    });
    const left = perchesIn("library").find((perch) => !taken.includes(perch));
    for (const [perch, thing] of herPlaces(tagged(loves[2]), tagged(traps[0]), spare[0], random)) placed.set(perch, thing);
    if (left) placed.set(left, spare[1]);
  }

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
