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

// ------------------------------------------------ the first thing you notice

function copperUrn(): Grid {
  const g = new Grid(46, 60);
  g.rect(20, 1, 6, 3, "y").rect(17, 4, 12, 3, "O").rect(12, 7, 22, 3, "l");
  for (let y = 10; y < 46; y++) {
    const half = Math.round(12 + 5 * Math.sin(((y - 10) / 36) * Math.PI));
    for (let x = -half; x < half; x++) {
      const side = x / half;
      g.px(23 + x, y, side < -0.72 ? "l" : side < -0.5 ? "O" : side < -0.3 ? "e" : side < -0.1 ? "y" : side < 0.5 ? "O" : side < 0.8 ? "l" : "c");
    }
  }
  g.rect(8, 20, 30, 2, "l").rect(8, 36, 30, 2, "l").rect(10, 21, 26, 1, "y").rect(10, 37, 26, 1, "y");
  g.stamp([".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."], 20, 26); // a heart on its belly
  g.rect(2, 16, 5, 3, "c").rect(2, 16, 2, 12, "c").rect(2, 26, 6, 2, "c").rect(39, 16, 5, 3, "c").rect(42, 16, 2, 12, "c").rect(38, 26, 6, 2, "c");
  g.rect(21, 41, 4, 5, "y").rect(18, 41, 10, 2, "c").rect(12, 46, 22, 3, "l").rect(6, 49, 34, 9, "c").rect(6, 49, 34, 2, "l");
  g.rect(20, 47, 6, 4, "e").rect(21, 47, 4, 1, "C").px(26, 48, "e"); // a mug, waiting under the tap
  return g.outline();
}

function ladderShelves(): Grid {
  const g = bookcase(116, 66, 137);
  g.rect(2, 6, 112, 2, "y").rect(2, 8, 112, 1, "O"); // the brass rail
  for (let y = 5; y < 64; y++) {
    const x = 82 + Math.floor((y - 5) / 7);
    g.rect(x, y, 2, 1, "e").rect(x + 14, y, 2, 1, "e").px(x + 2, y, "C").px(x + 16, y, "C");
    if (y % 8 === 2) g.rect(x + 2, y, 12, 2, "E").rect(x + 2, y + 2, 12, 1, "C");
  }
  g.rect(80, 4, 6, 4, "y").rect(94, 4, 6, 4, "y").rect(88, 62, 5, 3, "n").rect(102, 62, 5, 3, "n");
  return g;
}

function recordCrates(): Grid {
  const g = new Grid(48, 26);
  for (const [i, x] of [2, 25].entries()) {
    ["r", "D", "e", "p", "O", "a", "R"].forEach((ink, k) => g.rect(x + 2 + k * 2, 2 + ((k * 3 + i) % 4), 3, 12, ink));
    g.rect(x, 11, 21, 13, "l").rect(x, 15, 21, 1, "c").rect(x, 20, 21, 1, "c").rect(x + 7, 12, 7, 2, "C");
  }
  return g.outline();
}

/** Record sleeves pinned to the wall. */
function sleeves(): Grid {
  const g = new Grid(44, 16);
  for (const [x, ink, round] of [[1, "r", "n"], [16, "p", "e"], [31, "D", "y"]] as [number, string, string][]) {
    g.rect(x, 2, 12, 12, ink).rect(x + 4, 4, 4, 8, round).rect(x + 2, 6, 8, 4, round).rect(x + 5, 7, 2, 2, ink).px(x + 6, 1, "g");
  }
  return g.outline();
}

function mailTubes(): Grid {
  const g = new Grid(124, 44);
  const pipe = (x: number, y: number, w: number, h: number) => {
    if (w > h) g.rect(x, y, w, 1, "e").rect(x, y + 1, w, 2, "y").rect(x, y + 3, w, 2, "O").rect(x, y + 5, w, 1, "l");
    else g.rect(x, y, 1, h, "e").rect(x + 1, y, 2, h, "y").rect(x + 3, y, 2, h, "O").rect(x + 5, y, 1, h, "l");
  };
  pipe(2, 6, 118, 6);
  pipe(20, 18, 74, 6);
  for (const [x, y, h] of [[20, 6, 18], [48, 18, 16], [72, 6, 28], [96, 6, 18], [108, 6, 28]]) pipe(x, y, 6, h);
  for (const [x, y] of [[19, 5], [71, 5], [95, 5], [107, 5], [19, 17], [47, 17], [71, 17], [95, 17]]) g.rect(x, y, 8, 8, "l").rect(x + 1, y + 1, 6, 6, "O").px(x + 2, y + 2, "e");
  // Glass, so you can watch the letters go by.
  for (const [x, y] of [[34, 6], [54, 18], [82, 18]]) g.rect(x, y, 12, 6, "I").rect(x + 3, y + 1, 6, 4, "e").px(x + 6, y + 3, "r");
  // Brass funnels to post things into.
  for (const x of [45, 69, 105]) g.rect(x, 33, 12, 2, "y").rect(x + 1, 35, 10, 3, "O").rect(x + 2, 38, 8, 3, "n").rect(x, 41, 12, 1, "l");
  return g.outline();
}

function globe(): Grid {
  const g = new Grid(52, 60);
  for (let y = -21; y <= 21; y++) {
    for (let x = -21; x <= 21; x++) {
      if (Math.hypot(x, y) > 21) continue;
      const land = Math.sin(x / 4 + 2) + Math.cos(y / 5 - x / 9) + Math.sin((x - y) / 3.5) * 0.7 > 0.7;
      const shaded = x + y > 13;
      g.px(26 + x, 24 + y, land ? (shaded ? "p" : "G") : shaded ? "D" : x + y < -17 ? "I" : "i");
    }
  }
  // The brass ring it swings in, and three turned legs.
  for (let a = 0; a < 360; a += 1) {
    const x = Math.round(26 + 23.5 * Math.cos((a * Math.PI) / 180));
    const y = Math.round(24 + 22.5 * Math.sin((a * Math.PI) / 180));
    if (a < 95 || a > 262) g.px(x, y, "y").px(x - 1, y, "O");
  }
  g.rect(24, 1, 4, 2, "y").rect(24, 46, 4, 6, "l").rect(12, 50, 28, 3, "c").rect(12, 50, 28, 1, "l");
  g.rect(12, 53, 3, 6, "c").rect(25, 53, 3, 6, "c").rect(37, 53, 3, 6, "c");
  return g.outline();
}

function gardenWindow(night: boolean): Grid {
  const g = new Grid(80, 58);
  g.rect(1, 3, 78, 42, "l").rect(4, 6, 72, 36, night ? "n" : "I");
  for (let i = 0; i < 26; i++) g.px(5 + ((i * 17) % 70), 7 + ((i * 11) % 28), night ? (i % 4 ? "w" : "y") : "s");
  for (let x = 4; x < 76; x++) g.rect(x, 34 - ((x * 5) % 4), 1, 8, "s");
  g.rect(27, 6, 2, 36, "l").rect(51, 6, 2, 36, "l").rect(4, 18, 72, 1, "l").rect(1, 1, 78, 3, "c");
  // Hanging baskets, in various states of hope.
  for (const [x, leaf, tip] of [[14, "G", "r"], [39, "p", "y"], [63, "l", "c"]] as [number, string, string][]) {
    g.rect(x, 4, 1, 6, "c").rect(x - 4, 12, 9, 3, "O").stamp([".L.L.L.L.", "LLLLLLLLL", "L.L...L.L"].map((row) => row.replaceAll("L", leaf)), x - 4, 9);
    g.px(x - 4, 15, leaf).px(x - 4, 16, leaf).px(x + 4, 15, leaf).px(x + 3, 10, tip).px(x - 3, 9, tip);
  }
  // A deep sill, full of pots.
  g.rect(0, 44, 80, 4, "l").rect(1, 48, 78, 9, "c").rect(0, 44, 80, 1, "e");
  const tops = [["..G..", ".GpG.", "GpGpG", ".pGp."], ["c....", ".c.c.", "..c..", "..c.."], [".r.r.", "rGrGr", ".GpG.", "..p.."], ["..c..", "..c..", "..c..", "..c.."], [".GGG.", "GpGpG", "pGpGp", ".ppp."], ["y...y", ".G.G.", ".pGp.", "..p.."], ["cc...", "..c..", ".cG..", "..G.."]];
  tops.forEach((plant, i) => {
    const x = 5 + i * 10;
    g.stamp(plant, x + 1, 33).rect(x, 37, 7, 2, ["O", "r", "D"][i % 3]).rect(x + 1, 39, 5, 5, ["O", "r", "D"][i % 3]).rect(x + 1, 39, 5, 1, "C");
  });
  return g.outline();
}

function archWindow(night: boolean): Grid {
  const g = new Grid(56, 44);
  const inside = (x: number, y: number, inset: number) => Math.abs(x - 27.5) < 26 - inset && (y > 24 || Math.hypot(x - 27.5, y - 26) < 26 - inset) && y < 42 - inset;
  for (let y = 0; y < 44; y++) {
    for (let x = 0; x < 56; x++) {
      if (!inside(x, y, 0)) continue;
      const bar = x === 27 || x === 28 || (y > 24 && (x === 14 || x === 41)) || y === 25;
      const ray = y < 25 && Math.abs(Math.abs(x - 27.5) - (25 - y)) < 1;
      g.px(x, y, !inside(x, y, 3) || bar || ray ? "w" : night ? ((x * 7 + y * 13) % 41 === 0 ? "y" : "n") : (x + y) % 19 < 3 ? "s" : "I");
    }
  }
  g.rect(1, 40, 54, 3, "g");
  return g.outline();
}

const rugOval = (w: number, h: number, ring: (d: number, x: number, y: number) => string) => {
  const g = new Grid(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot((x - w / 2 + 0.5) / (w / 2), (y - h / 2 + 0.5) / (h / 2));
    if (d < 1) g.px(x, y, ring(d, x, y));
  }
  return g;
};
/** A compass rose, for people who like to know where they are. */
const rugRound = () => rugOval(100, 66, (d, x, y) => {
  if (d > 0.93) return "y";
  if (d > 0.82) return "n";
  const across = Math.abs(x - 49.5) / 50;
  const down = Math.abs(y - 32.5) / 33;
  return across * 6 + down < 0.72 || down * 6 + across < 0.72 ? "y" : Math.abs(d - 0.5) < 0.03 ? "D" : "d";
});

function rugQuilt(): Grid {
  const g = new Grid(80, 40, "e");
  const inks = ["r", "a", "y", "p", "D", "O"];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 8; col++) {
    const x = col * 10;
    const y = row * 10;
    g.rect(x + 1, y + 1, 9, 9, inks[(col * 5 + row * 3) % 6]).rect(x + 4, y + 4, 3, 3, inks[(col * 5 + row * 3 + 2) % 6]).px(x + 5, y + 5, "e");
  }
  for (let y = 0; y < 40; y += 2) g.px(0, y, "r").px(79, y, "r");
  return g;
}

const rugPlain = () => new Grid(58, 38, "m").rect(2, 2, 54, 34, "w").rect(4, 4, 50, 1, "m").rect(4, 33, 50, 1, "m");

// ------------------------------------------------------- one person, tidily

function plainWindow(night: boolean): Grid {
  const g = new Grid(30, 26);
  g.rect(1, 1, 28, 24, "g").rect(3, 3, 24, 20, night ? "n" : "I").rect(3, 3, 24, 6, "e").rect(3, 8, 24, 1, "E"); // a blind, perfectly level
  for (let i = 0; i < 9; i++) g.px(4 + ((i * 7) % 22), 10 + ((i * 5) % 9), night ? "w" : "s");
  return g.rect(3, 20, 24, 3, "s").rect(14, 9, 1, 14, "g").outline("d");
}

function recordShelf(): Grid {
  const g = new Grid(72, 56);
  g.rect(1, 1, 70, 54, "w").rect(1, 1, 70, 1, "s");
  // Sorted by colour, from red round to blue.
  const spines = ["R", "r", "O", "y", "e", "a", "G", "p", "D", "d"];
  for (const y of [4, 21, 38]) {
    g.rect(4, y, 64, 14, "d");
    for (let x = 0; x < 62; x += 2) {
      const ink = spines[Math.floor((x / 62) * spines.length)];
      if (y !== 21 || x < 20 || x > 42) g.rect(5 + x, y + 2, 2, 12, ink).px(6 + x, y + 4, "n");
    }
  }
  // The turntable has the middle to itself.
  g.rect(27, 30, 19, 5, "l").rect(29, 28, 13, 2, "n").rect(34, 28, 3, 1, "r").rect(43, 25, 1, 5, "e").rect(40, 25, 4, 1, "e");
  return g.outline("g");
}

function paperDoor(): Grid {
  const g = new Grid(24, 44);
  g.rect(0, 0, 24, 44, "g").rect(2, 2, 20, 42, "e");
  for (const y of [12, 22, 32]) g.rect(2, y, 20, 1, "g");
  g.rect(8, 2, 1, 42, "g").rect(15, 2, 1, 42, "g").rect(18, 24, 2, 5, "d");
  return g;
}

function penDesk(): Grid {
  const g = new Grid(44, 26);
  g.rect(1, 1, 42, 11, "s").rect(1, 11, 42, 3, "w").rect(3, 14, 2, 11, "g").rect(39, 14, 2, 11, "g").rect(27, 14, 12, 5, "w").rect(32, 16, 3, 1, "g");
  g.rect(5, 3, 13, 7, "e").rect(6, 5, 8, 1, "w").rect(6, 7, 10, 1, "w").rect(5, 11, 11, 1, "n").rect(15, 11, 2, 1, "y"); // a pen, exactly parallel
  return g.outline("d");
}

function fern(): Grid {
  const g = new Grid(22, 36);
  for (const [dx, lift] of [[-9, 6], [-6, 0], [-2, -3], [2, -3], [6, 0], [9, 6]]) {
    for (let t = 0; t <= 20; t++) {
      const x = Math.round(11 + (dx * t) / 20);
      const y = Math.round(25 - (t / 20) * (18 - lift) - Math.sin((t / 20) * Math.PI) * 5);
      g.px(x, y, "p").px(x - 1, y + (t % 2), "G").px(x + 1, y + ((t + 1) % 2), t % 3 ? "G" : "p");
    }
  }
  g.rect(5, 24, 12, 3, "s").rect(6, 27, 10, 8, "s").rect(6, 27, 10, 1, "w").rect(13, 28, 3, 7, "w");
  return g.outline("P");
}

function lowBed(): Grid {
  const g = new Grid(44, 34);
  g.rect(1, 3, 42, 28, "l").rect(1, 31, 42, 2, "c").rect(3, 4, 40, 25, "s");
  g.rect(5, 6, 9, 21, "e").rect(13, 6, 1, 21, "w").rect(18, 4, 25, 25, "D").rect(18, 4, 3, 25, "m").rect(35, 4, 1, 25, "d");
  return g.outline("d");
}

function plainChair(): Grid {
  const g = new Grid(22, 24);
  g.rect(3, 1, 16, 11, "l").rect(5, 3, 12, 7, "D").rect(3, 12, 16, 5, "D").rect(3, 12, 16, 1, "m").rect(3, 17, 2, 6, "l").rect(17, 17, 2, 6, "l");
  return g.outline("d");
}

function cube(): Grid {
  const g = new Grid(22, 20);
  g.rect(1, 1, 20, 9, "s").rect(1, 10, 20, 9, "w").rect(1, 10, 20, 1, "g");
  return g.outline("d");
}

function lowBench(): Grid {
  const g = new Grid(48, 16);
  g.rect(1, 1, 46, 7, "l").rect(1, 1, 46, 1, "O").rect(1, 8, 46, 2, "c").rect(4, 10, 3, 5, "c").rect(41, 10, 3, 5, "c");
  return g.outline("d");
}

/** Bram's: a brick dome with a fire that never quite goes out. */
function bigOven(): Grid {
  const g = new Grid(92, 70);
  g.rect(38, 1, 16, 14, "r").rect(37, 1, 18, 3, "c");
  // The dome, course by course.
  for (let y = 8; y < 69; y++) {
    const half = y > 40 ? 44 : Math.round(44 * Math.sqrt(1 - ((40 - y) / 33) ** 2));
    for (let x = 46 - half; x < 46 + half; x++) {
      const course = Math.floor(y / 5);
      const seam = y % 5 === 4 || (x + (course % 2) * 5) % 10 === 0;
      g.px(x, y, seam ? "R" : (x * 3 + course * 7) % 13 === 0 ? "O" : "r");
    }
  }
  g.rect(2, 56, 88, 4, "m").rect(2, 59, 88, 1, "g");
  // The mouth, a ring of pale stone round the fire.
  for (let y = 22; y < 56; y++) {
    for (let x = 18; x < 74; x++) {
      const far = y > 42 ? Math.abs(x - 45.5) / 26 : Math.hypot((x - 45.5) / 26, (y - 42) / 20);
      if (far > 1) continue;
      const deep = far + (55 - y) / 60;
      g.px(x, y, far > 0.84 ? ((x + y) % 7 === 0 ? "g" : "m") : deep > 0.98 ? "n" : deep > 0.8 ? "C" : deep > 0.62 ? "R" : "O");
    }
  }
  for (let x = 28; x < 64; x++) {
    const tall = 5 + ((x * 7) % 5) + Math.round(6 * Math.sin(((x - 28) / 36) * Math.PI));
    g.rect(x, 55 - tall, 1, tall, "O").rect(x, 55 - Math.round(tall * 0.7), 1, Math.round(tall * 0.7), "y").rect(x, 55 - Math.round(tall * 0.3), 1, Math.round(tall * 0.3), "e");
  }
  g.rect(26, 54, 40, 2, "c");
  // A loaf-shaped plate over the arch, and a peel leaning by.
  g.rect(40, 14, 12, 5, "y").rect(41, 13, 10, 1, "y").rect(43, 15, 1, 3, "O").rect(46, 15, 1, 3, "O").rect(49, 15, 1, 3, "O");
  g.rect(81, 22, 2, 45, "l").rect(78, 14, 8, 12, "l").rect(79, 15, 6, 10, "E");
  return g.outline();
}

const loaf = (g: Grid, x: number, y: number, w: number, ink = "l") =>
  g.rect(x, y + 1, w, 4, ink).rect(x + 1, y, w - 2, 1, ink).rect(x + 2, y + 1, w - 4, 1, "O").px(x + 2, y + 3, "E").px(x + w - 3, y + 3, "E");

function breadShelf(): Grid {
  const g = new Grid(50, 26);
  g.rect(1, 9, 48, 2, "c").rect(1, 22, 48, 2, "c").rect(3, 11, 2, 3, "C").rect(45, 11, 2, 3, "C");
  loaf(g, 4, 4, 12); loaf(g, 18, 4, 10, "c"); loaf(g, 32, 4, 13);
  loaf(g, 5, 17, 10, "c"); loaf(g, 19, 17, 14); loaf(g, 36, 17, 9);
  for (const [x, y] of [[9, 12], [22, 12], [37, 12]]) g.rect(x, y, 4, 3, "e").px(x + 1, y + 1, "g");
  return g;
}

function flourSacks(): Grid {
  const g = new Grid(40, 28);
  for (const [x, y, w, h] of [[1, 8, 19, 19], [20, 10, 19, 17], [11, 2, 18, 16]]) {
    g.rect(x, y + 2, w, h - 2, "e").rect(x + 2, y, w - 4, 2, "E").rect(x + w - 3, y + 3, 2, h - 4, "E").rect(x, y + h - 1, w, 1, "E");
    g.rect(x + 4, y + 7, w - 9, 1, "O").rect(x + 5, y + 9, w - 11, 1, "O").rect(x + 3, y + 1, w - 6, 1, "l");
  }
  return g.outline();
}

function coolingRack(): Grid {
  const g = new Grid(34, 44);
  g.rect(2, 1, 2, 42, "g").rect(30, 1, 2, 42, "g");
  for (let row = 0; row < 4; row++) {
    const y = 8 + row * 10;
    g.rect(3, y, 28, 2, "m");
    for (let i = 0; i < 4; i++) g.rect(5 + i * 6, y - 4, 5, 4, row % 2 ? "l" : "O").rect(6 + i * 6, y - 5, 3, 1, row % 2 ? "l" : "O").px(7 + i * 6, y - 3, "e");
  }
  return g.outline();
}

function doughTable(): Grid {
  const g = legs(top(78, 32, 13, "E", "c"), 8);
  g.rect(8, 3, 22, 10, "e").rect(10, 2, 18, 1, "e").rect(9, 12, 20, 1, "E").rect(13, 5, 1, 6, "r").rect(24, 5, 1, 6, "r"); // dough under a cloth
  g.rect(36, 5, 16, 6, "s").px(35, 7, "s").px(53, 8, "s").px(40, 4, "s"); // flour
  g.rect(42, 7, 2, 2, "E").px(41, 6, "E").px(43, 5, "E").px(45, 6, "E"); // a small handprint
  g.rect(58, 6, 14, 3, "l").rect(55, 7, 3, 1, "c").rect(72, 7, 3, 1, "c"); // a rolling pin
  return g.outline();
}

function butterChurn(): Grid {
  const g = new Grid(20, 34);
  g.rect(9, 1, 2, 12, "l").rect(6, 3, 8, 2, "l").rect(4, 12, 12, 21, "l").rect(3, 18, 14, 14, "l");
  g.rect(3, 16, 14, 2, "g").rect(3, 27, 14, 2, "g").rect(4, 12, 12, 2, "O").rect(7, 19, 1, 8, "c").rect(12, 19, 1, 8, "c");
  return g.outline();
}

/** An easel in the bookshop, with cards pinned to it. */
function picksBoard(): Grid {
  const g = new Grid(26, 38);
  g.rect(4, 26, 2, 11, "c").rect(20, 26, 2, 11, "c").rect(12, 28, 2, 7, "C");
  g.rect(1, 1, 24, 27, "l").rect(3, 3, 20, 23, "O");
  for (const [x, y, ink] of [[4, 5, "e"], [14, 4, "s"], [8, 15, "e"]] as [number, number, string][]) {
    g.rect(x, y, 8, 9, ink).rect(x + 1, y + 3, 6, 1, "g").rect(x + 1, y + 5, 5, 1, "g").rect(x + 1, y + 7, 4, 1, "g").rect(x + 3, y, 2, 2, "r");
  }
  return g.outline();
}

function mailSack(): Grid {
  const g = new Grid(26, 28);
  g.rect(3, 11, 20, 15, "E").rect(2, 16, 22, 9, "E").rect(5, 9, 16, 2, "l").rect(19, 13, 3, 12, "l").rect(3, 25, 20, 1, "l");
  g.rect(6, 3, 8, 6, "e").px(7, 4, "g").px(12, 4, "g").px(8, 5, "g").px(11, 5, "g").rect(14, 5, 7, 4, "i").rect(10, 6, 5, 3, "s").px(12, 7, "r");
  g.rect(8, 16, 9, 6, "D").rect(9, 17, 7, 1, "e").px(12, 19, "e").px(12, 20, "e");
  return g.outline();
}

function coatStand(): Grid {
  const g = new Grid(20, 40);
  g.rect(9, 2, 2, 34, "c").rect(3, 5, 14, 2, "c").rect(3, 3, 2, 3, "l").rect(15, 3, 2, 3, "l").rect(8, 1, 4, 2, "l").rect(4, 36, 12, 2, "C").rect(7, 34, 6, 2, "c");
  return g.outline();
}

export const FURNITURE: Record<string, () => Grid> = {
  bigOven, breadShelf, flourSacks, coolingRack, doughTable, butterChurn, picksBoard, mailSack, coatStand,
  copperUrn, ladderShelves, recordCrates, sleeves, mailTubes, globe, rugRound, rugQuilt, rugPlain,
  recordShelf, paperDoor, penDesk, fern, lowBed, plainChair, cube, lowBench,
  gardenWindow: () => gardenWindow(false),
  gardenWindowNight: () => gardenWindow(true),
  archWindow: () => archWindow(false),
  archWindowNight: () => archWindow(true),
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
  window: () => pane("I", false),
  windowPlain: () => plainWindow(false),
  windowPlainNight: () => plainWindow(true),
  windowNight: () => pane("n", true),
  rugRed: () => rug(74, 34, "r", "R"),
  rugGreen: () => rug(84, 34, "p", "P"),
  rugBlue: () => rug(74, 34, "D", "d"),
};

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
