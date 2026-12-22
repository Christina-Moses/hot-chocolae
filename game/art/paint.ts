import { INK } from "@/lib/palette";
import type { Grid } from "./grid";

export const RGB = Object.fromEntries(
  Object.entries(INK).map(([ink, hex]) => [
    ink,
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number],
  ]),
);

/** Copies a grid onto a canvas, one canvas pixel per cell. */
export function paint(ctx: CanvasRenderingContext2D, grid: Grid, ox: number, oy: number): void {
  const image = ctx.createImageData(grid.w, grid.h);
  grid.cells.forEach((row, y) =>
    row.forEach((ink, x) => {
      if (ink === ".") return;
      const rgb = RGB[ink];
      if (!rgb) throw new Error(`Unknown palette index "${ink}"`);
      image.data.set([...rgb, 255], (y * grid.w + x) * 4);
    }),
  );
  ctx.putImageData(image, ox, oy);
}
