/** Empty rooms: walls, floor, beams and a gap where the door is. */
import { ceilingAt, type FloorStyle, type Room, type WallStyle } from "../rooms";
import { Grid } from "./grid";

/** True where the second colour goes. `y` is measured down from the top of the wall. */
const WALLS: Record<WallStyle, (x: number, y: number) => boolean> = {
  stripes: (x, y) => x % 8 === 0 || (x % 8 > 2 && x % 8 < 5 && (y + (x % 16 > 8 ? 5 : 0)) % 10 < 2),
  spots: (x, y) => (x + (Math.floor(y / 6) % 2) * 6) % 12 < 2 && y % 6 < 2,
  plain: (_x, y) => y === 8,
  brick: (x, y) => y % 6 === 5 || (x + (Math.floor(y / 6) % 2) * 6) % 12 === 0,
  lattice: (x, y) => (x + y) % 14 === 0 || (x - y + 1400) % 14 === 0,
  tiles: (x, y) => x % 9 === 0 || y % 9 === 0,
  // Woven: the second colour is half as strong where only one thread crosses.
  gingham: (x, y) => (x % 8 < 4 && y % 8 < 4) || ((x % 8 < 4 || y % 8 < 4) && (x + y) % 2 === 0),
  panels: (x, y) => x % 20 < 2 || (y % 24 === 6 && x % 20 > 4 && x % 20 < 17) || ((x % 20 === 4 || x % 20 === 17) && y % 24 > 5),
};

const FLOORS: Record<FloorStyle, (x: number, y: number) => boolean> = {
  boards: (x, y) => y % 8 === 0 || (x + Math.floor(y / 8) * 19) % 41 === 0,
  herringbone: (x, y) => x % 9 === 0 || (Math.floor(x / 9) % 2 ? x + y : y - x + 900) % 6 === 0,
  planks: (x, y) => x % 12 === 0 || (y + Math.floor(x / 12) * 29) % 53 === 0,
  checker: (x, y) => (Math.floor(x / 12) + Math.floor(y / 12)) % 2 === 0,
  wide: (x, y) => y % 13 === 0 || (x + Math.floor(y / 13) * 31) % 71 === 0,
  flags: (x, y) => y % 14 === 0 || (x + (Math.floor(y / 14) % 2) * 11) % 22 === 0,
  quarry: (x, y) => (x + y) % 12 === 0 || (x - y + 1200) % 12 === 0,
  carpet: (x, y) => (x % 12) + (y % 12) === 0 || ((x + 6) % 12 < 2 && (y + 6) % 12 < 2),
};

export function roomShell(room: Room): Grid {
  const { w, h, cuts, wall, doorX, paper, floor } = room;
  const g = new Grid(w, h, "n");
  const isOut = (x: number, y: number) =>
    x < 0 || y < 0 || x >= w || y >= h || cuts.some((cut) => x >= cut.x && x < cut.x + cut.w && y >= cut.y && y < cut.y + cut.h);
  const edgeAt = (x: number, y: number) => {
    for (let far = 1; far <= 4; far++) {
      for (const dx of [-far, 0, far]) for (const dy of [-far, 0, far]) if (isOut(x + dx, y + dy)) return far;
    }
    return 5;
  };
  for (let x = 0; x < w; x++) {
    const ceiling = ceilingAt(room, x);
    for (let y = ceiling; y < h; y++) {
      if (isOut(x, y)) continue;
      const edge = edgeAt(x, y);
      const down = y - ceiling;
      let ink: string;
      if (edge < 4) ink = "C";
      else if (edge === 4) ink = "c";
      else if (down < wall - 11) ink = paper.inks[Number(WALLS[paper.style](x, down))];
      else if (down === wall - 11) ink = "e";
      else if (down < wall - 1) ink = x % 10 === 0 ? "C" : paper.trim;
      else if (down < wall + 1) ink = "C";
      else ink = floor.inks[Number(FLOORS[floor.style](x, y))];
      g.px(x, y, ink);
    }
  }
  // Snowlight falls in through the doorway.
  g.rect(doorX - 13, h - 4, 26, 4, "w").rect(doorX - 14, h - 5, 1, 5, "l").rect(doorX + 13, h - 5, 1, 5, "l");
  return g;
}
