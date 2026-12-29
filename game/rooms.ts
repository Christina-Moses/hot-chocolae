/**
 * The rooms behind the doors. Pure data and geometry with no Phaser imports.
 * Every number is in art pixels, measured from the room's top left corner.
 */
import type { ItemId } from "@/lib/items";
import type { SoundName } from "@/lib/sounds";
import type { TimeSlot } from "@/lib/content/types";
import { PLACE_NAMES } from "@/lib/content/places";
import type { Perch } from "@/lib/things";
import { FEET_H, FEET_W, prop, type Point, type Prop, type Rect, type Spot } from "./map";

export type RoomId = "home" | "mistelle" | "secrette" | "cafe" | "bakery" | "bookshop" | "post" | "library";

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
  /** Shows the sky outside, so it has a "...Night" picture too. */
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
  opens?: "bed" | "journal" | "menu" | "picks" | "postcard" | "wrapping";
  /** An oven, for one batch a day. */
  bakes?: boolean;
  /** Heard each time it is read. */
  sound?: SoundName;
  /** Only there on this level. */
  level?: string;
  /** A seat from which the next table can be overheard. */
  listen?: boolean;
  /** The player settles here on interacting. */
  seat?: { x: number; y: number };
}

/** Where somebody potters about at home, and the doorway they leave the room by. */
export interface HostRoute {
  potters: Point[];
  away: Point;
}

/** How a wall is papered and a floor is laid. Drawn in game/art/shell.ts. */
export type WallStyle = "stripes" | "spots" | "plain" | "brick" | "lattice" | "tiles" | "panels" | "gingham";
export type FloorStyle = "boards" | "herringbone" | "planks" | "checker" | "wide" | "flags" | "carpet" | "quarry";

/**
 * Every room is its own place: no two share a shape, a wall, a floor or a light,
 * and each has one thing that is noticed first.
 */
export interface Room {
  id: RoomId;
  name: string;
  w: number;
  h: number;
  /** Corners that are not part of the room. Each touches the top or the bottom. */
  cuts: Rect[];
  /** Height of the back wall. */
  wall: number;
  doorX: number;
  paper: { style: WallStyle; inks: [string, string]; trim: string };
  floor: { style: FloorStyle; inks: [string, string] };
  /** The colour of the air, laid over the hour of the day, and of the lamps. */
  light: { air: number; glow: number };
  /** The texture that catches the eye first. */
  signature: string;
  /** Rings when the door opens. */
  bell?: boolean;
  props: RoomProp[];
  spots: RoomSpot[];
  /** Where somebody's belongings sit. What they are changes with every run. */
  perches?: Perch[];
  host?: HostRoute;
}

const DEFAULT_SPOT = { line: "" };

/** A spot in front of something, with the arrow over it. */
const spot = (id: string, name: string, action: string, x: number, y: number, arrowY: number, more: Partial<RoomSpot> = {}): RoomSpot =>
  ({ ...DEFAULT_SPOT, id, name, action, x, y, arrowX: x, arrowY, ...more });

const flat = (texture: string, x: number, y: number, w: number, h: number): RoomProp => ({ ...prop(texture, x, y, w, h), flat: true });
const hung = (texture: string, x: number, y: number, w: number, h: number): RoomProp => ({ ...prop(texture, x, y, w, h), hangs: true });
const pane = (x: number, y = 32): RoomProp => ({ ...hung("window", x, y, 30, 26), window: true });
/** Something small on top of furniture that stands at `on`. */
const upon = (on: number, texture: string, x: number, y: number, w: number, h: number, more: Partial<RoomProp> = {}): RoomProp =>
  ({ ...prop(texture, x, y, w, h), on, ...more });

const HOME: Room = {
  id: "home", name: PLACE_NAMES.home, w: 232, h: 158, cuts: [], wall: 46, doorX: 116,
  paper: { style: "stripes", inks: ["p", "P"], trim: "l" }, floor: { style: "boards", inks: ["l", "c"] },
  light: { air: 0xfff4e2, glow: 0xffd28a }, signature: "hearth",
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
        midday: "The snow is so bright that you have to squint. Three snowmen have appeared since breakfast.",
        afternoon: "The light has gone the colour of honey. Smoke is going straight up.",
        evening: "Every window in the Hollow is lit. You could count them, and you nearly do.",
      },
    }),
    spot("hearth", "The fireplace", "Light the fire", 116, 66, 12, {
      sound: "crackle",
      use: { on: "It catches first time. The whole room breathes out.", off: "You bank the embers. They’ll keep.", undo: "Bank the fire" },
    }),
    spot("home-shelf", "Your bookshelf", "Look closer", 162, 64, 14, {
      lines: [
        "Half of these are borrowed. You know exactly whose they are, and so do they.",
        "Tucked at the end is a jam jar of buttons that belong to nothing you own.",
      ],
    }),
    spot("tree", "Your little tree", "Turn the lights on", 206, 80, 24, {
      sound: "click",
      use: { on: "One bulb thinks about it, and then joins in.", off: "It’s still a very good tree in the dark.", undo: "Turn the lights off" },
    }),
    spot("lamp", "The reading lamp", "Turn it on", 56, 74, 24, {
      sound: "click",
      use: { on: "A small circle of evening, just for you.", off: "Click. The snow outside gets brighter.", undo: "Turn it off" },
    }),
    spot("home-chair", "The armchair", "Sink into it", 78, 98, 58, {
      lines: ["It has learned your exact shape. Getting up again is the hard part."],
      seat: { x: 78, y: 92 },
    }),
    spot("home-desk", "Your desk", "Open the journal", 30, 140, 100, { opens: "journal" }),
    spot("wrapping", "The wrapping table", "Look it over", 188, 134, 92, {
      opens: "wrapping",
      lines: ["Paper, scissors, and nothing to wrap yet. It’s waiting for Christmas morning as patiently as it can."],
    }),
    spot("ribbon", "A spool of ribbon", "Take it", 214, 134, 100, { take: "ribbon", arrowX: 211 }),
  ],
};

const MISTELLES: Room = {
  id: "mistelle", name: PLACE_NAMES.cottage, w: 264, h: 176, cuts: [{ x: 184, y: 116, w: 80, h: 60 }], wall: 50, doorX: 100,
  paper: { style: "spots", inks: ["e", "r"], trim: "O" }, floor: { style: "herringbone", inks: ["O", "l"] },
  light: { air: 0xffeedd, glow: 0xffc27a }, signature: "gardenWindow",
  props: [
    flat("rugQuilt", 104, 136, 80, 40),
    { ...prop("gardenWindow", 50, 62, 80, 58, [78, 12]), window: true },
    hung("photoWall", 122, 32, 64, 24),
    prop("sideboard", 122, 62, 60, 28, [58, 12]),
    prop("bookcase", 172, 58, 34, 40, [32, 8]),
    { ...hung("kitchenDoor", 216, 50, 36, 46), glows: true },
    prop("smallTable", 246, 104, 26, 26, [22, 12]),
    prop("writingDesk", 32, 112, 44, 28, [42, 16]),
    prop("armchair", 24, 164, 28, 30, [26, 14]),
    prop("trunk", 160, 158, 38, 26, [36, 14]),
    prop("stool", 66, 166, 26, 26, [22, 12]),
  ],
  spots: [
    spot("plants", "The window garden", "Say hello", 50, 74, 6, { lines: ["Eleven pots. Four are thriving, six are being encouraged, and one is a stick with a name.", "You say hello. The small one leans a little. It might be the draught."] }),
    spot("photos", "The photo wall", "Look closer", 122, 82, 4, { lines: ["You’re in more of these than you expected. In most of them you’re laughing.", "The one in the middle is just a thumb. It has the best frame."] }),
    spot("mistelle-shelf", "Her bookshelf", "Read the spines", 172, 68, 16, { lines: ["Seven cookery books, a sea chest’s worth of stories, and one manual for a sled.", "Two of these are yours. You’d been wondering."] }),
  ],
  perches: [
    { id: "home-1", x: 106, y: 48, on: 62, standX: 104, standY: 72 },
    { id: "home-2", x: 138, y: 48, on: 62, standX: 140, standY: 72 },
    { id: "home-3", x: 32, y: 98, on: 112, standX: 34, standY: 122 },
    { id: "home-4", x: 246, y: 90, on: 104, standX: 226, standY: 102 },
    { id: "home-5", x: 160, y: 142, on: 158, standX: 134, standY: 154 },
    { id: "home-6", x: 66, y: 152, on: 166, standX: 86, standY: 162 },
  ],
  host: { potters: [{ x: 132, y: 100 }, { x: 162, y: 104 }, { x: 104, y: 96 }], away: { x: 216, y: 56 } },
};

/** Sécrétte's flat. The furniture says she is tidy, and nothing about what she loves: only the belongings do that. */
const SECRETTES: Room = {
  id: "secrette", name: PLACE_NAMES.flat, w: 176, h: 196, cuts: [{ x: 0, y: 0, w: 64, h: 40 }], wall: 52, doorX: 88,
  paper: { style: "plain", inks: ["s", "w"], trim: "m" }, floor: { style: "planks", inks: ["E", "w"] },
  light: { air: 0xe6edff, glow: 0xd8e6ff }, signature: "recordShelf",
  props: [
    flat("rugPlain", 98, 146, 58, 38),
    prop("recordShelf", 108, 62, 72, 56, [70, 10]),
    { ...hung("paperDoor", 158, 52, 24, 44), glows: true },
    { ...hung("windowPlain", 34, 76, 30, 26), window: true },
    prop("penDesk", 34, 108, 44, 26, [42, 14]),
    prop("fern", 18, 144, 22, 36, [14, 8]),
    prop("lowBed", 30, 188, 44, 34, [42, 32]),
    prop("plainChair", 150, 104, 22, 24, [18, 10]),
    prop("cube", 156, 146, 22, 20, [20, 10]),
    prop("lowBench", 140, 190, 48, 16, [46, 8]),
  ],
  spots: [
    spot("flat-records", "The record shelf", "Look along it", 108, 72, 2, { lines: ["The shelf came with the flat, records and all. She has sorted it by the colour of the spine.", "Every sleeve is exactly level. You breathe a little more carefully."] }),
    spot("flat-pen", "The writing desk", "Look, don’t touch", 18, 120, 78, { lines: ["A fountain pen, the sort the office gives everybody. Hers is the only one still with its cap.", "It lies exactly parallel to the edge. You check. Exactly."] }),
    spot("flat-fern", "A very well fern", "Admire it", 36, 146, 104, { arrowX: 18, lines: ["Glossy, upright, and turned a quarter to the light every Sunday. There’s a chart, with no gaps in it.", "It has more leaves than you have ever kept alive in total."] }),
  ],
  perches: [
    { id: "flat-1", x: 46, y: 95, on: 108, standX: 48, standY: 120 },
    { id: "flat-2", x: 156, y: 132, on: 146, standX: 136, standY: 142 },
    { id: "flat-3", x: 128, y: 180, on: 190, standX: 124, standY: 174 },
    { id: "flat-4", x: 154, y: 180, on: 190, standX: 154, standY: 174 },
  ],
  host: { potters: [{ x: 112, y: 104 }, { x: 88, y: 116 }, { x: 116, y: 124 }], away: { x: 158, y: 58 } },
};

const CAFE: Room = {
  id: "cafe", name: PLACE_NAMES.cafe, w: 300, h: 176, cuts: [{ x: 0, y: 134, w: 84, h: 42 }, { x: 216, y: 134, w: 84, h: 42 }], wall: 52, doorX: 150, bell: true,
  paper: { style: "brick", inks: ["r", "R"], trim: "c" }, floor: { style: "checker", inks: ["e", "l"] },
  light: { air: 0xffe9cf, glow: 0xffb35c }, signature: "copperUrn",
  props: [
    flat("rugGreen", 158, 134, 84, 34),
    { ...prop("stove", 26, 58, 38, 44, [36, 10]), glows: true },
    hung("mugShelf", 88, 28, 52, 20),
    prop("worktop", 88, 58, 84, 30, [82, 10]),
    upon(58, "teapot", 104, 44, 16, 16),
    { ...prop("copperUrn", 156, 64, 46, 60, [40, 12]), glows: true },
    prop("cafeCounter", 69, 98, 130, 30, [130, 14]),
    upon(98, "cinnamonJar", 122, 78, 7, 8, { item: "cinnamon" }),
    hung("menuBoard", 204, 41, 34, 34),
    pane(248),
    prop("stool", 280, 70, 26, 26, [22, 12]),
    prop("chair", 204, 92, 16, 22), { ...prop("tableRed", 204, 110, 32, 24, [28, 14]), glows: true },
    prop("chair", 266, 106, 16, 22), prop("tableBlue", 266, 124, 32, 24, [28, 14]),
    prop("chair", 106, 144, 16, 22), prop("tableGreen", 106, 162, 32, 24, [28, 14]),
  ],
  spots: [
    spot("stove", "Bram’s stove", "Look in the pan", 28, 68, 14, {
      lines: [
        "Cocoa, kept just below a simmer. The wooden spoon has been stirring this pan for forty years.",
        "Somebody has scratched a tiny arrow into the handle. It points up.",
      ],
    }),
    spot("teapot", "A forgotten teapot", "Hold it", 102, 68, 26),
    spot("urn", "The copper urn", "Look closer", 156, 74, 2, {
      lines: ["It’s taller than Pip, and polished every morning. Your face looks back, very round and very cosy.", "It hums. Bram says that’s the cocoa thinking."],
    }),
    spot("cafe-counter", "The counter", "Look at the buns", 32, 108, 64, {
      lines: [
        "Cinnamon buns, still warm. The wonky one is marked “free, go on”.",
        "The tip saucer holds two gold and a very nice acorn.",
      ],
    }),
    spot("cinnamon", "A jar of cinnamon", "Take a stick", 120, 108, 68, { take: "cinnamon", arrowX: 122 }),
    spot("menu", "The menu board", "Read it", 204, 64, 4, { opens: "menu" }),
    spot("cafe-window", "The café window", "Look out", 240, 64, 6, {
      arrowX: 248,
      bySlot: {
        morning: "The glass is steamed over. Somebody has drawn a heart, and somebody else has given it a hat.",
        midday: "The queue goes past the window and round the tree. Nobody in it seems to mind.",
        afternoon: "People slow down when they pass this window. It’s the smell.",
        evening: "The lamps are lit all down the street, and the snow looks like icing.",
      },
    }),
    ...([[204, 94], [266, 108], [106, 146]] as const).map(([x, y], i) =>
      spot(`cafe-table-${i + 1}`, "A cosy table", "Sit and listen", x, y - 4, y - 28, { listen: true, seat: { x, y: y - 3 } })),
  ],
  perches: [
    { id: "cafe-1", x: 90, y: 82, on: 98, standX: 88, standY: 108 },
    { id: "cafe-2", x: 280, y: 56, on: 70, standX: 280, standY: 80 },
  ],
};

const BAKERY: Room = {
  id: "bakery", name: PLACE_NAMES.bakery, w: 248, h: 168, cuts: [{ x: 0, y: 0, w: 66, h: 32 }, { x: 182, y: 0, w: 66, h: 32 }], wall: 50, doorX: 66, bell: true,
  paper: { style: "gingham", inks: ["e", "O"], trim: "r" }, floor: { style: "quarry", inks: ["R", "C"] },
  light: { air: 0xffdcb4, glow: 0xff9a42 }, signature: "bigOven",
  props: [
    { ...prop("bigOven", 124, 74, 92, 70, [88, 18]), glows: true },
    hung("breadShelf", 34, 64, 50, 26),
    prop("flourSacks", 34, 96, 40, 28, [38, 12]),
    pane(214, 66),
    prop("coolingRack", 226, 122, 34, 44, [32, 10]),
    prop("doughTable", 142, 130, 78, 32, [76, 16]),
    prop("butterChurn", 24, 146, 20, 34, [16, 8]),
  ],
  spots: [
    spot("oven", "The great oven", "Bake a batch", 124, 84, 4, { bakes: true }),
    spot("bakery-shelf", "The bread shelf", "Read the labels", 64, 92, 32, { arrowX: 34, lines: ["Every loaf has a name tag. “Mrs Pine, sliced.” “Wren, unsliced, she likes the crust.” “Nobody, spare.”", "The spare loaf goes to whoever looks as if they need it. Bram is never wrong."] }),
    spot("bakery-dough", "The dough table", "Look closer", 142, 140, 96, { lines: ["Tomorrow’s dough is asleep under a cloth. You find yourself whispering.", "There’s a small handprint in the flour. Pip has been told about this."] }),
    spot("bakery-window", "The bakery window", "Look out", 206, 92, 38, {
      arrowX: 214,
      bySlot: {
        morning: "A queue already, with its hands in its pockets. Every nose is pointing the same way.",
        midday: "Somebody walks past with a bun in each hand, trying to look as if one is for a friend.",
        afternoon: "The snow has melted in a neat round patch, right where the oven warms the wall.",
        evening: "The oven paints the snow outside orange. A cat has found the exact middle of it.",
      },
    }),
    spot("bakery-rack", "The cooling rack", "Take a deep breath", 200, 122, 76, { arrowX: 226, lines: ["Cinnamon, butter, and something that might be Tuesday.", "Forty buns, in rows of eight. You count thirty-nine, and brush a crumb off your scarf."] }),
    spot("bakery-churn", "The butter churn", "Give it a turn", 44, 142, 110, { arrowX: 24, lines: ["It’s much harder than it looks. Bram’s forearms suddenly make sense."] }),
  ],
};

const BOOKSHOP: Room = {
  id: "bookshop", name: PLACE_NAMES.bookshop, w: 236, h: 178, cuts: [{ x: 0, y: 0, w: 70, h: 40 }, { x: 164, y: 126, w: 72, h: 52 }], wall: 60, doorX: 96, bell: true,
  paper: { style: "lattice", inks: ["y", "O"], trim: "c" }, floor: { style: "wide", inks: ["c", "C"] },
  light: { air: 0xf6e6d2, glow: 0xffc56b }, signature: "ladderShelves",
  props: [
    flat("rugBlue", 112, 138, 74, 34),
    prop("ladderShelves", 144, 70, 116, 66, [114, 10]),
    pane(218, 38),
    prop("recordCrates", 36, 108, 48, 26, [46, 14]),
    hung("sleeves", 36, 76, 44, 16),
    { ...prop("recordPlayer", 214, 108, 28, 34, [26, 12]), switchId: "records", glows: true },
    prop("armchairGreen", 24, 158, 28, 30, [26, 14]),
    { ...prop("floorLamp", 48, 146, 16, 34, [10, 5]), glows: true },
    prop("picksBoard", 178, 112, 26, 38, [22, 6]),
    prop("smallTable", 144, 168, 26, 26, [22, 12]),
  ],
  spots: [
    spot("shop-shelf", "The story shelves", "Browse", 112, 80, 2, {
      sound: "rustle",
      lines: ["Sorted by how much they made the owner cry. It’s a surprisingly good system.", "A handwritten card says, “Take the one that looks at you first.”", "“The Lighthouse That Wanted a Holiday.” You read the first page, and then, somehow, the ninth.", "A cookbook falls open at buns. There’s flour in the crease, and a thumbprint you’d know anywhere."],
    }),
    spot("shop-ladder", "The rolling ladder", "Give it a push", 176, 80, 2, { lines: ["It glides the whole length of the shelves and comes back by itself, like a well-trained dog.", "A brass plate reads, “One reader at a time. Yes, even you, Pip.”"] }),
    spot("shop-window", "The window display", "Look closer", 218, 72, 14, { lines: ["Paper snowflakes, cut from old sheet music. If you hum along the edge, it’s nearly a tune."] }),
    spot("picks", "The staff picks board", "Read the cards", 174, 119, 68, { arrowX: 178, opens: "picks" }),
    spot("shop-crate", "The record crates", "Flick through", 36, 118, 78, { sound: "rustle", lines: ["Fiddles, clarinets, and one record that is just an hour of rain.", "Every sleeve has a pencil note. This one says, “Play when it’s snowing. Play it twice.”"] }),
    spot("records", "The record player", "Drop the needle", 192, 112, 72, {
      arrowX: 214,
      sound: "click",
      use: { on: "A crackle, a breath, and then something slow and warm.", off: "You lift the needle. The room keeps humming for a moment.", undo: "Lift the needle" },
    }),
    spot("shop-chair", "A deep green chair", "Sit for a page", 24, 166, 126, { lines: ["You meant to read one page. The clock is being very polite about it."], seat: { x: 24, y: 160 } }),
  ],
  perches: [
    { id: "shop-1", x: 84, y: 132, on: 0, standX: 84, standY: 136 },
    { id: "shop-2", x: 144, y: 154, on: 168, standX: 124, standY: 162 },
  ],
};

const POST: Room = {
  id: "post", name: PLACE_NAMES.post, w: 300, h: 130, cuts: [{ x: 220, y: 0, w: 80, h: 34 }], wall: 50, doorX: 258, bell: true,
  paper: { style: "tiles", inks: ["I", "i"], trim: "r" }, floor: { style: "flags", inks: ["m", "g"] },
  light: { air: 0xf2f8ff, glow: 0xfff0cc }, signature: "mailTubes",
  props: [
    hung("mailTubes", 136, 48, 124, 44),
    prop("pigeonholes", 40, 58, 60, 40, [58, 8]),
    pane(256, 64),
    { ...prop("floorLamp", 288, 94, 16, 34, [10, 5]), glows: true },
    prop("parcels", 198, 66, 36, 36, [34, 14]),
    prop("postCounter", 144, 104, 76, 30, [76, 14]),
    prop("mailSack", 236, 98, 26, 28, [22, 10]),
    prop("parcels", 24, 122, 36, 36, [34, 14]),
    prop("stool", 66, 118, 26, 26, [22, 12]),
    { ...flat("strayStamp", 214, 114, 7, 7), item: "stamp" },
  ],
  spots: [
    spot("post-holes", "The pigeonholes", "Look closer", 40, 68, 16, { lines: ["One little box for every door in the Hollow. Yours has a paper snowflake in it, and no note."] }),
    spot("post-tubes", "The mail tubes", "Listen", 118, 62, 4, { lines: ["A letter addressed to “The Moon” is waiting beside them for more postage.", "Whoosh. Somewhere behind the wall, a letter goes round four corners and lands on a cushion.", "Wren once sent a sandwich through. The tubes have never been the same."] }),
    spot("post-counter", "Wren’s counter", "Send a postcard", 130, 114, 70, { opens: "postcard" }),
    spot("mailsack", "The mix-up sack", "Have a look", 232, 108, 68),
    spot("post-parcels", "A tower of parcels", "Listen to one", 198, 78, 28, { lines: ["It rattles. Then, a moment later, it rattles again by itself.", "The label says “Fragile. Also delicious.”"] }),
    spot("stamp", "A stray stamp", "Pick it up", 214, 118, 102, { take: "stamp" }),
  ],
  perches: [
    { id: "post-1", x: 168, y: 86, on: 104, standX: 168, standY: 114 },
    { id: "post-2", x: 66, y: 104, on: 118, standX: 88, standY: 114 },
  ],
};

const LIBRARY: Room = {
  id: "library", name: PLACE_NAMES.library, w: 272, h: 204, wall: 58, doorX: 136,
  cuts: [{ x: 0, y: 0, w: 52, h: 36 }, { x: 220, y: 0, w: 52, h: 36 }, { x: 0, y: 160, w: 52, h: 44 }, { x: 220, y: 160, w: 52, h: 44 }],
  paper: { style: "panels", inks: ["d", "n"], trim: "D" }, floor: { style: "carpet", inks: ["P", "p"] },
  light: { air: 0xdfe6f4, glow: 0x9fe8cf }, signature: "globe",
  props: [
    flat("rugRound", 136, 146, 100, 66),
    { ...hung("archWindow", 136, 50, 56, 44), window: true },
    prop("bookcaseTall", 80, 66, 44, 51, [42, 8]),
    prop("bookcaseTall", 192, 66, 44, 51, [42, 8]),
    prop("bookcaseTall", 27, 102, 44, 51, [42, 8]),
    prop("bookcaseTall", 245, 102, 44, 51, [42, 8]),
    prop("globe", 136, 124, 52, 60, [34, 12]),
    prop("readingTable", 52, 144, 84, 32, [80, 20]),
    upon(144, "deskLamp", 52, 128, 14, 16, { switchId: "green-lamp", glows: true }),
    prop("readingTable", 220, 144, 84, 32, [80, 20]),
    upon(144, "deskLampOn", 220, 128, 14, 16, { glows: true }),
    prop("coatStand", 70, 190, 20, 40, [10, 6]),
  ],
  spots: [
    spot("library-shelf", "The tall shelves", "Read the spines", 80, 76, 14, { lines: ["“A Short History of Long Winters.” It is not short.", "Somebody has shelved a cookbook under Adventure. You leave it there."] }),
    spot("library-window", "The great window", "Look up", 136, 68, 4, {
      bySlot: {
        morning: "Dust hangs in the light, in no hurry at all.",
        midday: "The window lays a bright shape on the carpet. Everybody walks around it.",
        afternoon: "The sun reaches exactly one desk. It has been politely left empty.",
        evening: "The dark comes up to the glass and stops, as if it had been asked to be quiet.",
      },
    }),
    spot("library-atlas", "The far shelves", "Read the spines", 192, 76, 14, { lines: ["Maps, mostly. One of the Hollow is so old that the big tree is only a dot.", "Someone has pressed a leaf in the dictionary, at “leaf”."] }),
    spot("globe", "The great globe", "Give it a spin", 136, 134, 62, { lines: ["It turns without a sound. You stop it with one finger, somewhere warm.", "Marshmallow Hollow isn’t on it. Somebody has added it in pencil, twice."] }),
    spot("green-lamp", "A green lamp", "Turn it on", 62, 154, 110, {
      arrowX: 52,
      sound: "click",
      use: { on: "The table turns into a small green island.", off: "You turn it off, and mind the hush.", undo: "Turn it off" },
    }),
    spot("library-desk", "A shared desk", "Look it over", 214, 154, 110, { arrowX: 220, level: "mistelle", lines: ["Every pencil here has been sharpened to exactly the same length."] }),
    spot("her-desk", "Sécrétte’s desk", "Look it over", 214, 154, 110, { arrowX: 220, level: "secrette", lines: ["One lamp, one chair, and a square of empty wood that has been left empty on purpose.", "A small card says, “Back at two.” You get the feeling it means two exactly."] }),
  ],
  perches: [
    { id: "library-1", x: 26, y: 126, on: 144, standX: 32, standY: 154 },
    { id: "library-2", x: 196, y: 126, on: 144, standX: 188, standY: 154 },
    { id: "library-3", x: 246, y: 126, on: 144, standX: 242, standY: 154 },
    { id: "library-coat", x: 70, y: 172, on: 190, standX: 86, standY: 190 },
  ],
};

export const ROOMS: Record<RoomId, Room> = { home: HOME, mistelle: MISTELLES, secrette: SECRETTES, cafe: CAFE, bakery: BAKERY, bookshop: BOOKSHOP, post: POST, library: LIBRARY };

export const roomSpot = (room: RoomId, id: string): RoomSpot | undefined => ROOMS[room].spots.find((s) => s.id === id);

/** Half the width of the doorway. */
const DOORWAY = 12;
export const roomEntrance = (room: Room) => ({ x: room.doorX, y: room.h - 12 });
/** Far enough into the doorway to be on the way out. */
export const isLeaving = (room: Room, x: number, y: number) => y > room.h - 3 && Math.abs(x - room.doorX) < DOORWAY;

/** Where the back wall starts at x, below any corner that is cut away. */
export const ceilingAt = (room: Room, x: number): number =>
  Math.max(0, ...room.cuts.filter((cut) => cut.y === 0 && x >= cut.x && x < cut.x + cut.w).map((cut) => cut.h));

/** Thickness of the beams round the edge of a room. */
const BEAM = 5;

export function canStandIn(room: Room, x: number, y: number): boolean {
  const left = x - FEET_W / 2;
  const right = x + FEET_W / 2;
  if (left < BEAM || right > room.w - BEAM || y - FEET_H < room.wall) return false;
  if (y > room.h - BEAM && (y > room.h || left < room.doorX - DOORWAY || right > room.doorX + DOORWAY)) return false;
  const hits = (s: Rect) => left < s.x + s.w && right > s.x && y - FEET_H < s.y + s.h && y > s.y;
  // Under a corner cut from the top, the back wall hangs lower.
  const walls = room.cuts.map((cut) => ({
    x: cut.x - BEAM, w: cut.w + 2 * BEAM,
    y: cut.y - (cut.y ? BEAM : 0), h: cut.h + (cut.y ? BEAM : room.wall),
  }));
  return !walls.some(hits) && !room.props.some((p) => p.solid && hits(p.solid));
}
