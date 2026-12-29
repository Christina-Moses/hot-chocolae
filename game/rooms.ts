/**
 * The rooms behind the doors. Pure data and geometry with no Phaser imports.
 * Every number is in art pixels, measured from the room's top left corner.
 */
import type { ItemId } from "@/lib/items";
import type { TimeSlot } from "@/lib/content/types";
import type { Perch } from "@/lib/things";
import { FEET_H, FEET_W, prop, type Prop, type Rect, type Spot } from "./map";

export type RoomId = "home" | "mistelle" | "cafe" | "bookshop" | "post" | "library";

export interface RoomProp extends Prop {
  /** Lies flat, under everybody's feet. */
  flat?: boolean;
  /** Where the furniture under it stands, so it is drawn just in front of that. */
  on?: number;
  /** Hangs on the back wall. */
  hangs?: boolean;
  /** Shows its lit picture while this has been switched on. */
  switchId?: string;
  /** Gone once this has been taken. */
  item?: ItemId;
  /** Lights the room: always, or only while switched on. */
  glows?: boolean;
  /** Shows the sky outside. */
  window?: boolean;
}

export interface Switch {
  /** What it says once switched on, and once switched off again. */
  on: string;
  off: string;
  /** What the prompt offers while it is on. */
  undo: string;
}

export interface RoomSpot extends Spot {
  /** Read one after another. */
  lines?: string[];
  bySlot?: Record<TimeSlot, string>;
  use?: Switch;
  take?: ItemId;
  opens?: "bed" | "journal" | "menu";
  /** A seat from which the next table can be overheard. */
  listen?: boolean;
  /** The player settles here on interacting. */
  seat?: { x: number; y: number };
}

export interface Room {
  id: RoomId;
  name: string;
  w: number;
  h: number;
  /** Height of the back wall. */
  wall: number;
  doorX: number;
  paper: [string, string];
  trim: string;
  floor: [string, string];
  /** Rings when the door opens. */
  bell?: boolean;
  props: RoomProp[];
  spots: RoomSpot[];
  /** Where somebody's belongings sit. What they are changes with every run. */
  perches?: Perch[];
}

const DEFAULT_SPOT = { line: "" };

/** A spot in front of something, with the arrow over it. */
const spot = (id: string, name: string, action: string, x: number, y: number, arrowY: number, more: Partial<RoomSpot> = {}): RoomSpot =>
  ({ ...DEFAULT_SPOT, id, name, action, x, y, arrowX: x, arrowY, ...more });

const flat = (texture: string, x: number, y: number, w: number, h: number): RoomProp => ({ ...prop(texture, x, y, w, h), flat: true });
const hung = (texture: string, x: number, y: number, w: number, h: number): RoomProp => ({ ...prop(texture, x, y, w, h), hangs: true });
const pane = (x: number): RoomProp => ({ ...hung("windowDay", x, 32, 30, 26), window: true });
/** Something small on top of furniture that stands at `on`. */
const upon = (on: number, texture: string, x: number, y: number, w: number, h: number, more: Partial<RoomProp> = {}): RoomProp =>
  ({ ...prop(texture, x, y, w, h), on, ...more });

const HOME: Room = {
  id: "home", name: "Your cottage", w: 232, h: 158, wall: 46, doorX: 116,
  paper: ["p", "P"], trim: "l", floor: ["l", "c"],
  props: [
    flat("rugRed", 116, 118, 74, 34),
    prop("bed", 24, 92, 32, 46, [30, 44]),
    pane(64),
    { ...prop("hearth", 116, 56, 44, 48, [42, 10]), switchId: "hearth", glows: true },
    prop("bookcase", 162, 54, 34, 40, [32, 8]),
    { ...prop("smallTree", 208, 70, 30, 44, [18, 10]), switchId: "tree", glows: true },
    prop("armchair", 78, 90, 28, 30, [26, 14]),
    { ...prop("floorLamp", 52, 60, 16, 34, [10, 5]), switchId: "lamp", glows: true },
    prop("desk", 30, 130, 40, 28, [38, 20]),
    prop("wrappingTable", 196, 124, 46, 30, [44, 22]),
    upon(124, "ribbonSpool", 211, 110, 7, 8, { item: "ribbon" }),
  ],
  spots: [
    spot("bed", "Your bed", "Lie down", 46, 84, 44, { opens: "bed", arrowX: 24 }),
    spot("home-window", "The window", "Look out", 68, 58, 10, {
      bySlot: {
        morning: "Fresh snow on the sill. Somebody small has already sledged past.",
        afternoon: "The light has gone the colour of honey. Smoke is going straight up.",
        evening: "Every window in the Hollow is lit. You could count them, and you nearly do.",
      },
    }),
    spot("hearth", "The fireplace", "Light the fire", 116, 66, 12, {
      use: { on: "It catches first time. The whole room breathes out.", off: "You bank the embers. They’ll keep.", undo: "Bank the fire" },
    }),
    spot("home-shelf", "Your bookshelf", "Look closer", 162, 64, 14, {
      lines: [
        "Half of these are borrowed. You know exactly whose they are, and so do they.",
        "Tucked at the end is a jam jar of buttons that belong to nothing you own.",
      ],
    }),
    spot("tree", "Your little tree", "Turn the lights on", 206, 80, 24, {
      use: { on: "One bulb thinks about it, and then joins in.", off: "It’s still a very good tree in the dark.", undo: "Turn the lights off" },
    }),
    spot("lamp", "The reading lamp", "Turn it on", 56, 74, 24, {
      use: { on: "A small circle of evening, just for you.", off: "Click. The snow outside gets brighter.", undo: "Turn it off" },
    }),
    spot("home-chair", "The armchair", "Sink into it", 78, 98, 58, {
      lines: ["It has learned your exact shape. Getting up again is the hard part."],
      seat: { x: 78, y: 92 },
    }),
    spot("home-desk", "Your desk", "Open the journal", 30, 140, 100, { opens: "journal" }),
    spot("wrapping", "The wrapping table", "Look it over", 188, 134, 92, {
      lines: ["Paper, scissors, and nothing to wrap yet. It’s waiting for Christmas morning as patiently as it can."],
    }),
    spot("ribbon", "A spool of ribbon", "Take it", 214, 134, 100, { take: "ribbon", arrowX: 211 }),
  ],
};

const MISTELLES: Room = {
  id: "mistelle", name: "Mistelle’s cottage", w: 248, h: 162, wall: 50, doorX: 124,
  paper: ["O", "l"], trim: "e", floor: ["l", "c"],
  props: [
    flat("rugBlue", 124, 116, 74, 34),
    prop("plantStand", 24, 66, 36, 48, [34, 10]),
    pane(60),
    hung("photoWall", 112, 32, 64, 24),
    prop("sideboard", 112, 62, 60, 28, [58, 12]),
    prop("bookcase", 164, 58, 34, 40, [32, 8]),
    { ...hung("kitchenDoor", 212, 50, 36, 46), glows: true },
    { ...prop("floorLamp", 188, 62, 16, 34, [10, 5]), glows: true },
    prop("writingDesk", 32, 122, 44, 28, [42, 16]),
    prop("armchairGreen", 74, 100, 28, 30, [26, 14]),
    prop("smallTable", 222, 104, 26, 26, [22, 12]),
    prop("trunk", 208, 148, 38, 26, [36, 14]),
    prop("stool", 66, 146, 26, 26, [22, 12]),
  ],
  spots: [
    spot("plants", "The plant corner", "Say hello", 26, 76, 16, { lines: ["Three pots. Two are thriving, and one is being encouraged.", "You say hello. The small one leans a little. It might be the draught."] }),
    spot("photos", "The photo wall", "Look closer", 134, 74, 4, { arrowX: 112, lines: ["You’re in more of these than you expected. In most of them you’re laughing.", "The one in the middle is just a thumb. It has the best frame."] }),
    spot("mistelle-shelf", "Her bookshelf", "Read the spines", 164, 68, 16, { lines: ["Seven cookery books, a sea chest’s worth of stories, and one manual for a sled.", "Two of these are yours. You’d been wondering."] }),
  ],
  perches: [
    { id: "home-1", x: 94, y: 48, on: 62, standX: 92, standY: 72 },
    { id: "home-2", x: 120, y: 48, on: 62, standX: 114, standY: 72 },
    { id: "home-3", x: 32, y: 108, on: 122, standX: 32, standY: 132 },
    { id: "home-4", x: 222, y: 90, on: 104, standX: 222, standY: 114 },
    { id: "home-5", x: 208, y: 132, on: 148, standX: 184, standY: 146 },
    { id: "home-6", x: 66, y: 132, on: 146, standX: 84, standY: 144 },
  ],
};

/** Where Mistelle potters about in her cottage, and the doorway she leaves by. */
export const POTTERING = [{ x: 150, y: 96 }, { x: 178, y: 104 }, { x: 122, y: 92 }];
export const KITCHEN = { x: 212, y: 56 };

const CAFE: Room = {
  id: "cafe", name: "Hot Chocolae Café", w: 280, h: 176, wall: 50, doorX: 150, bell: true,
  paper: ["R", "C"], trim: "c", floor: ["l", "c"],
  props: [
    flat("rugGreen", 150, 138, 84, 34),
    { ...prop("stove", 26, 58, 38, 44, [36, 10]), glows: true },
    hung("mugShelf", 92, 28, 52, 20),
    prop("worktop", 92, 58, 84, 30, [82, 10]),
    upon(58, "teapot", 106, 44, 16, 16),
    prop("cafeCounter", 69, 98, 130, 30, [130, 14]),
    upon(98, "cinnamonJar", 122, 78, 7, 8, { item: "cinnamon" }),
    hung("menuBoard", 172, 39, 34, 34),
    pane(222),
    prop("chair", 206, 98, 16, 22), { ...prop("tableRed", 206, 116, 32, 24, [28, 14]), glows: true },
    prop("chair", 246, 140, 16, 22), prop("tableBlue", 246, 158, 32, 24, [28, 14]),
    prop("chair", 52, 140, 16, 22), prop("tableGreen", 52, 158, 32, 24, [28, 14]),
  ],
  spots: [
    spot("stove", "Bram’s stove", "Look in the pan", 28, 68, 14, {
      lines: [
        "Cocoa, kept just below a simmer. The wooden spoon has been stirring this pan for forty years.",
        "Somebody has scratched a tiny arrow into the handle. It points up.",
      ],
    }),
    spot("teapot", "A forgotten teapot", "Hold it", 104, 68, 26),
    spot("cafe-counter", "The counter", "Look at the buns", 32, 108, 64, {
      lines: [
        "Cinnamon buns, still warm. The wonky one is marked “free, go on”.",
        "The tip saucer holds two gold and a very nice acorn.",
      ],
    }),
    spot("cinnamon", "A jar of cinnamon", "Take a stick", 118, 108, 68, { take: "cinnamon", arrowX: 122 }),
    spot("menu", "The menu board", "Read it", 172, 62, 4, { opens: "menu" }),
    spot("cafe-window", "The café window", "Look out", 226, 62, 6, {
      bySlot: {
        morning: "The glass is steamed over. Somebody has drawn a heart, and somebody else has given it a hat.",
        afternoon: "People slow down when they pass this window. It’s the smell.",
        evening: "The lamps are lit all down the street, and the snow looks like icing.",
      },
    }),
    ...([[206, 100], [246, 142], [52, 142]] as const).map(([x, y], i) =>
      spot(`cafe-table-${i + 1}`, "A cosy table", "Sit and listen", x, y - 4, y - 28, { listen: true, seat: { x, y: y - 3 } })),
  ],
  perches: [{ id: "cafe-1", x: 90, y: 82, on: 98, standX: 88, standY: 108 }],
};

const BOOKSHOP: Room = {
  id: "bookshop", name: "Bookshop & records", w: 224, h: 146, wall: 48, doorX: 112, bell: true,
  paper: ["D", "d"], trim: "c", floor: ["l", "c"],
  props: [
    flat("rugBlue", 112, 108, 74, 34),
    prop("bookcaseWide", 38, 56, 58, 40, [56, 8]),
    pane(90),
    prop("bookcase", 128, 56, 34, 40, [32, 8]),
    prop("bookcaseWide", 180, 56, 58, 40, [56, 8]),
    { ...prop("recordPlayer", 200, 104, 28, 34, [26, 12]), switchId: "records", glows: true },
    prop("armchairGreen", 26, 106, 28, 30, [26, 14]),
    { ...prop("floorLamp", 50, 100, 16, 34, [10, 5]), glows: true },
  ],
  spots: [
    spot("shop-shelf", "The story shelves", "Browse", 38, 66, 14, {
      lines: ["Sorted by how much they made the owner cry. It’s a surprisingly good system.", "A handwritten card says, “Take the one that looks at you first.”"],
    }),
    spot("shop-window", "The window display", "Look closer", 94, 60, 8, { lines: ["Paper snowflakes, cut from old sheet music. If you hum along the edge, it’s nearly a tune."] }),
    spot("shop-crate", "The record crates", "Flick through", 180, 66, 14, { lines: ["Fiddles, clarinets, and one record that is just an hour of rain.", "Every sleeve has a pencil note. This one says, “Play when it’s snowing. Play it twice.”"] }),
    spot("records", "The record player", "Drop the needle", 196, 114, 68, {
      use: { on: "A crackle, a breath, and then something slow and warm.", off: "You lift the needle. The room keeps humming for a moment.", undo: "Lift the needle" },
    }),
    spot("shop-chair", "A deep green chair", "Sit for a page", 26, 114, 74, { lines: ["You meant to read one page. The clock is being very polite about it."], seat: { x: 26, y: 108 } }),
  ],
  perches: [{ id: "shop-1", x: 112, y: 112, on: 0, standX: 112, standY: 116 }],
};

const POST: Room = {
  id: "post", name: "Post office", w: 208, h: 146, wall: 48, doorX: 104, bell: true,
  paper: ["E", "l"], trim: "r", floor: ["l", "c"],
  props: [
    prop("pigeonholes", 44, 56, 60, 40, [58, 8]),
    pane(104),
    { ...prop("floorLamp", 134, 58, 16, 34, [10, 5]), glows: true },
    prop("parcels", 176, 62, 36, 36, [34, 14]),
    prop("postCounter", 56, 100, 76, 30, [76, 14]),
    prop("parcels", 184, 118, 36, 36, [34, 14]),
    { ...flat("strayStamp", 134, 116, 7, 7), item: "stamp" },
  ],
  spots: [
    spot("post-holes", "The pigeonholes", "Look closer", 44, 66, 14, { lines: ["One little box for every door in the Hollow. Yours has a paper snowflake in it, and no note."] }),
    spot("post-counter", "Wren’s counter", "Look it over", 56, 110, 66, { lines: ["The stamp has worn a dip in the wood, exactly the shape of forty years.", "A letter addressed to “The Moon” is waiting for more postage."] }),
    spot("post-parcels", "A tower of parcels", "Listen to one", 174, 74, 24, { lines: ["It rattles. Then, a moment later, it rattles again by itself.", "The label says “Fragile. Also delicious.”"] }),
    spot("stamp", "A stray stamp", "Pick it up", 134, 120, 104, { take: "stamp" }),
  ],
  perches: [{ id: "post-1", x: 80, y: 82, on: 100, standX: 84, standY: 110 }],
};

const LIBRARY: Room = {
  id: "library", name: "Library & co-working", w: 256, h: 166, wall: 58, doorX: 128,
  paper: ["d", "n"], trim: "c", floor: ["c", "C"],
  props: [
    flat("rugRed", 128, 138, 74, 34),
    prop("bookcaseTall", 32, 66, 44, 51, [42, 8]),
    prop("bookcaseTall", 80, 66, 44, 51, [42, 8]),
    pane(128),
    prop("bookcaseTall", 176, 66, 44, 51, [42, 8]),
    prop("bookcaseTall", 224, 66, 44, 51, [42, 8]),
    prop("readingTable", 60, 114, 84, 32, [80, 20]),
    upon(114, "deskLamp", 60, 98, 14, 16, { switchId: "green-lamp", glows: true }),
    prop("readingTable", 196, 114, 84, 32, [80, 20]),
    upon(114, "deskLampOn", 196, 98, 14, 16, { glows: true }),
  ],
  spots: [
    spot("library-shelf", "The tall shelves", "Read the spines", 56, 76, 14, { lines: ["“A Short History of Long Winters.” It is not short.", "Somebody has shelved a cookbook under Adventure. You leave it there."] }),
    spot("library-window", "The high window", "Look up", 132, 70, 8, {
      bySlot: {
        morning: "Dust hangs in the light, in no hurry at all.",
        afternoon: "The sun reaches exactly one desk. It has been politely left empty.",
        evening: "The dark comes up to the glass and stops, as if it had been asked to be quiet.",
      },
    }),
    spot("library-atlas", "The far shelves", "Read the spines", 200, 76, 14, { lines: ["Maps, mostly. One of the Hollow is so old that the big tree is only a dot.", "Someone has pressed a leaf in the dictionary, at “leaf”."] }),
    spot("green-lamp", "A green lamp", "Turn it on", 60, 124, 78, {
      use: { on: "The table turns into a small green island.", off: "You turn it off, and mind the hush.", undo: "Turn it off" },
    }),
    spot("library-desk", "A shared desk", "Look it over", 196, 124, 78, { lines: ["Every pencil here has been sharpened to exactly the same length."] }),
  ],
  perches: [
    { id: "library-1", x: 34, y: 96, on: 114, standX: 34, standY: 124 },
    { id: "library-2", x: 172, y: 96, on: 114, standX: 170, standY: 124 },
    { id: "library-3", x: 222, y: 96, on: 114, standX: 222, standY: 124 },
  ],
};

export const ROOMS: Record<RoomId, Room> = { home: HOME, mistelle: MISTELLES, cafe: CAFE, bookshop: BOOKSHOP, post: POST, library: LIBRARY };

export const roomSpot = (room: RoomId, id: string): RoomSpot | undefined => ROOMS[room].spots.find((s) => s.id === id);

/** Half the width of the doorway. */
const DOORWAY = 12;
export const roomEntrance = (room: Room) => ({ x: room.doorX, y: room.h - 12 });
/** Far enough into the doorway to be on the way out. */
export const isLeaving = (room: Room, x: number, y: number) => y > room.h - 3 && Math.abs(x - room.doorX) < DOORWAY;

export function canStandIn(room: Room, x: number, y: number): boolean {
  const left = x - FEET_W / 2;
  const right = x + FEET_W / 2;
  if (left < 5 || right > room.w - 5 || y - FEET_H < room.wall) return false;
  if (y > room.h - 5 && (y > room.h || left < room.doorX - DOORWAY || right > room.doorX + DOORWAY)) return false;
  const hits = (s: Rect) => left < s.x + s.w && right > s.x && y - FEET_H < s.y + s.h && y > s.y;
  return !room.props.some((p) => p.solid && hits(p.solid));
}
