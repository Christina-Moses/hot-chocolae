import * as Phaser from "phaser";
import { INK } from "@/lib/palette";
import { WORLD_H, WORLD_W, isPathTile, pondDistance, TILE } from "../map";
import { CHARACTER_NAMES, DIRECTIONS, FRAMES_PER_DIRECTION, characterFrame } from "./characters";
import type { Grid } from "./grid";
import * as scenery from "./scenery";

const RGB = Object.fromEntries(
  Object.entries(INK).map(([ink, hex]) => [
    ink,
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number],
  ]),
);

function paint(ctx: CanvasRenderingContext2D, grid: Grid, ox: number, oy: number): void {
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

function canvasTexture(
  textures: Phaser.Textures.TextureManager,
  key: string,
  w: number,
  h: number,
): Phaser.Textures.CanvasTexture {
  const texture = textures.createCanvas(key, w, h);
  if (!texture) throw new Error(`Could not create texture "${key}"`);
  return texture;
}

/** Snow, paths and pond, composed once into a single world-sized picture. */
function groundPixel(x: number, y: number): string {
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);
  const tx = x % TILE;
  const ty = y % TILE;
  const pick = (count: number) => ((col * 7 + row * 13 + ((col * row) % 5)) >>> 0) % count;

  const pond = pondDistance(x, y);
  if (pond < 1) {
    // The far bank casts a thin shadow on the ice.
    if (pondDistance(x, y - 3) >= 1) return "g";
    if (pond > 0.93) return "I";
    return scenery.ICE_TILES[pick(2)].get(tx, ty);
  }
  if (pond < 1.08) return "w";

  if (isPathTile(col, row)) {
    // Snow creeps in unevenly wherever a path meets the open ground.
    const creep = (along: number) => 1 + ((along * 5 + ((along * along) % 7)) % 3);
    const edges: [boolean, number, number][] = [
      [isPathTile(col, row - 1), ty, creep(x)],
      [isPathTile(col, row + 1), TILE - 1 - ty, creep(x + 3)],
      [isPathTile(col - 1, row), tx, creep(y)],
      [isPathTile(col + 1, row), TILE - 1 - tx, creep(y + 5)],
    ];
    for (const [continues, distance, depth] of edges) {
      if (continues) continue;
      if (distance < depth) return "s";
      if (distance === depth) return "w";
    }
    return scenery.PATH_TILES[pick(2)].get(tx, ty);
  }
  return scenery.SNOW_TILES[pick(3)].get(tx, ty);
}

/** Draws every sprite in the game. Call once, before anything uses a texture. */
export function createTextures(textures: Phaser.Textures.TextureManager): void {
  const add = (key: string, grid: Grid) => {
    const texture = canvasTexture(textures, key, grid.w, grid.h);
    paint(texture.context, grid, 0, 0);
    texture.refresh();
  };

  const ground = canvasTexture(textures, "ground", WORLD_W, WORLD_H);
  const image = ground.context.createImageData(WORLD_W, WORLD_H);
  for (let y = 0; y < WORLD_H; y++) {
    for (let x = 0; x < WORLD_W; x++) {
      image.data.set([...RGB[groundPixel(x, y)], 255], (y * WORLD_W + x) * 4);
    }
  }
  ground.context.putImageData(image, 0, 0);
  ground.refresh();

  add("cottage", scenery.cottage());
  add("cafe", scenery.cafe());
  add("bookshop", scenery.bookshop());
  add("postOffice", scenery.postOffice());
  add("library", scenery.library());
  add("backWindow", scenery.backWindow());
  add("pine", scenery.pine());
  add("bigTree", scenery.bigTree());
  add("stallRed", scenery.stall("r", "R", ["p", "D", "r", "a"]));
  add("stallGreen", scenery.stall("p", "P", ["r", "l", "a", "D"]));
  add("stallBlue", scenery.stall("D", "d", ["O", "r", "p", "D"]));
  add("lamp", scenery.lamp());
  add("snowman", scenery.snowman());
  add("teapot", scenery.teapot());
  add("mailbox", scenery.mailbox());
  add("sled", scenery.sled());
  add("balcony", scenery.balcony());
  add("counter", scenery.counter());
  add("arrow", scenery.arrow);
  add("footprint", scenery.footprint);
  add("flakeSmall", scenery.flakeSmall);
  add("flakeBig", scenery.flakeBig);
  add("smoke", scenery.smoke);
  add("bulb", scenery.bulb);
  add("shadow", scenery.shadow);

  for (const name of CHARACTER_NAMES) {
    const sheet = canvasTexture(textures, name, FRAMES_PER_DIRECTION * 16, DIRECTIONS.length * 16);
    DIRECTIONS.forEach((direction, row) => {
      for (let frame = 0; frame < FRAMES_PER_DIRECTION; frame++) {
        paint(sheet.context, characterFrame(name, direction, frame), frame * 16, row * 16);
        sheet.add(`${direction}-${frame}`, 0, frame * 16, row * 16, 16, 16);
      }
    });
    sheet.refresh();
  }
}
