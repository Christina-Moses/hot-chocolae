import { Grid } from "./grid";
import { ICONS } from "./icons";

const DRIP = [0, 1, 2, 3, 2, 1, 1, 0, 0, 1, 2, 1, 0];
const drip = (x: number) => DRIP[((x % DRIP.length) + DRIP.length) % DRIP.length];

// ----------------------------------------------------------------- tiles

export const SNOW_TILES = [
  ["................", "................", "...w............", "................", "................", "..........ww....", "................", "................",
   "................", "....w...........", "................", "................", "............w...", "................", "................", "................"],
  ["................", "................", "................", "...........w....", "................", "................", "................", "...ww...........",
   "................", "................", "................", ".............w..", "................", "................", "................", "................"],
  Array<string>(16).fill("................"),
].map((rows) => new Grid(16, 16, "s").stamp(rows, 0, 0));

export const PATH_TILES = [
  [
    "gmmmmmgmmmmmmmgm", "gmwmmmgmmwmmmmgm", "gmmmmmgmmmmmmmgm", "gmmmmmgmmmmmmmgm", "gggggggggggggggg",
    "mmmgmmmmmmgmmmmm", "mmmgmwmmmmgmmwmm", "mmmgmmmmmmgmmmmm", "mmmgmmmmmmgmmmmm", "gggggggggggggggg",
    "mmmmmgmmmmmgmmmm", "mwmmmgmmmmmgmwmm", "mmmmmgmwmmmgmmmm", "mmmmmgmmmmmgmmmm", "mmmmmgmmmmmgmmmm", "gggggggggggggggg",
  ],
  [
    "mmmmgmmmmmmgmmmm", "mmmmgmmmmmmgmmsm", "mmwmgmssmmmgmmmm", "mmmmgmmmmmmgmmmm", "gggggggggggggggg",
    "gmmmmmmgmmmmmgmm", "gmmmmmmgmwmmmgmm", "gmmwmmmgmmmmmgmm", "gmmmmmmgmmmmmgmm", "gggggggggggggggg",
    "mmmgmmmmmmmgmmmm", "mmmgmmmsmmmgmmmm", "mwmgmmmmmmmgmwmm", "mmmgmmmmmmmgmmmm", "mmmgmmmmmmmgmmmm", "gggggggggggggggg",
  ],
].map(Grid.from);

export const ICE_TILES = [
  ["................", "..........I.....", ".........I......", "........I.......", ".......I........", "................", "................", "................",
   "...I............", "..I.............", ".I..............", "................", "............ss..", "...........s....", "................", "................"],
  ["................", "................", "....w...........", ".....ww.........", ".......w........", "................", "................", ".............I..",
   "............I...", "...........I....", "..........I.....", "................", "................", "..I.............", ".I..............", "................"],
].map((rows) => new Grid(16, 16, "i").stamp(rows, 0, 0));

// ------------------------------------------------------------- buildings

interface BuildingStyle {
  w: number;
  h: number;
  roofH: number;
  roof: [string, string];
  wall: [string, string];
  beam: string;
  chimney?: number;
}

function shell({ w, h, roofH, roof, wall, beam, chimney }: BuildingStyle): Grid {
  const g = new Grid(w, h);
  // Walls: planks between two corner beams.
  g.rect(3, roofH - 2, w - 6, h - roofH + 1, wall[0]);
  for (let y = roofH + 4; y < h - 2; y += 4) g.rect(3, y, w - 6, 1, wall[1]);
  g.rect(3, roofH, w - 6, 2, wall[1]);
  g.rect(3, roofH, 2, h - roofH - 1, beam).rect(w - 5, roofH, 2, h - roofH - 1, beam);
  // Roof: offset shingles that widen towards the eaves.
  const top = 6;
  for (let y = top; y < roofH; y++) {
    const inset = 1 + Math.max(0, Math.round((roofH - 6 - y) / 3));
    for (let x = inset; x < w - inset; x++) {
      const course = Math.floor((y - top) / 4);
      const seam = (y - top) % 4 === 3 || (x + (course % 2) * 4) % 8 === 0;
      g.px(x, y, seam ? roof[1] : roof[0]);
    }
    // Snow blankets the ridge and drips down unevenly.
    for (let x = inset; x < w - inset; x++) {
      const depth = top + 4 + drip(x);
      // Shaded below the ridge, so it stands out from the snowy ground behind.
      if (y < depth) g.px(x, y, y < top + 2 ? "s" : "w");
      else if (y === depth) g.px(x, y, "g");
    }
  }
  if (chimney !== undefined) {
    g.rect(chimney - 1, 1, 10, 12, "n").rect(chimney, 2, 8, 11, "r");
    for (let y = 5; y < 13; y += 3) g.rect(chimney, y, 8, 1, "R").px(chimney + (y % 2 ? 2 : 5), y + 1, "R");
    g.rect(chimney - 1, 1, 10, 2, "s").rect(chimney - 1, 3, 10, 1, "w");
  }
  // Snow along the eaves, with icicles.
  for (let x = 1; x < w - 1; x++) {
    g.px(x, roofH - 2, "s").px(x, roofH - 1, "s").px(x, roofH, "w");
    if (x % 9 === 4 && x > 4 && x < w - 5) g.px(x, roofH + 1, "I").px(x, roofH + 2, "i");
  }
  // A drift against the wall.
  for (let x = 2; x < w - 2; x++) g.rect(x, h - 2 - (drip(x) > 1 ? 1 : 0), 1, 3, "s");
  return g;
}

function windowPane(g: Grid, x: number, y: number, w = 10, h = 8, frame = "C"): void {
  g.rect(x - 1, y - 1, w + 2, h + 2, frame).rect(x, y, w, h, "y");
  g.rect(x, y, w, 1, "O").px(x + 1, y + 2, "e").px(x + 2, y + 2, "e").px(x + 1, y + 3, "e");
  g.rect(x + Math.floor(w / 2), y, 1, h, frame).rect(x, y + Math.floor(h / 2), w, 1, frame);
  g.rect(x - 1, y + h + 1, w + 2, 1, "s");
}

function door(g: Grid, x: number, ink: string, wreath = true): void {
  const y = g.h - 16;
  g.rect(x - 1, y - 1, 12, 16, "C").rect(x, y, 10, 15, ink);
  g.rect(x + 4, y, 1, 15, "C").px(x + 8, y + 8, "y");
  if (wreath) {
    g.stamp([".pGp.", "p...p", "G...G", "p...p", ".rrr."], x + 2, y + 2);
  }
  g.rect(x - 1, g.h - 1, 12, 1, "w");
}

function sign(g: Grid, icon: readonly string[], cx: number, y: number): void {
  const w = icon[0].length + 4;
  const x = Math.round(cx - w / 2);
  g.rect(x, y, w, icon.length + 3, "C").rect(x + 1, y + 1, w - 2, icon.length + 1, "d");
  g.stamp(icon, x + 2, y + 1).rect(x, y - 1, w, 1, "s");
}

export function cottage(): Grid {
  const g = shell({ w: 48, h: 48, roofH: 26, roof: ["r", "R"], wall: ["l", "c"], beam: "C", chimney: 35 });
  windowPane(g, 7, 32, 9, 8);
  windowPane(g, 32, 32, 9, 8);
  door(g, 19, "p");
  return g.outline();
}

/** The same corner of the village on Sécrétte's level: slate, straight lines, and one letter on the sign. */
export function flat(): Grid {
  const g = shell({ w: 48, h: 48, roofH: 26, roof: ["g", "D"], wall: ["s", "w"], beam: "d", chimney: 35 });
  windowPane(g, 7, 32, 9, 8, "d");
  windowPane(g, 32, 32, 9, 8, "d");
  door(g, 19, "d", false);
  sign(g, [".aaaa.", "aa....", ".aaaa.", "....aa", "aaaaa."], 24, 15);
  return g.outline();
}

export function home(): Grid {
  const g = shell({ w: 48, h: 48, roofH: 26, roof: ["p", "P"], wall: ["e", "E"], beam: "c", chimney: 4 });
  windowPane(g, 7, 32, 9, 8);
  windowPane(g, 32, 32, 9, 8);
  door(g, 19, "r");
  return g.outline();
}

/** A loaf over the door, and a window that glows like the oven behind it. */
export function bakery(): Grid {
  const g = shell({ w: 48, h: 48, roofH: 25, roof: ["O", "l"], wall: ["e", "E"], beam: "c", chimney: 7 });
  for (const x of [6, 33]) {
    windowPane(g, x, 33, 9, 8);
    // Loaves on the sill.
    g.rect(x + 1, 39, 3, 2, "l").rect(x + 5, 39, 3, 2, "c");
    for (let i = -1; i < 10; i++) g.rect(x + i, 30, 1, 2, Math.floor((i + 1) / 2) % 2 ? "e" : "O");
  }
  door(g, 19, "c");
  sign(g, ["..OOOOOO..", ".OyOOyOOO.", "OOOyOOyOOO", "OOOOOOOOOO", ".llllllll."], 24, 15);
  return g.outline();
}

export function cafe(): Grid {
  const g = shell({ w: 80, h: 64, roofH: 32, roof: ["c", "C"], wall: ["e", "E"], beam: "c", chimney: 63 });
  windowPane(g, 8, 43, 18, 11);
  windowPane(g, 54, 43, 18, 11);
  door(g, 35, "r");
  // Striped awning with a scalloped hem.
  for (let x = 4; x < 76; x++) {
    const ink = Math.floor(x / 6) % 2 ? "e" : "r";
    g.rect(x, 34, 1, 5, ink);
    if (x % 6 !== 0 && x % 6 !== 5) g.px(x, 39, ink === "r" ? "R" : "E");
  }
  sign(g, ICONS.mug.slice(3), 40, 22);
  // The menu board, on the wall beside the door.
  g.rect(47, 49, 6, 11, "c").rect(48, 50, 4, 9, "n");
  g.rect(49, 51, 2, 1, "e").rect(48, 53, 3, 1, "a").rect(48, 55, 4, 1, "e").rect(48, 57, 2, 1, "y");
  return g.outline();
}

export function bookshop(): Grid {
  const g = shell({ w: 64, h: 48, roofH: 25, roof: ["p", "P"], wall: ["D", "d"], beam: "C", chimney: 51 });
  for (const x of [7, 43]) {
    windowPane(g, x, 31, 14, 10);
    // Spines on the shelf in the window.
    ["r", "p", "d", "c", "R", "p"].forEach((ink, i) => g.rect(x + 1 + i * 2, 38 + (i % 2), 1, 3 - (i % 2), ink));
  }
  door(g, 27, "l");
  sign(g, ICONS.book, 32, 16);
  return g.outline();
}

export function postOffice(): Grid {
  const g = shell({ w: 48, h: 48, roofH: 25, roof: ["D", "d"], wall: ["r", "R"], beam: "e" });
  windowPane(g, 6, 32, 9, 8, "e");
  windowPane(g, 33, 32, 9, 8, "e");
  door(g, 19, "d");
  sign(g, ICONS.letter, 24, 16);
  return g.outline();
}

export function library(): Grid {
  const g = shell({ w: 80, h: 64, roofH: 30, roof: ["d", "n"], wall: ["m", "g"], beam: "w" });
  for (const x of [9, 22, 50, 63]) {
    windowPane(g, x, 39, 8, 15, "d");
    g.px(x, 39, "d").px(x + 7, 39, "d"); // arched tops
  }
  door(g, 35, "c", false);
  // A little pediment and columns around the door.
  for (let i = 0; i < 6; i++) g.rect(31 + i, 42 - i, 18 - i * 2, 1, i === 5 ? "s" : "w");
  g.rect(31, 43, 2, 20, "s").rect(47, 43, 2, 20, "s");
  // A lit round window upstairs.
  g.rect(37, 20, 6, 6, "C").rect(38, 19, 4, 8, "C").rect(38, 20, 4, 6, "y").rect(39, 21, 1, 2, "e");
  return g.outline();
}

export function backWindow(): Grid {
  const g = new Grid(16, 16);
  windowPane(g, 3, 3, 10, 9);
  g.rect(3, 3, 2, 8, "r").rect(11, 3, 2, 8, "r");
  return g;
}

// ----------------------------------------------------------------- trees

function tier(g: Grid, cx: number, top: number, height: number, from: number, to: number): void {
  for (let i = 0; i < height; i++) {
    const half = Math.round(from + ((to - from) * i) / (height - 1));
    for (let x = cx - half; x < cx + half; x++) {
      const side = (x - cx) / half;
      let ink = side < -0.35 ? "G" : side > 0.35 ? "P" : "p";
      if ((x * 3 + i * 5) % 11 === 0) ink = "P";
      if (i >= height - 1) ink = "P";
      g.px(x, top + i, ink);
    }
  }
  // Snow resting on the left of each tier.
  for (let i = 0; i < height - 2; i++) {
    const half = Math.round(from + ((to - from) * i) / (height - 1));
    const thick = 1 + drip(i + top) / 1.5;
    for (let k = 0; k < thick; k++) g.px(cx - half + k, top + i, i < 2 ? "s" : "w");
    if (i % 3 !== 1) g.px(cx + half - 1, top + i, "w");
  }
}

export function pine(): Grid {
  const g = new Grid(20, 28);
  g.rect(8, 22, 4, 5, "c").rect(10, 22, 2, 5, "C");
  tier(g, 10, 13, 11, 4, 9);
  tier(g, 10, 7, 10, 2, 7);
  tier(g, 10, 1, 9, 1, 5);
  return g.outline();
}

/** Bulb positions on the big tree, from the top left of its sprite. */
export const TREE_BULBS: [number, number][] = [];

export function bigTree(): Grid {
  const g = new Grid(64, 80);
  g.rect(27, 70, 10, 9, "c").rect(33, 70, 4, 9, "C").rect(29, 71, 1, 7, "l");
  tier(g, 32, 48, 25, 14, 30);
  tier(g, 32, 34, 23, 9, 24);
  tier(g, 32, 20, 20, 4, 17);
  tier(g, 32, 9, 16, 1, 10);
  // Baubles.
  for (const [x, y, ink] of [
    [30, 21, "r"], [25, 33, "D"], [38, 31, "r"], [20, 48, "r"], [33, 45, "a"], [44, 50, "D"],
    [14, 65, "a"], [26, 61, "r"], [38, 65, "r"], [50, 66, "a"],
  ] as [number, number, string][]) {
    g.rect(x, y, 3, 3, ink).px(x, y, "e");
  }
  // Swags of string lights, one per tier.
  TREE_BULBS.length = 0;
  for (const [y, half] of [[25, 7], [38, 13], [54, 20], [69, 25]]) {
    for (let x = -half; x <= half; x++) {
      const sag = Math.round(3 * (1 - (x / half) ** 2));
      if (g.get(32 + x, y + sag) === ".") continue;
      g.px(32 + x, y + sag, "C");
      if ((x + half) % 5 === 2) TREE_BULBS.push([32 + x, y + sag]);
    }
  }
  g.outline();
  g.stamp(
    ["....y....", "....y....", "...yey...", "yyyeeeyyy", ".yyeeeyy.", "..yyyyy..", "..yy.yy..", ".yy...yy."],
    28, 2,
  );
  return g;
}

// ----------------------------------------------------------------- props

export function stall(ink: string, shade: string, goods: string[]): Grid {
  const g = new Grid(32, 32);
  g.rect(3, 10, 2, 21, "c").rect(27, 10, 2, 21, "c").rect(5, 12, 22, 8, "C");
  // Canopy.
  for (let x = 1; x < 31; x++) {
    const striped = Math.floor((x - 1) / 5) % 2 === 0;
    g.rect(x, 4, 1, 8, striped ? ink : "e").px(x, 11, striped ? shade : "E");
    if ((x - 1) % 5 > 0 && (x - 1) % 5 < 4) g.px(x, 12, striped ? shade : "E");
    g.px(x, 2, "s").rect(x, 3, 1, 1 + (drip(x) > 1 ? 1 : 0), "w");
  }
  // Counter.
  g.rect(2, 20, 28, 2, "l").rect(3, 22, 26, 9, "c");
  for (let x = 7; x < 28; x += 5) g.rect(x, 22, 1, 9, "C");
  goods.forEach((good, i) => {
    const x = 6 + i * 5;
    g.rect(x, 16, 4, 4, good).rect(x + 1, 16, 1, 4, "e").rect(x, 15, 4, 1, "y");
  });
  g.rect(15, 13, 2, 2, "y"); // hanging lantern
  g.rect(2, 30, 28, 1, "s");
  return g.outline();
}

export function lamp(): Grid {
  return Grid.from([
    "................", "......ssss......", ".....ssssss.....", ".....nnnnnn.....",
    ".....nyeeyn.....", ".....nyeeyn.....", ".....nyeeyn.....", ".....nOyyOn.....",
    "......nnnn......", ".......nn.......", ".....rrnnrr.....", ".....r.rr.r.....",
    ".......nd.......", ".......nd.......", ".......nd.......", ".......nd.......",
    ".......nd.......", ".......nd.......", ".......nd.......", ".......nd.......",
    ".......nd.......", ".......nd.......", ".......nd.......", ".......nd.......",
    ".......nd.......", ".......nd.......", ".......nd.......", "......nndd......",
    "......nndd......", ".....nnnddd.....", "....sssssssss...", "................",
  ]);
}

export function snowman(): Grid {
  return Grid.from([
    ".....nnnnnn.....", ".....nddddn.....", ".....nrrrrn.....", "...nnnnnnnnnn...",
    "....nssssssn....", "....nsnssnsn....", "....nssOOOwn....", "....nsssswwn....",
    "....nrrrrrrn....", "...nssrrssswn...", "n.nsssrrsssswn.n", ".cnssssssssswnc.",
    "..nsssnsssswwn..", "..nssssssssswn..", ".nsssssssssswwn.", ".nssssnsssssswn.",
    ".nssssssssssswn.", ".nssssssssswwwn.", "..nssssssswwwn..", "...nnnnnnnnnn...",
  ]);
}

export function teapot(): Grid {
  return Grid.from([
    "................", "................", "................", ".......nn.......",
    "......neen......", ".....nnnnnn.....", "....nrrrrrrn....", ".nnnrerrrrrrnnn.",
    ".nrnrerrrrrrn.rn", "..nrrerrrrrrn.rn", "...nrryrryrrn.rn", "...nryryyryrnrn.",
    "...nrryrryrRnn..", "....nrrrrRRn....", ".....nnnnnn.....", "................",
  ]);
}

export function mailbox(): Grid {
  return Grid.from([
    "................", "....ssssssss....", "...ssssssssss...", "..nrrrrrrrrrrn..",
    "..nrrrrrrrrrRnyy", "..nrnnnnnnrrRnyn", "..nrrrrrrrrrRnn.", "..nrreeeerrrRn..",
    "..nrreeeerrrRn..", "..nRRRRRRRRRRn..", "...nnnnccnnnn...", "......nlcn......",
    "......nlcn......", "......nlcn......", ".....sssssss....", "................",
  ]);
}

export function sled(): Grid {
  return Grid.from([
    "................", "................", "................", "................",
    "................", "................", ".nn.............", "nrrn............",
    "nrnnnnnnnnnnnnn.", "nrnllllllllllln.", ".nrnnnnnnnnnnn..", "..nrn.ncn.ncn...",
    "...nrrrrrrrrrrn.", "....nnnnnnnnnn..", "................", "................",
  ]);
}

/** Mistelle's balcony garden: a railed deck of plants that are trying their best. */
/** Sécrétte's balcony: three pots, all the same, all alive. */
export function balconyTidy(): Grid {
  const g = new Grid(32, 24);
  g.rect(1, 12, 30, 11, "m");
  for (let y = 14; y < 23; y += 3) g.rect(1, y, 30, 1, "g");
  for (const x of [4, 13, 22]) g.rect(x, 10, 6, 5, "s").rect(x, 10, 6, 1, "w").stamp(["..GG..", ".GppG.", ".GppG.", "GppppG", "GppppG"], x, 5);
  g.rect(1, 15, 30, 2, "d").rect(1, 14, 30, 1, "s");
  for (let x = 1; x < 31; x += 4) g.rect(x, 16, 1, 7, "d");
  g.rect(30, 16, 1, 7, "d");
  return g.outline();
}

export function balcony(): Grid {
  const g = new Grid(32, 24);
  g.rect(1, 12, 30, 11, "l");
  for (let y = 14; y < 23; y += 3) g.rect(1, y, 30, 1, "c");
  const pot = (x: number, plant: string[]) => {
    g.rect(x, 11, 6, 4, "O").rect(x, 11, 6, 1, "r").stamp(plant, x, 11 - plant.length);
  };
  pot(3, ["..G...", ".GpG..", "GpGpG.", ".pGp.."]);
  pot(13, [".cc...", "c..c..", "...c..", "..c..."]); // this one did not make it
  pot(23, ["..r...", ".rGr..", "..G.r.", ".GpG.."]);
  // Railing in front.
  g.rect(1, 15, 30, 2, "C").rect(1, 14, 30, 1, "s");
  for (let x = 1; x < 31; x += 4) g.rect(x, 16, 2, 7, "C");
  g.rect(29, 16, 2, 7, "C");
  return g.outline();
}

export const arrow = Grid.from([
  ".nnnnnnn.", "nyyyyyyyn", "nyeyyyyOn", ".nyyyyOn.", "..nyyOn..", "...nOn...", "....n....",
]);
/** Points the way: to the right, and down to the right. Turned for the other six. */
export const wayStraight = Grid.from(["nn.....", "nynn...", "nyyynn.", "nyyyyyn", "nyyOnn.", "nOnn...", "nn....."]);
export const wayDiagonal = Grid.from(["......n", ".....nn", "....nyn", "...nyyn", "..nyyyn", ".nyyyOn", "nnnnnnn"]);
export const footprint = Grid.from(["ww", "ww", "w."]);
export const flakeSmall = Grid.from(["s"]);
export const flakeBig = Grid.from(["ss", "ss"]);
/** A torn piece of Grandma's recipe. */
export const scrap = Grid.from(ICONS.scrap);

/** Marshmallow mode's snow. */
export const marshmallowSmall = Grid.from(["ee", "eE"]);
export const marshmallowBig = Grid.from([".eee.", "eseeE", "eeeeE", "EEEEE", ".EEE."]);
export const smoke = Grid.from([".ss.", "ssss", "sssw", ".ww."]);
export const bulb = Grid.from(["ss", "ss"]);
export const shadow = Grid.from(["..nnnnnn..", "nnnnnnnnnn", "..nnnnnn.."]);
