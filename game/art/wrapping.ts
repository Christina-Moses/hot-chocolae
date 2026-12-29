/** Wrapped presents, in any paper and any ribbon. */
import { Grid } from "./grid";

type Pattern = (x: number, y: number) => string;

const every = (n: number, m: number) => ((n % m) + m) % m === 0;

const PAPERS: Record<string, Pattern> = {
  leaves: (x, y) => (every(x - y, 7) && !every(y, 6) ? "p" : every(x + y, 7) && !every(y, 6) ? "G" : "e"),
  ripples: (x, y) => ["P", "p", "a", "G", "p", "P"][(y + Math.round(2 * Math.sin(x / 2.4)) + 12) % 6],
  spice: (x, y) => (every(x + (y >> 2) * 3, 6) && every(y, 4) ? "C" : every(x + (y >> 2) * 3 - 1, 6) && every(y, 4) ? "y" : "l"),
  music: (x, y) => (every(y, 2) && y % 8 < 6 ? "E" : every(x * 3 + (y >> 3) * 5, 13) && y % 8 < 5 ? "n" : "e"),
  midnight: (x, y) => (every(x * 5 + y * 3, 19) ? "s" : every(x * 3 + y * 7, 31) ? "y" : "d"),
  pages: (x, y) => (every(y, 3) && !every(x + y * 3, 9) ? "g" : "e"),
  plain: (x, y) => (every(x * 3 + y * 7, 29) ? "E" : "l"),
  squares: (x, y) => ((x >> 1) % 2 && (y >> 1) % 2 ? "n" : every((x >> 1) + (y >> 1) * 2, 5) ? "n" : "s"),
  rain: (x, y) => (every(x - y * 3, 11) ? "w" : every(x, 13) ? "D" : y % 14 > 9 ? "D" : "g"),
  grooves: (x, y) => (Math.round(Math.hypot(x - 8, (y - 7) * 1.1)) % 3 ? "n" : "D"),
  tracks: (x, y) => { const u = (x + (y >> 2) * 3) % 7, v = y % 4; return (v === 0 && (u === 1 || u === 3)) || (v === 1 && u === 2) ? "D" : "s"; },
  bears: (x, y) => { const u = (x + (y >> 3) * 4) % 8, v = y % 8; return v === 1 && (u === 1 || u === 5) ? "c" : v > 1 && v < 6 && u > 0 && u < 6 ? (v === 3 && (u === 2 || u === 4) ? "n" : v === 4 && (u === 1 || u === 5) ? "r" : "l") : "1"; },
};

/** Two inks, taken in turn along the ribbon. */
const RIBBONS: Record<string, { inks: string; big?: boolean }> = {
  amber: { inks: "yO" }, twine: { inks: "rs" }, tickets: { inks: "ele" }, laces: { inks: "wsg" }, garland: { inks: "ays" }, darned: { inks: "rEpD" },
  ink: { inks: "Dd" }, moss: { inks: "Gp" }, rope: { inks: "Oa" }, russet: { inks: "Ol" }, linen: { inks: "eEe" }, huge: { inks: "rR", big: true },
  pocket: { inks: "rR" },
};
/** White tips, for one of them. */
const TIPS: Record<string, string> = { russet: "s" };

function bow(g: Grid, id: string, x: number, y: number): void {
  const { inks, big } = RIBBONS[id];
  const reach = big ? 11 : 6;
  for (const side of [-1, 1]) {
    for (let i = 1; i <= reach; i++) {
      const half = Math.min(i, reach + 1 - i, 3);
      for (let j = -half; j <= half; j++) g.px(x + side * i, y - 2 + j, Math.abs(j) < half - 1 && i > 2 ? inks[1] : inks[i % inks.length]);
    }
    for (let i = 1; i <= 5; i++) g.px(x + side * (i + 1), y + i, i === 5 && TIPS[id] ? TIPS[id] : inks[i % inks.length]);
  }
  g.rect(x - 1, y - 3, 3, 3, inks[0]).px(x, y - 2, inks[1]);
}

const W = 32;
const TOP = 10;

/** The whole present, bow and all. */
export function drawParcel(paper: string, ribbon: string): Grid {
  const g = new Grid(W, 32);
  const { inks } = RIBBONS[ribbon];
  for (let y = TOP; y < 31; y++) for (let x = 2; x < W - 2; x++) g.px(x, y, PAPERS[paper](x - 2, y - TOP));
  for (let y = TOP; y < 31; y++) for (let i = 0; i < 3; i++) g.px(W / 2 - 1 + i, y, inks[(y + (i === 1 ? 1 : 0)) % inks.length]);
  for (let x = 2; x < W - 2; x++) for (let i = 0; i < 3; i++) g.px(x, TOP + 9 + i, inks[(x + (i === 1 ? 1 : 0)) % inks.length]);
  bow(g, ribbon, W / 2, TOP - 1);
  return g.outline();
}

export function drawPaper(id: string): Grid {
  const g = new Grid(18, 14);
  for (let y = 1; y < 13; y++) for (let x = 1; x < 17; x++) g.px(x, y, PAPERS[id](x - 1, y - 1));
  return g.outline();
}

export function drawRibbon(id: string): Grid {
  const g = new Grid(26, 14);
  bow(g, id, 13, 6);
  return g.outline();
}
