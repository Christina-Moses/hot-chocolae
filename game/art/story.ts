/** The Christmas Eve story, drawn as wide palette-indexed pictures. */
import { ditherAt, Grid } from "./grid";

export const STORY_W = 160;
export const STORY_H = 90;

export type StoryScene =
  | "star" | "stable" | "shepherds" | "angel" | "host" | "manger" | "pondering"
  | "dawn" | "apart" | "cross" | "risen" | "gift";

// ---------------------------------------------------------------- backdrop

/** Soft light: each ring is dithered out towards its edge, widest first. */
function glow(g: Grid, cx: number, cy: number, rings: [radius: number, ink: string][]): void {
  for (const [radius, ink] of rings) {
    for (let y = Math.max(0, cy - radius); y <= Math.min(g.h - 1, cy + radius); y++) {
      for (let x = Math.max(0, cx - radius); x <= Math.min(g.w - 1, cx + radius); x++) {
        const nearness = 1 - Math.hypot(x - cx, y - cy) / radius;
        if (nearness * 2.2 > ditherAt(x, y)) g.px(x, y, ink);
      }
    }
  }
}

export function nightSky(): Grid {
  const g = new Grid(STORY_W, STORY_H, "n");
  for (let y = 20; y < STORY_H; y++) {
    for (let x = 0; x < STORY_W; x++) if ((y - 20) / 45 > ditherAt(x, y)) g.px(x, y, "d");
  }
  // Fixed, scattered stars.
  for (let i = 1; i <= 70; i++) {
    const x = (i * 67 + ((i * i) % 23)) % STORY_W;
    const y = (i * 29 + ((i * 7) % 11)) % 62;
    g.px(x, y, i % 5 === 0 ? "e" : i % 3 === 0 ? "w" : "D");
  }
  return g;
}

function brightStar(g: Grid, cx: number, cy: number, size: number): void {
  glow(g, cx, cy, [[size * 3, "d"], [size * 2, "D"], [size, "g"]]);
  for (let i = 1; i <= size; i++) {
    const ink = i > size * 0.6 ? "O" : "y";
    g.px(cx - i, cy, ink).px(cx + i, cy, ink).px(cx, cy - i, ink);
    // The lower ray is longer, pointing the way.
    g.px(cx, cy + i, ink).px(cx, cy + size + i, i % 2 ? "O" : "D");
  }
  const core = Math.max(1, Math.round(size / 5));
  g.rect(cx - core, cy - core, core * 2 + 1, core * 2 + 1, "y");
  g.rect(cx - core + 1, cy - core + 1, core * 2 - 1, core * 2 - 1, "e").px(cx, cy, "s");
}

export function hill(g: Grid, top: (x: number) => number, ink: string, edge: string): void {
  for (let x = 0; x < g.w; x++) {
    const y = Math.round(top(x));
    g.rect(x, y, 1, g.h - y, ink).px(x, y, edge);
  }
}

// ----------------------------------------------------------------- figures

interface Robe {
  robe: string;
  shade: string;
  veil: string;
  skin: string;
  beard?: string;
  staff?: boolean;
}

const MARY: Robe = { robe: "D", shade: "d", veil: "m", skin: "2" };
const JOSEPH: Robe = { robe: "l", shade: "c", veil: "E", skin: "2", beard: "C" };
const SHEPHERDS: Robe[] = [
  { robe: "p", shade: "P", veil: "E", skin: "3", staff: true },
  { robe: "R", shade: "C", veil: "l", skin: "2", beard: "C" },
  { robe: "g", shade: "D", veil: "r", skin: "3" },
];

/** A robed figure, 23 wide. `turn` is the way they look: -1 left, 1 right. */
function figure(look: Robe, turn: -1 | 1, kneeling = false): Grid {
  const h = kneeling ? 27 : 34;
  const g = new Grid(23, h);
  const cx = 11;
  const base = h - 2;
  const shoulder = 13;
  for (let y = shoulder; y <= base; y++) {
    const t = (y - shoulder) / (base - shoulder);
    const half = kneeling ? 4 + Math.round(t * 4) : 4 + Math.round(t * 3);
    // Kneeling robes trail out behind.
    const back = kneeling ? Math.round(t * t * 2) : 0;
    for (let x = -half - (turn > 0 ? back : 0); x <= half + (turn < 0 ? back : 0); x++) {
      const fold = y > shoulder + 7 && (x * turn === 1 || x * turn === 4);
      g.px(cx + x, y, x * turn < -2 || fold ? look.shade : look.robe);
    }
  }
  // The veil falls to the shoulders around the face.
  g.rect(cx - 3, 1, 7, 1, look.veil).rect(cx - 4, 2, 9, 11, look.veil).rect(cx - 5, 5, 11, 7, look.veil);
  const face = cx + turn;
  g.rect(face - 3, 5, 7, 7, look.skin).rect(face - 3, 4, 7, 1, look.veil);
  g.rect(face - 2, 7, 1, 2, "n").rect(face + 2, 7, 1, 2, "n");
  if (look.beard) {
    g.rect(face - 3, 10, 7, 3, look.beard).rect(face - 1, 10, 3, 1, look.skin).rect(face - 2, 13, 5, 1, look.beard);
  } else {
    g.rect(face, 10, 1, 1, "l");
  }
  // A sleeve, with hands together in front.
  g.rect(cx + turn * 3 - 2, 17, 5, 3, look.shade).rect(cx + turn * 6 - 1, 16, 3, 3, look.skin);
  if (look.staff) {
    const x = cx + turn * 9;
    g.rect(x, 4, 1, base - 3, "l").px(x - turn, 3, "l").px(x - turn * 2, 3, "l").px(x - turn * 3, 4, "l");
  }
  return g.outline();
}

const sheep = Grid.from([
  "..nnnnnnn....",
  ".nssssssnnn..",
  "nsswssssncCn.",
  "nsssssssncnCn",
  "nswssswsnccn.",
  "nssssssssnn..",
  ".nwwwwwwwn...",
  "..nCnnnCn....",
  "..nCn.nCn....",
]);

/** An angel facing us with open arms. `small` is one of the far-off host. */
function angel(small = false): Grid {
  if (small) {
    return Grid.from([
      "....OOO....",
      "...........",
      "s...222...s",
      "ss..222..ss",
      "wss.sss.ssw",
      ".wssssssww.",
      "..wsssssw..",
      "...sssse...",
      "...sssee...",
      "..sssssee..",
      "..ssssseE..",
      "...sseeE...",
    ]);
  }
  const g = new Grid(57, 52);
  const cx = 28;
  // Feathered wings, one side mirrored.
  for (let i = 0; i < 22; i++) {
    const top = 17 - Math.round(Math.sin((i / 21) * 2.4) * 13);
    const bottom = 34 - Math.round((i * i) / 27);
    for (let y = top; y <= bottom; y++) {
      const ink = y === top ? "s" : (y + i) % 5 === 0 ? "w" : i > 16 ? "I" : "s";
      g.px(cx - 5 - i, y, ink).px(cx + 5 + i, y, ink);
    }
  }
  // Robe.
  for (let y = 17; y < 51; y++) {
    const half = 5 + Math.round((y - 17) / 5);
    for (let x = -half; x <= half; x++) {
      const fold = (x + 20) % 4 === 0 && y > 26;
      g.px(cx + x, y, fold || x > half - 2 ? "E" : "e");
    }
  }
  g.rect(cx - 5, 26, 11, 2, "y");
  // Open arms.
  for (let i = 0; i < 10; i++) {
    const y = 19 + Math.floor(i / 3);
    g.rect(cx - 6 - i, y, 1, 5, "e").rect(cx + 6 + i, y, 1, 5, "e").px(cx - 6 - i, y + 4, "E").px(cx + 6 + i, y + 4, "E");
  }
  g.rect(cx - 18, 22, 3, 4, "2").rect(cx + 16, 22, 3, 4, "2");
  // Hair, then a gentle face.
  g.rect(cx - 3, 5, 7, 1, "c").rect(cx - 4, 6, 9, 11, "c").rect(cx - 5, 8, 11, 8, "c").rect(cx - 3, 9, 7, 8, "2");
  g.rect(cx - 2, 11, 1, 2, "n").rect(cx + 2, 11, 1, 2, "n").rect(cx - 1, 15, 3, 1, "l");
  // Halo.
  g.rect(cx - 5, 0, 11, 1, "O").px(cx - 6, 1, "O").px(cx + 6, 1, "O").rect(cx - 5, 2, 11, 1, "O");
  return g;
}

/** The manger, with the baby wrapped and asleep on the straw. */
const cradle = Grid.from([
  ".......yyyyyyyyy...........",
  ".....yy.........yy.........",
  "....y.............y........",
  "........sssssss............",
  ".......sssssssss...........",
  ".......ss22222ss...........",
  "......ss2222222sssssss.....",
  "......s2nn222nn2sssswsss...",
  "..y...s222222222wsswsssws.y",
  ".yyO..ss22lll22sswsssswsssy",
  "yyyyy..ss22222sswssswssssyO",
  "OyyyOyyssssssswssswsssssyyy",
  "yyOyyyOyyysssssssssyyyOyyOy",
  "nnccllllllllllllllllllllcnn",
  ".nccllllllllllllllllllllcn.",
  ".nCcccccccccccccccccccccCn.",
  "..nCClllllllllllllllllCCn..",
  "...nCCCCCCCCCCCCCCCCCCCn...",
  "....nlln...........nlln....",
  "...nlln.............nlln...",
  "..nlln...............nlln..",
  "..nnn.................nnn..",
]);

const ox = Grid.from([
  "nn.......nn....",
  "nEn.....nEn....",
  ".nEnnnnnEn.....",
  "..nccccccnnnnnn",
  "nnnccccccnncccn",
  "nccncccncccccc.",
  ".nnccccccccccc.",
  "..nclllllcccccc",
  "..nllnlnlccccCC",
  "..nlllllllcccCC",
  "...nnnnnnncccCC",
  "........nccccCC",
  "........nccccCC",
]);

// ------------------------------------------------------------------ scenes

function starScene(): Grid {
  const g = nightSky();
  brightStar(g, 80, 34, 14);
  hill(g, (x) => 74 + 4 * Math.sin(x / 19), "d", "D");
  hill(g, (x) => 82 + 3 * Math.sin(x / 13 + 2), "n", "d");
  return g;
}

function stableScene(): Grid {
  const g = nightSky();
  brightStar(g, 80, 15, 9);
  hill(g, (x) => 60 + 5 * Math.sin(x / 21 + 1), "d", "D");
  // Bethlehem asleep on the far hill.
  for (const [x, y, w, h] of [[6, 52, 11, 12], [16, 47, 9, 17], [24, 54, 13, 10], [126, 53, 12, 11], [137, 48, 9, 16], [145, 54, 13, 10]]) {
    g.rect(x, y, w, h, "n").rect(x, y, w, 1, "D");
    g.rect(x + 3, y + 4, 2, 2, (x + y) % 3 ? "O" : "d");
  }
  hill(g, (x) => 73 + 2 * Math.sin(x / 17), "C", "c");
  // Warm light spilling out of the doorway.
  glow(g, 80, 72, [[46, "c"], [32, "l"], [20, "O"]]);
  // Inside, then posts, then the thatched roof.
  g.rect(56, 46, 48, 32, "C");
  glow(g, 80, 68, [[23, "c"], [18, "l"], [13, "O"], [8, "y"]]);
  for (let y = 38; y < 46; y++) for (let x = 0; x < 160; x++) if (g.get(x, y) === "l" || g.get(x, y) === "O") g.px(x, y, "d");
  for (const x of [54, 102]) g.rect(x, 46, 4, 33, "c").rect(x, 46, 1, 33, "l").rect(x + 3, 46, 1, 33, "C");
  for (let y = 30; y < 47; y++) {
    const half = Math.round((y - 29) * 1.9);
    for (let x = -half; x <= half; x++) {
      const straw = (x * 5 + y * 3) % 7;
      g.px(80 + x, y, y > 44 ? "C" : straw === 0 ? "c" : straw === 3 ? "y" : "l");
    }
  }
  // Small figures around a small manger.
  g.draw(
    Grid.from([
      "....mmm...............EEE...",
      "...mmmmm.............EEEEE..",
      "...m222m.............E222E..",
      "...m2n2m.............En2nE..",
      "...m222m.............ECCCE..",
      "...mmmmm....ssss.....lCCCl..",
      "..DDDDDDD..s2222s...lllllll.",
      "..DDDDD22..s2n2nsss.22lllll.",
      ".DDDDDDDD.yys22ssssyyllllll.",
      ".DDdDDDDD.OyyssssyyOllllcll.",
      "DDDdDDDDD.nccccccccnllllcll.",
      "DDDdDDDDDD.ncccccccnllllclll",
      "DDDdDDDDDD..c.....c.llllclll",
    ]),
    66, 65,
  );
  return g;
}

function field(g: Grid): void {
  hill(g, (x) => 56 + 5 * Math.sin(x / 24 + 2), "d", "D");
  hill(g, (x) => 66 + 3 * Math.sin(x / 18), "P", "p");
  for (let i = 0; i < 60; i++) {
    const x = (i * 53) % STORY_W;
    const y = 72 + ((i * 17) % 18);
    g.px(x, y, "p").px(x + 1, y - 1, "p");
  }
}

function shepherdsScene(): Grid {
  const g = nightSky();
  brightStar(g, 128, 16, 5);
  field(g);
  glow(g, 78, 79, [[32, "p"], [19, "l"], [11, "O"]]);
  g.draw(figure(SHEPHERDS[0], 1), 32, 48);
  g.draw(figure(SHEPHERDS[1], -1, true), 90, 59);
  g.draw(figure(SHEPHERDS[2], -1), 113, 48);
  // Campfire.
  g.stamp(
    ["...O....", "..Oy.O..", "..OyyO..", ".OyeyyO.", ".OyeeyO.", ".cOyyOc.", "ccllcccc", "C.cccc.C"],
    74, 75,
  );
  for (const [x, y] of [[8, 66], [22, 76], [136, 74], [57, 80]]) g.draw(sheep, x, y);
  g.draw(sheep.flipX(), 141, 62);
  return g;
}

function angelScene(withHost: boolean): Grid {
  const g = nightSky();
  field(g);
  const cy = withHost ? 32 : 30;
  glow(g, 80, cy, withHost
    ? [[88, "D"], [62, "g"], [44, "m"], [30, "y"], [20, "e"]]
    : [[60, "D"], [42, "g"], [31, "y"], [22, "e"]]);
  if (withHost) {
    for (const [x, y] of [[8, 14], [28, 3], [34, 30], [114, 30], [121, 3], [141, 14], [15, 38], [134, 38]]) {
      glow(g, x + 5, y + 6, [[10, "y"]]);
      g.draw(angel(true), x, y);
    }
  }
  g.draw(angel(), 52, 3);
  g.draw(figure(SHEPHERDS[1], 1, true), 16, 61);
  g.draw(figure(SHEPHERDS[0], 1, true), 40, 63);
  g.draw(figure(SHEPHERDS[2], -1, true), 104, 62);
  g.draw(sheep, 2, 79).draw(sheep.flipX(), 126, 75).draw(sheep.flipX(), 144, 70);
  return g;
}

function mangerScene(withShepherds: boolean): Grid {
  const g = new Grid(STORY_W, STORY_H, "C");
  // Plank walls.
  for (let x = 0; x < STORY_W; x += 10) g.rect(x, 0, 1, 70, "n");
  for (let i = 0; i < 26; i++) g.rect((i * 37) % STORY_W, (i * 23) % 64, 3, 1, "c");
  // Straw floor.
  g.rect(0, 70, STORY_W, 20, "c");
  glow(g, 80, 66, withShepherds
    ? [[74, "c"], [52, "l"], [34, "O"], [22, "y"]]
    : [[60, "c"], [40, "l"], [28, "O"], [19, "y"]]);
  for (let i = 0; i < 90; i++) {
    const x = (i * 47) % STORY_W;
    const y = 72 + ((i * 13) % 18);
    g.px(x, y, i % 3 ? "O" : "y").px(x + 1, y, i % 3 ? "l" : "O");
  }
  // A window onto the star.
  g.rect(66, 5, 28, 23, "c");
  g.rect(68, 7, 24, 19, "n");
  for (const [x, y] of [[71, 11], [88, 10], [74, 21], [86, 22]]) g.px(x, y, "w");
  glow(g, 80, 16, [[9, "D"]]);
  for (let i = 1; i < 7; i++) g.px(80 - i, 16, "y").px(80 + i, 16, "y").px(80, 16 - i, "y").px(80, 16 + i, "y");
  g.rect(79, 15, 3, 3, "e");
  g.rect(64, 28, 32, 2, "l");
  // Rafters.
  g.rect(0, 0, STORY_W, 4, "c").rect(0, 4, STORY_W, 1, "n");
  g.draw(ox.flipX(), 0, 56);
  g.draw(figure(MARY, 1, true), 44, 59);
  g.draw(figure(JOSEPH, -1), 95, 49);
  g.draw(cradle, 67, 66);
  if (withShepherds) {
    g.draw(figure(SHEPHERDS[0], -1), 137, 50);
    g.draw(figure(SHEPHERDS[1], -1, true), 116, 60);
    g.draw(figure(SHEPHERDS[2], 1, true), 20, 61);
  }
  if (!withShepherds) g.draw(sheep, 124, 79);
  return g;
}

/** Morning light over quiet hills, for the beginning. */
function dawn(): Grid {
  const g = nightSky();
  glow(g, 80, 66, [[96, "D"], [72, "g"], [50, "m"], [34, "y"], [20, "e"]]);
  hill(g, (x) => 68 + 5 * Math.sin(x / 22), "D", "g");
  hill(g, (x) => 78 + 3 * Math.sin(x / 15 + 2), "P", "p");
  return g;
}

/** One small figure, with a wide gap before the light. */
function apartScene(): Grid {
  const g = nightSky();
  glow(g, 150, 40, [[60, "D"], [40, "g"], [26, "y"], [14, "e"]]);
  for (let x = 0; x < STORY_W; x++) {
    const near = x < 58 - Math.abs(x % 5 - 2);
    const far = x > 112 + Math.abs(x % 5 - 2);
    if (near || far) g.rect(x, 66, 1, 24, near ? "C" : "c").rect(x, 66, 1, 2, near ? "c" : "l");
  }
  for (const [side, top] of [[57, 68], [112, 68]]) for (let y = top; y < 90; y++) g.px(side, y, "n");
  g.draw(figure({ robe: "D", shade: "d", veil: "g", skin: "2" }, 1), 24, 33);
  return g;
}

/** The empty cross on its hill. */
function crossScene(): Grid {
  const g = nightSky();
  glow(g, 80, 38, [[80, "D"], [56, "g"], [38, "O"], [26, "y"], [15, "e"]]);
  hill(g, (x) => 86 - 22 * Math.exp(-(((x - 80) / 38) ** 2)), "n", "c");
  g.rect(77, 14, 6, 54, "C").rect(77, 14, 2, 54, "c").rect(61, 26, 38, 6, "C").rect(61, 26, 38, 2, "c");
  return g;
}

/** The stone rolled away, and light coming out. */
function risenScene(): Grid {
  const g = dawn();
  for (let y = 26; y < 84; y++) {
    const half = Math.round(48 * Math.sqrt(1 - ((84 - y) / 60) ** 2));
    for (let x = -half; x <= half; x++) {
      const edge = Math.abs(x) > half - 2 || y < 28;
      g.px(70 + x, y, edge ? "m" : (x * 7 + y * 5) % 23 === 0 ? "d" : (x * 3 + y * 11) % 31 === 0 ? "g" : "D");
    }
  }
  for (let y = 46; y < 84; y++) {
    const half = Math.round(16 * Math.sqrt(Math.max(0, 1 - Math.max(0, (62 - y) / 17) ** 2)));
    g.rect(66 - half, y, half * 2 + 1, 1, "O");
    if (half > 3) g.rect(68 - half, y, half * 2 - 3, 1, "y");
    if (half > 7) g.rect(71 - half, y, half * 2 - 9, 1, "e");
  }
  for (let y = -17; y <= 17; y++) {
    const half = Math.round(Math.sqrt(17 * 17 - y * y));
    for (let x = -half; x <= half; x++) {
      g.px(108 + x, 67 + y, Math.hypot(x, y) > 15 ? "n" : Math.hypot(x + 4, y + 4) < 9 ? "m" : "g");
    }
  }
  g.rect(0, 84, STORY_W, 6, "P").rect(0, 84, STORY_W, 1, "p");
  return g;
}

/** Just the baby, in the light. */
function giftScene(): Grid {
  const g = nightSky();
  glow(g, 80, 66, [[80, "c"], [58, "l"], [40, "O"], [28, "y"]]);
  g.rect(0, 84, STORY_W, 6, "C").rect(0, 84, STORY_W, 1, "c");
  brightStar(g, 80, 14, 7);
  g.draw(cradle, 67, 63);
  return g;
}

const SCENES: Record<StoryScene, () => Grid> = {
  star: starScene,
  stable: stableScene,
  shepherds: shepherdsScene,
  angel: () => angelScene(false),
  host: () => angelScene(true),
  manger: () => mangerScene(true),
  pondering: () => mangerScene(false),
  dawn,
  apart: apartScene,
  cross: crossScene,
  risen: risenScene,
  gift: giftScene,
};

export const drawStoryScene = (scene: StoryScene): Grid => SCENES[scene]();
