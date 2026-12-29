/** Remembered days, drawn as wide pictures with the player and Mistelle in them. */
import type { MemoryId } from "@/lib/memories";
import { characterFrame, type Direction } from "./characters";
import { Grid } from "./grid";
import { hill, nightSky, STORY_H, STORY_W } from "./story";

/** Someone from the village, twice as large, with their feet at (x, y). */
function person(g: Grid, name: string, facing: Direction, x: number, y: number): void {
  const frame = characterFrame(name, facing, 0);
  frame.cells.forEach((row, j) => row.forEach((ink, i) => {
    if (ink !== ".") g.rect(x - 16 + i * 2, y - 32 + j * 2, 2, 2, ink);
  }));
}

function snowfall(g: Grid, ink = "s"): void {
  for (let i = 1; i <= 60; i++) g.px((i * 53 + ((i * i) % 17)) % g.w, (i * 31 + ((i * 5) % 13)) % g.h, ink);
}

function fair(): Grid {
  const g = nightSky();
  hill(g, (x) => 60 + 5 * Math.sin(x / 26), "w", "s");
  // A striped tent, shut, with its bunting still up.
  for (let y = 0; y < 34; y++) {
    const half = y < 16 ? 2 + y * 1.6 : 27;
    for (let x = -Math.round(half); x <= half; x++) g.px(120 + x, 28 + y, y === 16 ? "R" : Math.floor((x + 28) / 7) % 2 ? "r" : "e");
  }
  g.rect(116, 46, 9, 16, "n").rect(119, 20, 1, 8, "c").rect(120, 20, 7, 4, "y");
  for (let x = 6; x < 92; x += 9) {
    const y = 22 + Math.round(8 * Math.sin((x / 92) * Math.PI));
    g.rect(x, y, 9, 1, "c").rect(x + 2, y + 1, 5, 2, ["r", "y", "p", "a"][(x / 9) % 4 | 0]).rect(x + 3, y + 3, 3, 1, ["r", "y", "p", "a"][(x / 9) % 4 | 0]);
  }
  hill(g, (x) => 76 + 2 * Math.sin(x / 15 + 1), "s", "e");
  person(g, "player", "right", 52, 82);
  person(g, "mistelle", "left", 84, 82);
  g.rect(67, 56, 1, 14, "l").rect(63, 47, 9, 9, "r").rect(64, 46, 7, 11, "r").px(65, 49, "e").px(66, 48, "e"); // the toffee apple
  snowfall(g);
  return g;
}

function wall(): Grid {
  const g = new Grid(STORY_W, STORY_H, "I");
  g.rect(0, 0, STORY_W, 22, "i");
  hill(g, (x) => 42 + 7 * Math.sin(x / 30 + 2), "w", "s");
  for (const x of [14, 34, 138]) for (let y = 0; y < 26; y++) g.rect(x - Math.floor(y / 3), 24 + y, Math.floor(y / 3) * 2 + 1, 1, y % 7 === 6 ? "s" : "p");
  hill(g, () => 64, "s", "s");
  person(g, "mistelle", "left", 104, 74);
  // The wall runs between them, low enough to talk over.
  for (let y = 0; y < 18; y++) for (let x = 0; x < STORY_W; x++) g.px(x, 62 + y, y < 3 ? "s" : (y % 5 === 0 || (x + Math.floor(y / 5) * 6) % 13 === 0) ? "g" : "m");
  person(g, "player", "right", 62, 88);
  for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) if (Math.hypot(x, y) < 13) g.px(26 + x, 74 + y, x + y > 8 ? "w" : "s");
  // Faded at the edges, like any old photo.
  for (let y = 0; y < STORY_H; y++) for (let x = 0; x < STORY_W; x++) if (Math.min(x, y, STORY_W - 1 - x, STORY_H - 1 - y) < 4) g.px(x, y, "e");
  return g;
}

function window(): Grid {
  const g = nightSky();
  g.rect(74, 0, 86, 78, "l");
  for (let y = 5; y < 78; y += 6) g.rect(74, y, 86, 1, "c");
  g.rect(72, 0, 3, 78, "C");
  g.rect(92, 14, 50, 44, "C").rect(95, 17, 44, 38, "y").rect(95, 17, 44, 4, "O");
  person(g, "player", "left", 118, 62);
  g.rect(92, 55, 50, 5, "c").rect(90, 57, 54, 3, "s"); // the sill hides the rest
  for (let y = 60; y < 78; y++) g.rect(75, y, 85, 1, y % 6 === 5 ? "c" : "l");
  g.rect(95, 26, 44, 2, "C").rect(116, 17, 2, 10, "C").rect(95, 17, 5, 38, "r").rect(134, 17, 5, 38, "r");
  hill(g, () => 76, "s", "s");
  person(g, "mistelle", "right", 48, 84);
  g.rect(58, 62, 12, 9, "e").rect(60, 64, 8, 1, "D").rect(60, 66, 8, 1, "D").rect(60, 68, 5, 1, "D"); // the letter, held up
  for (const [x, y] of [[74, 52], [80, 46], [78, 58]]) g.rect(x, y, 4, 1, "y");
  snowfall(g);
  return g;
}

function kitchen(): Grid {
  const g = new Grid(STORY_W, STORY_H, "O");
  for (let x = 6; x < STORY_W; x += 10) g.rect(x, 0, 1, 60, "l");
  g.rect(0, 58, STORY_W, 32, "c").rect(0, 57, STORY_W, 2, "C");
  // The snow has come halfway up the window.
  g.rect(56, 6, 48, 34, "C").rect(59, 9, 42, 28, "n");
  for (let x = 59; x < 101; x++) g.rect(x, 24 + ((x * 5) % 4), 1, 37 - 24 - ((x * 5) % 4), "s");
  g.rect(79, 9, 2, 28, "C").px(66, 14, "s").px(73, 19, "w").px(90, 13, "s").px(95, 18, "w");
  g.rect(14, 16, 28, 3, "l").rect(17, 9, 6, 7, "r").rect(26, 11, 5, 5, "e").rect(34, 8, 5, 8, "p"); // jars on a shelf
  g.rect(124, 0, 1, 14, "C").rect(118, 14, 13, 6, "r").rect(120, 20, 9, 2, "y");
  person(g, "player", "right", 60, 72);
  person(g, "mistelle", "left", 100, 72);
  g.rect(34, 62, 92, 12, "l").rect(34, 62, 92, 1, "y").rect(34, 74, 92, 3, "C").rect(40, 77, 5, 13, "c").rect(115, 77, 5, 13, "c");
  // Two balls of wool that do not match, and what became of them.
  g.rect(74, 58, 7, 6, "a").rect(75, 57, 5, 8, "a").px(76, 59, "p").px(78, 61, "p").rect(84, 59, 7, 6, "r").rect(85, 58, 5, 8, "r").px(86, 60, "R").px(88, 62, "R");
  for (let x = 48; x < 70; x++) g.rect(x, 67 + (x % 4 < 2 ? 0 : 1), 1, 2, x % 3 ? "a" : "r");
  return g;
}

/** The two of them on the doorstep, long after everybody else has gone to bed. */
export function drawMidnight(): Grid {
  const g = nightSky();
  hill(g, (x) => 50 + 5 * Math.sin(x / 24 + 2), "w", "s");
  for (const x of [10, 26, 42]) for (let y = 0; y < 24; y++) g.rect(x - Math.floor(y / 3), 34 + y, Math.floor(y / 3) * 2 + 1, 1, y % 7 === 6 ? "s" : "p");
  // Home, with the door left open behind them.
  g.rect(58, 0, 102, 74, "l");
  for (let y = 5; y < 74; y += 6) g.rect(58, y, 102, 1, "c");
  g.rect(56, 0, 3, 74, "C");
  g.rect(88, 10, 34, 64, "C").rect(91, 13, 28, 61, "y").rect(91, 13, 28, 5, "O").rect(119, 13, 3, 61, "r").px(120, 44, "y");
  g.rect(134, 20, 22, 22, "C").rect(136, 22, 18, 18, "y").rect(144, 22, 2, 18, "C").rect(136, 30, 18, 2, "C").rect(133, 42, 24, 3, "s");
  // A wreath by the door, with a bow.
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (Math.hypot(x, y) < 6.4 && Math.hypot(x, y) > 3) g.px(73 + x, 30 + y, (x * 3 + y * 5) % 7 === 0 ? "r" : (x + y) % 2 ? "p" : "G");
  g.rect(70, 35, 7, 2, "r").rect(73, 35, 1, 3, "R");
  // Light spills over the step and out onto the snow.
  hill(g, (x) => 74 + 2 * Math.sin(x / 18), "s", "s");
  g.rect(78, 70, 54, 6, "m").rect(78, 70, 54, 1, "s");
  for (let y = 76; y < 88; y++) g.rect(84 - (y - 76), y, 42 + (y - 76) * 2, 1, "e");
  person(g, "playerScarf", "right", 92, 79);
  person(g, "mistelle", "left", 119, 79);
  g.rect(74, 77, 62, 4, "s"); // snow over their boots
  for (const x of [100, 107]) {
    g.rect(x, 66, 4, 4, "e").rect(x, 66, 4, 1, "c");
    g.px(x + 1, 63, "w").px(x + 2, 61, "w").px(x + 1, 59, "w");
  }
  // Marshmallows, big enough to catch.
  for (let i = 1; i <= 26; i++) {
    const x = (i * 47 + ((i * i) % 19)) % 156, y = (i * 29 + ((i * 7) % 11)) % 84;
    if ((x > 80 && x < 132 && y > 40) || (x > 87 && x < 123 && y > 8)) continue;
    g.rect(x, y, 3, 2, "e").px(x + 2, y + 1, "E");
  }
  return g;
}

export const MEMORY_PICTURES: Record<MemoryId, () => Grid> = { ticket: fair, photo: wall, letter: window, bracelet: kitchen };
