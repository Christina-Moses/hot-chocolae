const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Ordered-dither threshold, 0 to 1. Turns smooth falloff into chunky pixel-art bands. */
export const ditherAt = (x: number, y: number) => (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;

/** A palette-indexed pixel array: each cell is a key of INK, or "." for transparent. */
export class Grid {
  readonly cells: string[][];

  constructor(
    readonly w: number,
    readonly h: number,
    fill = ".",
  ) {
    this.cells = Array.from({ length: h }, () => Array<string>(w).fill(fill));
  }

  static from(rows: readonly string[]): Grid {
    return new Grid(rows[0].length, rows.length).stamp(rows, 0, 0);
  }

  get(x: number, y: number): string {
    return this.cells[y]?.[x] ?? ".";
  }

  px(x: number, y: number, ink: string): this {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.cells[y][x] = ink;
    return this;
  }

  rect(x: number, y: number, w: number, h: number, ink: string): this {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, ink);
    return this;
  }

  /** Draws rows of indices on top. "." leaves what is underneath. */
  stamp(rows: readonly string[], x: number, y: number): this {
    rows.forEach((row, j) => {
      if (row.length !== rows[0].length) {
        throw new Error(`Sprite row ${j} is ${row.length} wide, expected ${rows[0].length}: "${row}"`);
      }
      [...row].forEach((ink, i) => {
        if (ink !== ".") this.px(x + i, y + j, ink);
      });
    });
    return this;
  }

  /** Draws another grid on top. */
  draw(other: Grid, x: number, y: number): this {
    return this.stamp(other.cells.map((row) => row.join("")), x, y);
  }

  /** Adds a one-pixel outline around everything drawn so far. */
  outline(ink = "n"): this {
    const edge: [number, number][] = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.get(x, y) !== ".") continue;
        const touches =
          this.get(x - 1, y) !== "." || this.get(x + 1, y) !== "." ||
          this.get(x, y - 1) !== "." || this.get(x, y + 1) !== ".";
        if (touches) edge.push([x, y]);
      }
    }
    edge.forEach(([x, y]) => this.px(x, y, ink));
    return this;
  }

  flipX(): Grid {
    const out = new Grid(this.w, this.h);
    this.cells.forEach((row, y) => row.forEach((ink, x) => out.px(this.w - 1 - x, y, ink)));
    return out;
  }
}
