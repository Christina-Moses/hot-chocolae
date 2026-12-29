import type { Perch } from "@/lib/things";
import { PLACE_NAMES } from "@/lib/content/places";
import { TIME_SLOTS, type TimeSlot } from "@/lib/content/types";
import { SINGERS_ID } from "@/lib/singers";
import type { VillagerId } from "@/lib/content/villagers";
import type { RoomId } from "./rooms";

/**
 * The village layout. Pure data and geometry with no Phaser imports.
 * Unless a name says "tile", every number is in art pixels (before scaling).
 */
export const TILE = 16;
export const MAP_COLS = 30;
export const MAP_ROWS = 20;
export const WORLD_W = MAP_COLS * TILE;
export const WORLD_H = MAP_ROWS * TILE;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A standing sprite, anchored at the middle of its base. */
export interface Prop {
  texture: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** The part that blocks walking. */
  solid?: Rect;
  /** Big things turn see-through while the player is behind them. */
  fades?: boolean;
}

export type PlaceId =
  | "square" | "cafe" | "cottage" | "bookshop" | "pond" | "post" | "market" | "library";

export interface Spot {
  id: string;
  name: string;
  action: string;
  line: string;
  x: number;
  y: number;
  /** Where the bouncing arrow hovers. */
  arrowX: number;
  arrowY: number;
  /** A door, and the room behind it. */
  room?: RoomId;
  /** Somebody's belongings, by the perch they sit on. */
  perch?: string;
}

export interface Place extends Spot {
  id: PlaceId;
  /** Finishes "I saw her ..." */
  sighting: string;
}

export interface Villager extends Spot {
  id: VillagerId;
  texture: string;
  /** Where they may stroll. Kept clear of the spots that other things need. */
  roam?: Rect;
}

export interface Light {
  x: number;
  y: number;
  radius: number;
  strength: number;
}

// ---------------------------------------------------------------- ground

const PATHS_IN_TILES: Rect[] = [
  { x: 4, y: 6, w: 23, h: 2 }, // upper street
  { x: 11, y: 8, w: 8, h: 4 }, // town square
  { x: 4, y: 12, w: 23, h: 2 }, // lower street
  { x: 21, y: 8, w: 1, h: 4 }, // library lane
  { x: 8, y: 8, w: 1, h: 4 }, // post lane
  { x: 17, y: 14, w: 2, h: 3 }, // down to the market
  { x: 13, y: 17, w: 14, h: 1 }, // your doorstep and the market front
];

export function isPathTile(col: number, row: number): boolean {
  return PATHS_IN_TILES.some(
    (p) => col >= p.x && col < p.x + p.w && row >= p.y && row < p.y + p.h,
  );
}

export const POND = { x: 104, y: 257, rx: 52, ry: 27 };

/** Below 1 is ice. The wobble keeps the bank from looking like a perfect ellipse. */
export function pondDistance(x: number, y: number): number {
  const dx = (x - POND.x) / POND.rx;
  const dy = (y - POND.y) / POND.ry;
  const angle = Math.atan2(dy, dx);
  return Math.hypot(dx, dy) + 0.05 * Math.sin(angle * 3 + 1) + 0.03 * Math.sin(angle * 5);
}

// ----------------------------------------------------------------- props

function building(texture: string, col: number, row: number, cols: number, rows: number): Prop {
  const w = cols * TILE;
  const h = rows * TILE;
  const left = col * TILE;
  const top = row * TILE;
  return {
    texture,
    x: left + w / 2,
    y: top + h,
    w,
    h,
    // The top row is roof, so there is room to slip behind.
    solid: { x: left + 1, y: top + 18, w: w - 2, h: h - 19 },
    fades: true,
  };
}

export function prop(texture: string, x: number, y: number, w: number, h: number, base?: [number, number]): Prop {
  return {
    texture,
    x,
    y,
    w,
    h,
    solid: base && { x: x - base[0] / 2, y: y - base[1], w: base[0], h: base[1] },
  };
}

export const COTTAGE = building("cottage", 3, 3, 3, 3);
/** Where the player lives, just off the square. */
const HOME = building("home", 12, 14, 3, 3);
export const BIG_TREE: Prop = { ...prop("bigTree", 240, 190, 64, 80, [30, 12]), fades: true };

const LAMPS: [number, number][] = [
  [124, 142],
  [312, 94],
  [168, 142],
  [312, 142],
  [168, 188],
  [312, 188],
  [440, 100],
  [264, 262],
];

const BENCHES: [number, number][] = [[148, 236], [418, 108], [440, 214]];

/** Things get left on benches. */
export const PERCHES: Perch[] = BENCHES.map(([x, y], i) => ({ id: `bench-${i + 1}`, x, y: y - 7, on: y, standX: x, standY: y + 9 }));

function pines(): Prop[] {
  const spots: [number, number][] = [];
  // A forest rings the village. The offsets are fixed so it never changes between visits.
  for (let i = 0; i <= MAP_COLS; i++) {
    const wobble = (i * 7) % 5;
    spots.push([i * 16, 15 + wobble], [i * 16 + 8, 27 + ((i * 3) % 4)]);
    spots.push([i * 16 + 8, 309 + wobble], [i * 16, 322]);
  }
  for (let i = 2; i < MAP_ROWS; i++) {
    const wobble = (i * 5) % 6;
    spots.push([4 + wobble, i * 16], [15 + (wobble % 3), i * 16 + 9]);
    spots.push([476 - wobble, i * 16], [465 - (wobble % 3), i * 16 + 9]);
  }
  // A few strays inside.
  spots.push(
    [322, 60],
    [40, 134], [36, 226], [108, 160], [120, 172],
    [352, 164], [440, 240], [184, 276], [428, 74],
  );
  return spots.map(([x, y]) => prop("pine", x, y, 20, 28, [10, 5]));
}

export const PROPS: Prop[] = [
  COTTAGE,
  prop("balcony", 113, 95, 32, 24, [32, 14]),
  building("bakery", 8.5, 3, 3, 3),
  building("cafe", 12, 2, 5, 4),
  HOME,
  building("bookshop", 21, 3, 4, 3),
  building("postOffice", 3, 9, 3, 3),
  prop("mailbox", 106, 190, 16, 16, [10, 5]),
  building("library", 23, 8, 5, 4),
  BIG_TREE,
  prop("stallRed", 320, 270, 32, 32, [30, 14]),
  prop("stallGreen", 368, 270, 32, 32, [30, 14]),
  prop("stallBlue", 416, 270, 32, 32, [30, 14]),
  ...BENCHES.map(([x, y]) => prop("bench", x, y, 30, 18, [28, 8])),
  prop("snowman", 170, 242, 16, 20, [12, 6]),
  prop("sled", 297, 176, 16, 16, [14, 6]),
  ...LAMPS.map(([x, y]) => prop("lamp", x, y, 16, 32, [6, 4])),
  ...pines(),
];

// ------------------------------------------------------ people and places

export const PLAYER_START = { x: 240, y: 214 };

const villager = (id: VillagerId, name: string): Pick<Villager, "id" | "name" | "texture"> => ({ id, name, texture: id });

/** Everyone who lives here, apart from the people being shopped for. */
export const VILLAGERS = [
  villager("bram", "Old Bram"),
  villager("pip", "Pip"),
  villager("wren", "Wren"),
  villager("nutmeg", "Granny Nutmeg"),
  villager("tobias", "Tobias Wick"),
  villager("odette", "Odette"),
];

/** Stretches of the village where somebody can stroll without standing in anybody's way. */
const HAUNTS = {
  treeWest: { x: 178, y: 132, w: 40, h: 62 },
  treeEast: { x: 264, y: 132, w: 28, h: 62 },
  postLane: { x: 124, y: 198, w: 52, h: 20 },
  balcony: { x: 114, y: 112, w: 24, h: 12 },
  street: { x: 268, y: 104, w: 40, h: 18 },
  bookLane: { x: 388, y: 108, w: 12, h: 14 },
  libraryLane: { x: 326, y: 132, w: 16, h: 52 },
  marketPath: { x: 276, y: 228, w: 24, h: 32 },
  doorstep: { x: 240, y: 278, w: 40, h: 10 },
  marketEnd: { x: 400, y: 278, w: 36, h: 12 },
  postWest: { x: 34, y: 200, w: 18, h: 16 },
  pondside: { x: 157, y: 268, w: 15, h: 18 },
} satisfies Record<string, Rect>;
type Haunt = keyof typeof HAUNTS;

/** Where each of them is, moment by moment. After the last day here, the first comes round again. */
const ROUNDS: Record<VillagerId, [Haunt, Haunt, Haunt, Haunt][]> = {
  bram: [["treeWest", "balcony", "treeWest", "street"], ["balcony", "treeWest", "marketPath", "treeWest"], ["street", "doorstep", "balcony", "treeEast"]],
  pip: [["treeEast", "pondside", "marketPath", "treeEast"], ["pondside", "treeEast", "postLane", "doorstep"], ["marketPath", "treeEast", "pondside", "treeWest"]],
  wren: [["postLane", "libraryLane", "balcony", "postWest"], ["street", "postWest", "libraryLane", "balcony"], ["postLane", "bookLane", "marketEnd", "balcony"]],
  nutmeg: [["marketEnd", "treeWest", "marketEnd", "marketPath"], ["marketEnd", "marketPath", "treeWest", "marketEnd"], ["treeWest", "marketEnd", "marketPath", "doorstep"]],
  tobias: [["libraryLane", "street", "treeEast", "postLane"], ["treeEast", "libraryLane", "street", "libraryLane"], ["libraryLane", "postLane", "treeEast", "street"]],
  odette: [["bookLane", "marketEnd", "libraryLane", "bookLane"], ["libraryLane", "bookLane", "treeEast", "street"], ["bookLane", "street", "treeWest", "libraryLane"]],
};

export const PLACES: Place[] = [
  {
    id: "square", name: PLACE_NAMES.square, action: "Admire the tree",
    sighting: "by the big tree",
    line: "The lights blink on and off, never quite in time with each other.",
    x: 240, y: 197, arrowX: 240, arrowY: 166,
  },
  {
    id: "cafe", name: PLACE_NAMES.cafe, action: "Go in", room: "cafe",
    sighting: "outside the café",
    line: "",
    x: 232, y: 102, arrowX: 232, arrowY: 72,
  },
  {
    id: "cottage", name: PLACE_NAMES.cottage, action: "Knock", room: "mistelle",
    sighting: "at home, with the door on the latch",
    line: "No answer, and the door is locked. The balcony plants look like they’re doing their best.",
    x: 72, y: 102, arrowX: 72, arrowY: 74,
  },
  {
    id: "bookshop", name: PLACE_NAMES.bookshop, action: "Go in", room: "bookshop",
    sighting: "by the bookshop",
    line: "",
    x: 368, y: 102, arrowX: 368, arrowY: 74,
  },
  {
    id: "pond", name: PLACE_NAMES.pond, action: "Test the ice",
    sighting: "down by the pond",
    line: "It creaks politely, and holds.",
    x: 104, y: 230, arrowX: 104, arrowY: 250,
  },
  {
    id: "post", name: PLACE_NAMES.post, action: "Go in", room: "post",
    sighting: "near the post office",
    line: "",
    x: 72, y: 198, arrowX: 72, arrowY: 170,
  },
  {
    id: "market", name: PLACE_NAMES.market, action: "Browse",
    sighting: "poking around the market",
    line: "Ribbons, tins and tiny bells. Everything smells of oranges.",
    x: 368, y: 278, arrowX: 368, arrowY: 236,
  },
  {
    id: "library", name: PLACE_NAMES.library, action: "Go in", room: "library",
    sighting: "outside the library",
    line: "",
    x: 408, y: 198, arrowX: 408, arrowY: 168,
  },
];

/** The player's own front door. Nobody else is ever waiting there. */
const HOME_DOOR: Spot = { id: "home", name: PLACE_NAMES.home, action: "Go in", room: "home", line: "", x: 216, y: 278, arrowX: 216, arrowY: 246 };

/** Bram's, squeezed in between Balcony Row and the café. */
const BAKERY_DOOR: Spot = { id: "bakery", name: PLACE_NAMES.bakery, action: "Go in", room: "bakery", line: "", x: 160, y: 102, arrowX: 160, arrowY: 74 };

/** Doors where the person the player is shopping for is never waiting. */
const OTHER_DOORS = [HOME_DOOR, BAKERY_DOOR];

/** On Sécrétte's level, the cottage is her flat. */
const SECRETTE_PLACES: Place[] = PLACES.map((place) =>
  place.id === "cottage"
    ? { ...place, name: PLACE_NAMES.flat, room: "secrette", line: "No answer. A small card by the bell says, “One knock is enough. I will have heard it.”" }
    : place,
);

/** The places as they are on this level. */
export const placesOn = (levelId?: string): Place[] => (levelId === "secrette" ? SECRETTE_PLACES : PLACES);

/** The room behind a door, if that is what this is. */
export const roomBehind = (id: string, levelId?: string): RoomId | undefined =>
  [...OTHER_DOORS, ...placesOn(levelId)].find((spot) => spot.id === id)?.room;

/** Where the player steps out of a room. */
export function doorstepOf(room: RoomId): Point {
  const { x, y } = [...OTHER_DOORS, ...PLACES, ...SECRETTE_PLACES].find((spot) => spot.room === room) ?? PLAYER_START;
  return { x, y };
}

/** The parts of the village. The first that fits is the one. */
const AREAS: [string, Rect][] = [
  [PLACE_NAMES.pond, { x: 0, y: 220, w: 182, h: 100 }],
  [PLACE_NAMES.market, { x: 290, y: 228, w: 190, h: 92 }],
  ["Your Doorstep", { x: 182, y: 236, w: 108, h: 84 }],
  ["Baker’s Corner", { x: 130, y: 0, w: 56, h: 126 }],
  ["Behind the Café", { x: 160, y: 0, w: 160, h: 96 }],
  [PLACE_NAMES.square, { x: 160, y: 96, w: 164, h: 140 }],
  ["Balcony Row", { x: 0, y: 0, w: 160, h: 130 }],
  ["Post Lane", { x: 0, y: 130, w: 160, h: 90 }],
  ["Bookshop Lane", { x: 320, y: 0, w: 160, h: 130 }],
  ["Library Lane", { x: 320, y: 130, w: 160, h: 98 }],
];

export const areaAt = (x: number, y: number): string =>
  AREAS.find(([, area]) => x >= area.x && x < area.x + area.w && y >= area.y && y < area.y + area.h)?.[0] ?? PLACE_NAMES.square;

/** Places that keep something to themselves. What they do is in lib/eggs.ts. */
export const SECRET_SPOTS: Spot[] = [
  { id: "snowman", name: "Snowman", action: "Say hello", line: "", x: 170, y: 250, arrowX: 170, arrowY: 218 },
  { id: "mailbox", name: "Mailbox", action: "Check the post", line: "", x: 110, y: 196, arrowX: 106, arrowY: 170 },
  { id: "window", name: "Mistelle’s back window", action: "Peek in", line: "", x: 72, y: 60, arrowX: 72, arrowY: 40 },
];

const SECRETTE_SECRETS = SECRET_SPOTS.map((spot) => (spot.id === "window" ? { ...spot, name: "Sécrétte’s back window" } : spot));

/** Behind the café, where almost nobody goes. */
export const LETTER_SPOT: Spot = { id: "letter", name: "Something in the snow", action: "Pick it up", line: "", x: 252, y: 44, arrowX: 252, arrowY: 34 };

/** Three singers beside the big tree, and where to stand to hear them. */
export const SINGERS: { texture: string; x: number; y: number }[] = [
  { texture: "singerRed", x: 250, y: 203 }, { texture: "singerGold", x: 263, y: 205 }, { texture: "singerBlue", x: 276, y: 203 },
];
export const SINGERS_SPOT: Spot = { id: SINGERS_ID, name: "The carol singers", action: "Listen", line: "", x: 263, y: 215, arrowX: 263, arrowY: 182 };

/** Two scraps of paper out in the snow, until they are picked up. */
export const SCRAP_SPOTS: Spot[] = [
  { id: "under-tree", name: "Something under the tree", action: "Pick it up", line: "", x: 224, y: 197, arrowX: 222, arrowY: 180 },
  { id: "behind-snowman", name: "Behind the snowman", action: "Look down", line: "", x: 170, y: 234, arrowX: 170, arrowY: 212 },
];

/** Where the target stands when they are at each place. */
export const TARGET_STANDS: Record<PlaceId, { x: number; y: number }> = {
  square: { x: 268, y: 206 },
  cafe: { x: 204, y: 108 },
  cottage: { x: 96, y: 108 },
  bookshop: { x: 342, y: 108 },
  pond: { x: 134, y: 226 },
  post: { x: 94, y: 208 },
  market: { x: 342, y: 284 },
  library: { x: 380, y: 206 },
};

/** Where the villagers gather around the big tree on Christmas Eve. */
const EVE_STANDS: Record<VillagerId, Point> = {
  tobias: { x: 170, y: 212 },
  wren: { x: 190, y: 206 },
  bram: { x: 210, y: 198 },
  pip: { x: 274, y: 200 },
  nutmeg: { x: 292, y: 206 },
  odette: { x: 312, y: 212 },
};

/** Everybody, standing where they are at this moment. */
export function villagersAt(day: number, slot: TimeSlot, isEve: boolean): Villager[] {
  return VILLAGERS.map((who, i) => {
    const rounds = ROUNDS[who.id];
    const roam = isEve ? undefined : HAUNTS[rounds[(day - 1) % rounds.length][TIME_SLOTS.indexOf(slot)]];
    // Not all in the very middle, so two neighbours never line up.
    const { x, y } = roam ? { x: Math.round(roam.x + roam.w * (0.3 + (i % 3) * 0.2)), y: Math.round(roam.y + roam.h / 2) } : EVE_STANDS[who.id];
    return { ...who, action: "Say hello", line: "", x, y, arrowX: x, arrowY: y - 20, roam };
  });
}

const INTERACT_RADIUS = 20;

/** The closest of these within reach. */
export function nearestOf<T extends Spot>(x: number, y: number, spots: readonly T[]): T | null {
  let best: T | null = null;
  let bestDistance = INTERACT_RADIUS;
  for (const spot of spots) {
    const distance = Math.hypot(spot.x - x, spot.y - y);
    if (distance < bestDistance) {
      best = spot;
      bestDistance = distance;
    }
  }
  return best;
}

/** The person you came to see always wins over the scenery beside them. */
export const nearestSpot = (x: number, y: number, target: Spot | null, villagers: Villager[], finds: Spot[] = [], levelId?: string): Spot | null =>
  nearestOf(x, y, target ? [target] : []) ?? nearestOf(x, y, [...villagers, ...finds, ...OTHER_DOORS, ...placesOn(levelId), ...(levelId === "secrette" ? SECRETTE_SECRETS : SECRET_SPOTS)]);

/** Behind Mistelle's cottage, where her back window can be seen. */
export function isBehindCottage(x: number, y: number): boolean {
  return x > COTTAGE.x - 24 && x < COTTAGE.x + 24 && y > 28 && y < COTTAGE.y - COTTAGE.h + 20;
}

// ------------------------------------------------------------ collisions

const BOUNDS = { left: 28, right: 452, top: 36, bottom: 296 };
export const FEET_W = 10;
export const FEET_H = 5;

const SOLIDS: Rect[] = PROPS.flatMap((p) => (p.solid ? [p.solid] : []));

/** Is there room, other people aside, to stand with the bottom middle of their feet at (x, y)? */
export function canStand(x: number, y: number): boolean {
  if (x < BOUNDS.left || x > BOUNDS.right || y < BOUNDS.top || y > BOUNDS.bottom) return false;
  const left = x - FEET_W / 2;
  const top = y - FEET_H;
  return !SOLIDS.some(
    (s) => left < s.x + s.w && left + FEET_W > s.x && top < s.y + s.h && y > s.y,
  );
}

export type Point = { x: number; y: number };

const bumps = (x: number, y: number, person: Point) =>
  Math.abs(x - person.x) < 11 && Math.abs(y - person.y) < 5;

/** Moves one axis at a time so walking diagonally into a wall slides along it. */
export function step(x: number, y: number, dx: number, dy: number, people: Point[], fits = canStand): Point {
  // Someone can turn up right where the player is standing. Let them step apart.
  const inTheWay = people.filter((person) => !bumps(x, y, person));
  const free = (toX: number, toY: number) =>
    fits(toX, toY) && !inTheWay.some((person) => bumps(toX, toY, person));
  const nextX = free(x + dx, y) ? x + dx : x;
  const nextY = free(nextX, y + dy) ? y + dy : y;
  return { x: nextX, y: nextY };
}

// ---------------------------------------------------------------- lights

export const LIGHTS: Light[] = [
  ...LAMPS.map(([x, y]) => ({ x, y: y - 25, radius: 46, strength: 0.95 })),
  { x: 240, y: 156, radius: 72, strength: 0.8 }, // big tree
  { x: 240, y: 117, radius: 24, strength: 0.9 }, // its star
  { x: 60, y: 84, radius: 30, strength: 0.8 }, // cottage
  { x: 84, y: 84, radius: 30, strength: 0.8 },
  { x: 72, y: 46, radius: 24, strength: 0.7 }, // cottage back window
  { x: 148, y: 84, radius: 32, strength: 0.9 }, // bakery
  { x: 172, y: 84, radius: 32, strength: 0.9 },
  { x: 206, y: 82, radius: 40, strength: 0.9 }, // cafe
  { x: 258, y: 82, radius: 40, strength: 0.9 },
  { x: 348, y: 84, radius: 32, strength: 0.8 }, // bookshop
  { x: 388, y: 84, radius: 32, strength: 0.8 },
  { x: 58, y: 180, radius: 30, strength: 0.75 }, // post office
  { x: 86, y: 180, radius: 30, strength: 0.75 },
  { x: 382, y: 176, radius: 36, strength: 0.75 }, // library
  { x: 434, y: 176, radius: 36, strength: 0.75 },
  { x: 203, y: 260, radius: 30, strength: 0.8 }, // your cottage
  { x: 229, y: 260, radius: 30, strength: 0.8 },
  { x: 320, y: 256, radius: 36, strength: 0.85 }, // market
  { x: 368, y: 256, radius: 36, strength: 0.85 },
  { x: 416, y: 256, radius: 36, strength: 0.85 },
];

export const CHIMNEYS: [number, number][] = [
  [87, 48],
  [147, 48],
  [259, 32],
  [391, 48],
  [200, 224],
];
