/** Everything that stands in a room. Lit things come in pairs: "lamp" and "lampOn". */
import { ditherAt, Grid } from "./grid";

const SPINES = ["r", "p", "d", "c", "R", "D", "l", "P", "O", "g"];

/** A plain board top with a front, for anything table-like. */
function top(w: number, h: number, depth: number, ink = "l", front = "c"): Grid {
  const g = new Grid(w, h);
  const y = h - 1 - depth;
  g.rect(1, 1, w - 2, y, ink).rect(1, y, w - 2, 1, "C").rect(2, y + 1, w - 4, depth - 1, front);
  for (let x = 6; x < w - 4; x += 9) g.rect(x, 2, 5, 1, front === "c" ? "O" : ink);
  return g;
}

function legs(g: Grid, depth: number): Grid {
  const y = g.h - depth + 1;
  g.rect(5, y, g.w - 10, depth, ".");
  return g;
}

function bed(): Grid {
  const g = new Grid(32, 46);
  g.rect(1, 1, 30, 9, "c").rect(3, 3, 26, 5, "l");
  g.rect(2, 9, 28, 34, "e").rect(5, 11, 22, 8, "s").rect(5, 18, 22, 1, "w");
  // A patchwork quilt.
  for (let y = 21; y < 42; y++) {
    for (let x = 2; x < 30; x++) {
      const patch = (Math.floor((x - 2) / 7) + Math.floor((y - 21) / 7)) % 3;
      const seam = (x - 2) % 7 === 0 || (y - 21) % 7 === 0;
      g.px(x, y, seam ? "R" : ["r", "e", "p"][patch]);
    }
  }
  g.rect(2, 20, 28, 2, "E").rect(1, 42, 30, 3, "c");
  return g.outline();
}

function hearth(lit: boolean): Grid {
  const g = new Grid(44, 48);
  g.rect(5, 1, 34, 14, "m").rect(2, 13, 40, 4, "l").rect(2, 16, 40, 1, "C").rect(3, 17, 38, 28, "m");
  for (let y = 2; y < 45; y += 5) {
    for (let x = 4 + ((y * 3) % 8); x < 34; x += 9) g.rect(x, y, 4, 1, "g");
  }
  g.rect(10, 23, 24, 22, "n").rect(12, 21, 20, 2, "n").rect(1, 44, 42, 3, "g");
  g.rect(13, 40, 18, 3, "c").rect(15, 38, 14, 2, "C");
  if (lit) {
    g.stamp([
      "......y.......", ".....yy...y...", "..y..yOy..yy..", "..yy.yOyy.Oy..", ".yOyyOeOyyOOy.",
      ".yOOOeeeOOeOy.", "yOeeOeseOeeOOy", "yOeeeeseeeeeOy", ".OOeeeeeeeeOO.",
    ], 15, 31);
  } else g.px(18, 40, "r").px(24, 41, "R").px(27, 40, "r");
  // Two stockings, and holly along the shelf.
  for (const [x, ink] of [[5, "r"], [35, "p"]] as [number, string][]) {
    g.rect(x, 18, 4, 2, "s").rect(x, 20, 4, 5, ink).rect(x, 24, 5, 3, ink);
  }
  for (let x = 6; x < 39; x += 4) g.rect(x, 12, 3, 1, x % 8 ? "p" : "G").px(x + 1, 11, "r");
  return g.outline();
}

function smallTree(lit: boolean): Grid {
  const g = new Grid(30, 44);
  g.rect(11, 36, 8, 6, "r").rect(11, 36, 8, 1, "e").rect(13, 32, 4, 4, "c");
  for (const [y0, h, from, to] of [[20, 14, 5, 13], [11, 12, 3, 10], [4, 10, 1, 7]]) {
    for (let i = 0; i < h; i++) {
      const half = Math.round(from + ((to - from) * i) / (h - 1));
      for (let x = -half; x < half; x++) g.px(15 + x, y0 + i, i === h - 1 || (x * 3 + i * 5) % 11 === 0 ? "P" : x < -half / 3 ? "G" : "p");
    }
  }
  for (const [x, y, ink] of [[12, 12, "r"], [18, 18, "D"], [9, 21, "a"], [15, 25, "r"], [21, 29, "a"], [8, 30, "D"], [13, 31, "y"]] as [number, number, string][]) {
    g.rect(x, y, 2, 2, ink);
    if (lit) g.px(x, y, "s").px(x + 3, y + 1, "y").px(x - 2, y + 2, "e");
  }
  g.outline();
  g.stamp(["..y..", "yyeyy", ".yyy.", ".y.y."], 13, 1);
  return g;
}

function floorLamp(lit: boolean): Grid {
  const g = new Grid(16, 34);
  g.rect(7, 12, 2, 19, "c").rect(4, 30, 8, 2, "C");
  for (let y = 0; y < 10; y++) g.rect(5 - Math.floor(y / 3), 2 + y, 6 + Math.floor(y / 3) * 2, 1, lit ? (y < 7 ? "y" : "e") : y < 7 ? "E" : "w");
  return g.outline();
}

function deskLamp(lit: boolean): Grid {
  const g = new Grid(14, 16);
  g.rect(2, 2, 10, 5, lit ? "a" : "p").rect(3, 2, 8, 1, "G").rect(3, 7, 8, 1, lit ? "e" : "P").rect(6, 8, 2, 5, "l").rect(4, 13, 6, 1, "c");
  return g.outline();
}

function desk(): Grid {
  const g = legs(top(40, 28, 13), 8);
  g.rect(4, 3, 11, 8, "e").rect(9, 3, 1, 8, "E").rect(5, 5, 3, 1, "g").rect(11, 5, 3, 1, "g").rect(5, 7, 3, 1, "g");
  g.rect(20, 3, 7, 6, "c").rect(21, 4, 5, 4, "r"); // the journal
  g.rect(32, 5, 4, 4, "d").rect(33, 1, 1, 5, "e").px(34, 1, "w"); // a quill in ink
  g.rect(24, 17, 12, 4, "l").rect(29, 18, 2, 1, "y");
  return g.outline();
}

function wrappingTable(): Grid {
  const g = legs(top(46, 30, 13), 8);
  ["r", "p", "d", "y"].forEach((ink, i) => {
    g.rect(4 + i * 6, 3, 4, 11, ink).rect(4 + i * 6, 3, 4, 1, "e").rect(5 + i * 6, 6, 1, 6, "s");
  });
  g.rect(30, 6, 5, 1, "g").rect(30, 9, 5, 1, "g").px(34, 7, "r").px(34, 8, "r").px(35, 7, "r"); // scissors
  return g.outline();
}

const ribbonSpool = () => Grid.from([".nnnnn.", "neeeeen", "nrrrrrn", "nrRrrrn", "nrrrRrn", "neeeeen", ".nnnnnr", "......r"]);
const cinnamonJar = () => Grid.from([".l.l.c.", "nlclcln", "nlclcln", "niiiiin", "niIcIin", "niclcin", "niclcin", ".nnnnn."]);
const strayStamp = () => Grid.from(["nnnnnnn", "nsasasn", "narrran", "nsrersn", "narrran", "nsasasn", "nnnnnnn"]);

function armchair(ink: string, shade: string): Grid {
  const g = new Grid(28, 30);
  g.rect(4, 1, 20, 14, ink).rect(6, 3, 16, 10, shade).rect(2, 11, 5, 15, ink).rect(21, 11, 5, 15, ink);
  g.rect(7, 14, 14, 8, ink).rect(7, 21, 14, 5, shade).rect(8, 14, 12, 1, "e");
  g.rect(9, 9, 10, 7, "y").rect(10, 10, 8, 5, "O").px(13, 12, "e").px(14, 12, "e"); // a cushion
  g.rect(3, 26, 3, 2, "C").rect(22, 26, 3, 2, "C");
  return g.outline();
}

function bookcase(w: number, h: number, seed: number): Grid {
  const g = new Grid(w, h);
  g.rect(1, 1, w - 2, h - 2, "c").rect(3, 3, w - 6, h - 6, "C").rect(1, 1, w - 2, 1, "l");
  let n = seed;
  for (let y = 4; y + 9 < h; y += 11) {
    for (let x = 4; x < w - 5; ) {
      n = (n * 73 + 41) % 997;
      const thick = 1 + (n % 3);
      const tall = 5 + (n % 4);
      if (n % 9 !== 0) {
        g.rect(x, y + 9 - tall, Math.min(thick, w - 4 - x), tall, SPINES[n % SPINES.length]);
        if (thick > 1) g.px(x, y + 11 - tall, "e");
      }
      x += thick + (n % 5 === 0 ? 1 : 0);
    }
    g.rect(3, y + 9, w - 6, 2, "l");
  }
  return g.outline();
}

function mugShelf(): Grid {
  const g = new Grid(52, 20);
  g.rect(1, 9, 50, 2, "l").rect(1, 18, 50, 1, "l");
  ["r", "e", "p", "y", "d", "e", "a"].forEach((ink, i) => {
    g.rect(3 + i * 7, 4, 4, 5, ink).px(7 + i * 7, 6, ink);
    g.rect(4 + i * 7, 13, 3, 5, ["e", "a", "r", "e", "O", "p", "r"][i]);
  });
  return g;
}

function stove(): Grid {
  const g = new Grid(38, 44);
  g.rect(15, 1, 6, 14, "n").rect(16, 1, 1, 14, "D");
  g.rect(2, 16, 34, 26, "d").rect(2, 16, 34, 7, "D").rect(2, 23, 34, 1, "n");
  g.rect(5, 26, 17, 12, "n").rect(7, 28, 13, 8, "O").rect(8, 32, 11, 4, "y").rect(5, 25, 17, 1, "g");
  g.rect(25, 27, 8, 4, "n").rect(25, 33, 8, 4, "n").px(29, 28, "y").px(29, 34, "y");
  // A copper pan of cocoa, keeping warm.
  g.rect(20, 12, 12, 7, "O").rect(21, 12, 10, 2, "c").rect(20, 17, 12, 2, "l").rect(32, 13, 4, 2, "C");
  g.rect(4, 42, 4, 1, "n").rect(30, 42, 4, 1, "n");
  return g.outline();
}

function worktop(w: number): Grid {
  const g = top(w, 30, 17, "E", "c");
  for (let x = 4; x < w - 6; x += 16) g.rect(x, 15, 13, 11, "l").rect(x + 5, 17, 3, 1, "y");
  return g.outline();
}

function cafeCounter(w: number): Grid {
  const g = top(w, 30, 18, "l", "c");
  for (let x = 6; x < w - 4; x += 8) g.rect(x, 14, 1, 14, "C");
  // Buns under glass, a till and a tip saucer.
  g.rect(14, 1, 26, 10, "I").rect(15, 6, 24, 5, "i").rect(14, 1, 26, 1, "s");
  for (let x = 17; x < 38; x += 7) g.rect(x, 6, 5, 4, "O").rect(x + 1, 5, 3, 1, "l").px(x + 2, 6, "e");
  g.rect(56, 2, 12, 9, "r").rect(58, 3, 8, 3, "e").rect(58, 7, 8, 2, "R").px(62, 4, "p");
  g.rect(2, 12, w - 4, 2, "p");
  for (let x = 4; x < w - 4; x += 6) g.px(x, 13, "r").px(x + 3, 12, "G");
  return g.outline();
}

function menuBoard(): Grid {
  const g = new Grid(34, 34);
  g.rect(1, 3, 32, 28, "c").rect(3, 5, 28, 24, "n").rect(9, 8, 16, 1, "y");
  for (const [y, w] of [[12, 14], [15, 11], [18, 15], [22, 9], [25, 12]]) g.rect(6, y, w, 1, "e").rect(25, y, 3, 1, "a");
  g.rect(8, 1, 18, 2, "p").px(12, 1, "r").px(17, 2, "r").px(22, 1, "r");
  return g.outline();
}

function cafeTable(cloth: string, shade: string): Grid {
  const g = new Grid(32, 24);
  g.rect(3, 1, 26, 13, cloth).rect(2, 3, 28, 10, cloth).rect(2, 13, 28, 4, shade);
  for (let x = 4; x < 29; x += 4) g.rect(x, 14, 2, 3, "e");
  g.rect(14, 17, 4, 5, "c").rect(11, 21, 10, 2, "C");
  g.rect(6, 4, 5, 4, "e").rect(7, 4, 3, 1, "c").px(11, 5, "e"); // a mug
  g.rect(15, 3, 3, 5, "I").rect(15, 1, 1, 3, "p").px(16, 1, "r").px(17, 2, "r"); // a sprig
  g.rect(21, 5, 6, 3, "s").rect(22, 5, 4, 2, "O");
  return g.outline();
}

function chair(): Grid {
  const g = new Grid(16, 22);
  g.rect(2, 1, 12, 9, "l").rect(4, 3, 3, 6, "c").rect(9, 3, 3, 6, "c").rect(2, 10, 12, 5, "r").rect(2, 10, 12, 1, "e").rect(2, 15, 2, 6, "c").rect(12, 15, 2, 6, "c");
  return g.outline();
}

function pane(sky: string, night: boolean): Grid {
  const g = new Grid(30, 26);
  g.rect(1, 1, 28, 24, "C").rect(3, 3, 24, 19, sky);
  for (let i = 0; i < 12; i++) g.px(4 + ((i * 7) % 22), 4 + ((i * 11) % 15), night ? (i % 3 ? "w" : "y") : "s");
  for (let x = 3; x < 27; x++) g.rect(x, 19 - ((x * 5) % 3), 1, 4, "s");
  g.rect(14, 3, 2, 19, "C").rect(3, 11, 24, 1, "C").rect(1, 22, 28, 3, "l");
  g.rect(3, 3, 4, 17, "r").rect(23, 3, 4, 17, "r").rect(5, 3, 1, 17, "R").rect(24, 3, 1, 17, "R").rect(2, 1, 26, 2, "c");
  return g.outline();
}

function recordPlayer(on: boolean): Grid {
  const g = new Grid(28, 34);
  g.rect(2, 13, 24, 18, "c").rect(4, 17, 20, 11, "C").rect(3, 31, 3, 2, "C").rect(22, 31, 3, 2, "C");
  for (let x = 5; x < 23; x += 2) g.rect(x, 18, 1, 9, "l");
  g.rect(4, 8, 20, 6, "l").rect(6, 8, 13, 5, "n").rect(11, 10, 3, 1, "r");
  if (on) g.px(8, 9, "g").px(16, 11, "g").rect(17, 9, 5, 1, "e");
  else g.rect(21, 7, 1, 5, "e");
  if (on) g.stamp(["..yy.", "..y.y", "..y..", "yyy..", "yy..."], 20, 1);
  return g.outline();
}

function pigeonholes(): Grid {
  const g = new Grid(60, 40);
  g.rect(1, 1, 58, 38, "c");
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 7; c++) {
      const x = 3 + c * 8;
      const y = 3 + r * 9;
      g.rect(x, y, 7, 7, "C");
      if ((r * 5 + c * 3) % 4) g.rect(x + 1, y + 3, 5, 4, (r + c) % 3 ? "e" : "E").px(x + 3, y + 5, (r + c) % 2 ? "r" : "d");
    }
  }
  return g.outline();
}

function parcels(): Grid {
  const g = new Grid(36, 36);
  const box = (x: number, y: number, w: number, h: number, ink: string, bow: string) => {
    g.rect(x, y, w, h, ink).rect(x, y, w, 2, "e").rect(x + Math.floor(w / 2), y, 2, h, bow).rect(x, y + Math.floor(h / 2), w, 1, bow);
    g.rect(x + w - 1, y, 1, h, "C").rect(x, y + h - 1, w, 1, "C");
  };
  box(2, 18, 18, 16, "l", "r");
  box(20, 22, 14, 12, "E", "p");
  box(5, 6, 13, 12, "O", "d");
  box(21, 12, 11, 10, "p", "y");
  return g.outline();
}

function postCounter(): Grid {
  const g = top(76, 30, 18, "l", "r");
  for (let x = 9; x < 66; x += 12) g.rect(x, 15, 9, 10, "R").rect(x + 1, 16, 7, 8, "r");
  g.rect(8, 3, 10, 3, "g").rect(12, 1, 2, 8, "g").rect(7, 8, 12, 3, "d").rect(8, 1, 10, 2, "s"); // scales
  g.rect(30, 5, 9, 6, "e").rect(31, 6, 9, 6, "E").px(38, 7, "r"); // letters
  g.rect(52, 6, 4, 5, "c").rect(53, 3, 2, 3, "C").rect(60, 7, 8, 4, "d").rect(61, 8, 6, 2, "n"); // stamp and pad
  return g.outline();
}

function readingTable(): Grid {
  const g = legs(top(84, 32, 12), 7);
  g.rect(6, 5, 12, 8, "e").rect(12, 5, 1, 8, "E").rect(7, 7, 4, 1, "g").rect(14, 7, 3, 1, "g");
  g.rect(60, 6, 9, 7, "d").rect(61, 6, 7, 1, "D").rect(72, 4, 5, 6, "p").rect(73, 1, 1, 4, "y").rect(75, 2, 1, 3, "y"); // sharpened pencils
  return g.outline();
}

function rug(w: number, h: number, ink: string, edge: string): Grid {
  const g = new Grid(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = Math.hypot((x - w / 2 + 0.5) / (w / 2), (y - h / 2 + 0.5) / (h / 2));
      if (d < 1) g.px(x, y, d > 0.88 ? "e" : d > 0.7 ? edge : d > 0.62 ? "e" : (x + y) % 6 ? ink : edge);
    }
  }
  return g;
}

function plantStand(): Grid {
  const g = new Grid(36, 48);
  g.rect(2, 26, 32, 3, "l").rect(2, 42, 32, 3, "l").rect(4, 29, 2, 17, "c").rect(30, 29, 2, 17, "c");
  const pot = (x: number, y: number, ink: string) => g.rect(x, y, 9, 2, ink).rect(x + 1, y + 2, 7, 5, ink).rect(x + 1, y + 2, 7, 1, "C");
  pot(4, 19, "O");
  pot(21, 19, "r");
  pot(13, 35, "D");
  g.stamp(["...G....", "..GpG..G", "G.pGp.Gp", "pGpppGp.", ".ppGppp.", "..pppp.."], 4, 13);
  // This one is trying its best.
  g.stamp(["c......", "cc..c..", ".c.cc..", ".ccc...", "..c..G.", "..c.Gp.", "..cGp.."], 22, 12);
  g.stamp(["r..G..r", ".G.p.G.", ".pGpGp.", "..ppp.."], 14, 31);
  return g.outline();
}

function sideboard(): Grid {
  const g = top(60, 28, 17);
  for (const x of [4, 31]) g.rect(x, 13, 24, 12, "l").rect(x + 1, 14, 22, 10, "c").rect(x + 11, 18, 3, 2, "y");
  return g.outline();
}

function photoWall(): Grid {
  const g = new Grid(64, 24);
  const frame = (x: number, y: number, w: number, h: number, sky: string, land: string) =>
    g.rect(x, y, w, h, "l").rect(x + 1, y + 1, w - 2, h - 2, sky).rect(x + 1, y + h - 4, w - 2, 3, land);
  frame(1, 4, 14, 12, "y", "s");
  g.rect(6, 8, 2, 4, "r").rect(9, 8, 2, 4, "p"); // two small people in the snow
  frame(19, 1, 11, 14, "D", "p");
  frame(34, 6, 15, 12, "a", "d");
  frame(53, 2, 10, 13, "e", "r");
  frame(21, 17, 9, 7, "I", "w");
  return g.outline();
}

function kitchenDoor(): Grid {
  const g = new Grid(36, 46);
  g.rect(0, 2, 36, 44, "l").rect(2, 4, 32, 42, "c").rect(4, 6, 28, 40, "y");
  g.rect(4, 6, 28, 14, "O").rect(4, 34, 28, 12, "E");
  for (let x = 4; x < 32; x += 7) g.rect(x, 34, 1, 12, "l");
  // Pans on hooks, and a beaded curtain pulled to each side.
  g.rect(9, 10, 18, 1, "c").rect(10, 11, 5, 4, "d").rect(18, 11, 4, 5, "R").rect(24, 11, 3, 3, "d");
  for (let y = 6; y < 40; y++) g.px(5, y, y % 3 ? "r" : "e").px(7, y - (y > 30 ? 6 : 0), y % 3 ? "p" : "e").px(30, y, y % 3 ? "r" : "e").px(28, y - (y > 30 ? 6 : 0), y % 3 ? "p" : "e");
  return g;
}

function smallTable(cloth: string, shade: string): Grid {
  const g = new Grid(26, 26);
  g.rect(3, 2, 20, 10, cloth).rect(2, 4, 22, 7, cloth).rect(2, 11, 22, 4, shade).rect(11, 15, 4, 8, "c").rect(8, 22, 10, 2, "C");
  for (let x = 4; x < 23; x += 4) g.rect(x, 12, 2, 3, "e");
  return g.outline();
}

function bench(): Grid {
  const g = new Grid(30, 18);
  g.rect(1, 1, 28, 4, "l").rect(1, 1, 28, 2, "s").rect(3, 5, 2, 4, "c").rect(25, 5, 2, 4, "c");
  g.rect(1, 9, 28, 3, "l").rect(1, 9, 28, 1, "w").rect(3, 12, 2, 5, "c").rect(25, 12, 2, 5, "c");
  return g.outline();
}

const letter = () => Grid.from([".nnnnnnn", "neeeeeen", "nEeeeeEn", "neErrEen", ".sseesss"]);

function trunk(): Grid {
  const g = new Grid(38, 26);
  g.rect(1, 1, 36, 10, "l").rect(1, 11, 36, 14, "c").rect(1, 11, 36, 1, "C");
  for (const x of [6, 29]) g.rect(x, 1, 3, 24, "C").px(x + 1, 6, "y").px(x + 1, 18, "y");
  g.rect(17, 10, 4, 5, "y").px(18, 12, "n");
  return g.outline();
}

export const FURNITURE: Record<string, () => Grid> = {
  bed, desk, wrappingTable, ribbonSpool, cinnamonJar, strayStamp, stove, menuBoard, chair, pigeonholes, parcels, postCounter,
  readingTable, mugShelf,
  bench, letter, plantStand, sideboard, photoWall, kitchenDoor, trunk,
  writingDesk: () => legs(top(44, 28, 13), 8).outline(),
  smallTable: () => smallTable("p", "P"),
  stool: () => smallTable("e", "E"),
  hearth: () => hearth(false),
  hearthOn: () => hearth(true),
  smallTree: () => smallTree(false),
  smallTreeOn: () => smallTree(true),
  floorLamp: () => floorLamp(false),
  floorLampOn: () => floorLamp(true),
  deskLamp: () => deskLamp(false),
  deskLampOn: () => deskLamp(true),
  recordPlayer: () => recordPlayer(false),
  recordPlayerOn: () => recordPlayer(true),
  armchair: () => armchair("r", "R"),
  armchairGreen: () => armchair("p", "P"),
  bookcase: () => bookcase(34, 40, 7),
  bookcaseWide: () => bookcase(58, 40, 23),
  bookcaseTall: () => bookcase(44, 51, 311),
  worktop: () => worktop(84),
  cafeCounter: () => cafeCounter(130),
  tableRed: () => cafeTable("r", "R"),
  tableGreen: () => cafeTable("p", "P"),
  tableBlue: () => cafeTable("D", "d"),
  windowDay: () => pane("I", false),
  windowNight: () => pane("n", true),
  rugRed: () => rug(74, 34, "r", "R"),
  rugGreen: () => rug(84, 34, "p", "P"),
  rugBlue: () => rug(74, 34, "D", "d"),
};

/** The empty room: papered wall, boards underfoot, and a gap where the door is. */
export function roomShell({ w, h, wall, doorX, paper, trim, floor }: {
  w: number; h: number; wall: number; doorX: number; paper: [string, string]; trim: string; floor: [string, string];
}): Grid {
  const g = new Grid(w, h, "n");
  g.rect(4, 4, w - 8, h - 8, floor[0]);
  for (let y = wall; y < h - 4; y += 8) {
    g.rect(4, y, w - 8, 1, floor[1]);
    for (let x = 4 + ((y * 7) % 37); x < w - 4; x += 41) g.rect(x, y, 1, 8, floor[1]);
  }
  g.rect(4, 4, w - 8, wall - 4, paper[0]);
  for (let x = 8; x < w - 4; x += 8) {
    g.rect(x, 6, 1, wall - 16, paper[1]);
    for (let y = 10 + (x % 16) / 2; y < wall - 12; y += 10) g.rect(x + 3, y, 2, 2, paper[1]);
  }
  g.rect(4, wall - 11, w - 8, 10, trim).rect(4, wall - 11, w - 8, 1, "e").rect(4, wall - 1, w - 8, 2, "C");
  for (let x = 10; x < w - 6; x += 10) g.rect(x, wall - 9, 1, 8, "C");
  // Beams around the edge.
  g.rect(0, 0, w, 4, "C").rect(0, 0, 4, h, "C").rect(w - 4, 0, 4, h, "C").rect(0, h - 4, w, 4, "C");
  g.rect(3, 3, w - 6, 1, "l").rect(3, 3, 1, h - 6, "c").rect(w - 4, 3, 1, h - 6, "c");
  // Snowlight falls in through the doorway.
  g.rect(doorX - 13, h - 4, 26, 4, "w").rect(doorX - 14, h - 5, 1, 5, "l").rect(doorX + 13, h - 5, 1, 5, "l");
  return g;
}

/** A soft round pool of lamplight, dithered. */
export function glow(): Grid {
  const g = new Grid(112, 112);
  for (let y = 0; y < 112; y++) {
    for (let x = 0; x < 112; x++) {
      const near = 1 - Math.hypot(x - 56, y - 56) / 56;
      if (near > 0 && near * 1.5 > ditherAt(x, y)) g.px(x, y, "y");
    }
  }
  return g;
}
