import { Grid } from "./grid";

export const DIRECTIONS = ["down", "up", "left", "right"] as const;
export type Direction = (typeof DIRECTIONS)[number];

/** Frame 0 stands still, frames 1 and 2 are the two steps of the walk. */
export const FRAMES_PER_DIRECTION = 3;

/*
 * Everyone shares one 16x16 body. Its letters are slots, not colours:
 *   o outline   H hair   h hair shade   K skin   X eye
 *   S scarf     T coat   t coat shade   L legs   B boots
 */
type View = "down" | "up" | "left";

const HEAD_TOP = [
  "................",
  ".....oooooo.....",
  "....oHHHHHHo....",
  "...oHHHHHHHHo...",
  "...oHHHHHHHHo...",
];

const BODY: Record<View, string[]> = {
  down: [
    ...HEAD_TOP,
    "...oHKKHKKHHo...",
    "...oHKXKKXKHo...",
    "...oHKXKKXKHo...",
    "....oKKKKKKo....",
    "....oSSSSSSo....",
    "...oTTTTTTTTo...",
    "...oTTTTTTTTo...",
    "...oKtTTTTtKo...",
    "....otttttto....",
  ],
  up: [
    ...HEAD_TOP,
    "...oHHHHHHHHo...",
    "...oHHHHHHHHo...",
    "...oHHHHHHHHo...",
    "....ohhhhhho....",
    "....oSSSSSSo....",
    "...oTTTTTTTTo...",
    "...oTTTTTTTTo...",
    "...oKtTTTTtKo...",
    "....otttttto....",
  ],
  left: [
    ...HEAD_TOP,
    "...oKKKHHHHHo...",
    "...oKXKKHHHHo...",
    "...oKXKKHHHHo...",
    "....oKKKKHho....",
    "....oSSSSSSo....",
    "....oTTTTTTo....",
    "....oTTtTTTo....",
    "....oTTKtTTo....",
    "....otttttto....",
  ],
};

const FRONT_LEGS = [
  ["....oLLooLLo....", "....oBBooBBo...."],
  ["....oLLooBBo....", "....oBBo.oo....."],
  ["....oBBooLLo....", ".....oo.oBBo...."],
];
const SIDE_LEGS = [
  ["....ooLLLLoo....", "....oBBBBBo....."],
  ["....oLLooLLo....", "...oBBo..oBBo..."],
  [".....oLLLLo.....", ".....oBBBo......"],
];

/** Rows drawn over the body. A space keeps the body, "." erases it. */
type Overlay = Record<number, string>;

interface Look {
  slots: Record<string, string>;
  all?: Overlay;
  down?: Overlay;
  up?: Overlay;
  left?: Overlay;
  /** Two pixels shorter than everyone else. */
  small?: boolean;
}

const beanie = (wool: string, band: string): Overlay => ({
  0: `......${band}${band}........`,
  1: `.....o${wool.repeat(4)}o.....`,
  2: `....o${wool.repeat(6)}o....`,
  3: `...o${wool.repeat(8)}o...`,
  4: `...o${band.repeat(8)}o...`,
});

const LOOKS: Record<string, Look> = {
  player: {
    // No scarf: that is what Marshmallow mode adds.
    slots: { H: "C", h: "n", K: "2", S: "P", T: "p", t: "P", L: "d", B: "C" },
    all: { ...beanie("r", "e"), 0: ".......ee......." },
  },
  playerScarf: {
    slots: { H: "C", h: "n", K: "2", S: "r", T: "p", t: "P", L: "d", B: "C" },
    all: { ...beanie("r", "e"), 0: ".......ee......." },
    down: { 10: "        rr      ", 11: "        rr      ", 12: "        RR      " },
    left: { 9: "           rrr  ", 10: "            RrR " },
  },
  // Straight out of the pond.
  playerCold: {
    slots: { H: "d", h: "n", K: "i", S: "I", T: "D", t: "d", L: "d", B: "n" },
    all: { ...beanie("g", "I"), 0: ".......II......." },
  },
  mistelle: {
    slots: { H: "C", h: "n", K: "3", S: "e", T: "r", t: "R", L: "d", B: "c" },
    all: { 1: "     oooooyy    ", 2: "         yyo    " },
    down: { 8: "...oHKKKKKKHo...", 9: "...oHSSSSSSHo...", 10: "...oHTTTTTTHo..." },
    up: { 8: "...oHHHHHHHHo...", 9: "...oHHHHHHHHo...", 10: "...oHHHHHHHHo...", 11: "...ohhhhhhhho..." },
    left: { 8: "....oKKKHHHHo...", 9: "....oSSSHHHHo...", 10: "....oTTTTHHHo..." },
  },
  secrette: {
    slots: { H: "n", h: "n", K: "1", S: "a", T: "D", t: "d", L: "n", B: "C" },
    all: { 0: "......oddo......", 1: ".....oddddo.....", 2: "    oddHHHHo    ", 3: "   odHHHHHHHo   " },
    down: { 6: "...oHwXwwXwHo..." },
    left: { 6: "...owXwwHHHHo..." },
  },
  bram: {
    slots: { H: "w", h: "g", K: "1", S: "r", T: "l", t: "c", L: "c", B: "C" },
    all: {
      0: ".....oooooo.....", 1: "....oeeeeeeo....", 2: "...oeeeeeeeeo...",
      3: "....oeeeeeeo....", 4: "....oEEEEEEo....",
    },
    down: {
      8: "....osssssso....", 9: "....orssssro....",
      11: "   oTTeeeeTTo   ", 12: "   oKteeeetKo   ", 13: "    oeeeeeeo    ",
    },
    left: { 8: "....ossssHho....", 9: "....osssSSSo....", 11: "    oeetTTTo    ", 12: "    oeeKtTTo    " },
  },
  pip: {
    slots: { H: "O", h: "c", K: "1", S: "r", T: "D", t: "d", L: "c", B: "C" },
    all: { ...beanie("y", "r"), 0: ".......rr......." },
    small: true,
  },
  wren: {
    slots: { H: "c", h: "C", K: "2", S: "y", T: "d", t: "n", L: "g", B: "C" },
    all: { 2: "....orrrrrro....", 3: "...orrrrrrrro...", 4: "..oRRRRRRRRRRo.." },
    down: { 3: "...orrryyrrro...", 10: "   oTTTTTlTTo   ", 11: "   oTTTTlTTTo   ", 12: "   oKtTlTTcKo   " },
  },
  nutmeg: {
    // A white bun, round glasses and a big shawl.
    slots: { H: "s", h: "w", K: "1", S: "R", T: "r", t: "R", L: "D", B: "C" },
    all: { 0: "......osso......", 1: ".....osswwo.....", 2: "    osswwsso    ", 13: "...oDDDDDDDDo..." },
    down: { 6: "...oHgXggXgHo...", 9: "...orrrrrrrro...", 10: "  orrRrrrrRrro  ", 11: "  orrrRyyRrrro  ", 12: "...orKRrrRKro..." },
    up: { 9: "...orrrrrrrro...", 10: "  orrRrrrrRrro  ", 11: "  orrrRrrRrrro  ", 12: "...orrrRRrrro..." },
    left: { 6: "...ogXgHHHHHo...", 9: "...orrrrrrro....", 10: "   orRrrrrRro   ", 11: "   orrRrrRrro   " },
  },
  // The carol singers, each with a songbook.
  singerRed: {
    slots: { H: "c", h: "C", K: "2", S: "e", T: "r", t: "R", L: "R", B: "C" },
    all: beanie("e", "r"), down: { 8: "....oKKnnKKo....", 11: "...oTeeeeeeTo...", 12: "...oKeEeeEeKo..." },
  },
  singerGold: {
    slots: { H: "y", h: "O", K: "1", S: "p", T: "O", t: "l", L: "c", B: "C" },
    all: beanie("p", "y"), down: { 8: "....oKKnnKKo....", 11: "...oTeeeeeeTo...", 12: "...oKeEeeEeKo..." },
  },
  singerBlue: {
    slots: { H: "n", h: "n", K: "3", S: "r", T: "D", t: "d", L: "d", B: "C" },
    all: beanie("D", "a"), down: { 8: "....oKKnnKKo....", 11: "...oTeeeeeeTo...", 12: "...oKeEeeEeKo..." },
  },
  tobias: {
    // A tall hat, so that somebody can see over the snow.
    slots: { H: "c", h: "C", K: "3", S: "y", T: "g", t: "D", L: "d", B: "C" },
    all: { 0: "....odddddDo....", 1: "....odddddDo....", 2: "....odddddDo....", 3: "....oyyyyyOo....", 4: "..oddddddddddo.." },
    down: { 8: "....occcccco....", 10: "    TTyTTTTT    ", 11: "    TTyTTTTT    ", 12: "...oKtOTTTtKo..." },
    left: { 8: "....occccHho....", 10: "    oTTTTyyo    ", 11: "    oTTtTTyo    " },
  },
  odette: {
    // A cloud of red curls, and a handkerchief at the ready.
    slots: { H: "O", h: "l", K: "2", S: "a", T: "p", t: "P", L: "P", B: "c" },
    all: { 0: ".....oOoOoo.....", 1: "...ooOOOOOOoo...", 2: "..oOOlOOOOlOOo..", 3: "..oOOOOlOOOOOo..", 4: "..olOOOOOOOlOo.." },
    down: { 5: "..oOOKKOKKOOOo..", 6: "..oOlKXKKXKlOo..", 7: "..oOOKXKKXKOOo..", 8: "...oOKKKKKKOo...", 12: "...oKtTTTTssso..", 13: "....ottttossso.." },
    up: { 5: "..oOOOOOlOOOOo..", 6: "..oOlOOOOOOlOo..", 7: "..oOOOOlOOOOOo..", 8: "...oOlOOOOlOo..." },
    left: { 5: "...oKKKOOOOOOo..", 6: "...oKXKKOOlOOo..", 7: "...oKXKKOOOOOo..", 8: "....oKKKKOlOo..." },
  },
};

export const CHARACTER_NAMES = Object.keys(LOOKS);

function draw(look: Look, view: View, frame: number): Grid {
  const legs = (view === "left" ? SIDE_LEGS : FRONT_LEGS)[frame];
  let rows = [...BODY[view], ...legs].map((row) => [...row]);
  for (const overlay of [look.all, look[view]]) {
    for (const [y, line] of Object.entries(overlay ?? {})) {
      if (line.length !== 16) throw new Error(`Overlay row "${line}" must be 16 wide`);
      [...line].forEach((ink, x) => {
        if (ink !== " ") rows[Number(y)][x] = ink;
      });
    }
  }
  if (look.small) {
    const blank = [..."................"];
    rows = [blank, blank, ...rows.filter((_, y) => y !== 11 && y !== 12)];
  }
  const slots: Record<string, string> = { o: "n", X: "n", ...look.slots };
  return Grid.from(rows.map((row) => row.map((ink) => slots[ink] ?? ink).join("")));
}

export function characterFrame(name: string, direction: Direction, frame: number): Grid {
  const look = LOOKS[name];
  return direction === "right" ? draw(look, "left", frame).flipX() : draw(look, direction, frame);
}
