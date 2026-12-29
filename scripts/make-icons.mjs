/**
 * Draws the app icon, a steaming mug with a tiny marshmallow, in every size that
 * phones and browsers ask for. Run `npm run make:icons` after changing the art.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import sharp from "sharp";

const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const jiti = createJiti(import.meta.url, { alias: { "@": root("") } });
const { Grid } = await jiti.import("../game/art/grid.ts");
const { INK } = await jiti.import("../lib/palette.ts");

const ART = 32;
const MUG = [
  "......e.....e...............",
  ".....ee....ee...............",
  ".....e.....e................",
  ".....ee....ee...............",
  "......e.....e...............",
  "............................",
  "........cccccc..............",
  "....cccceeeeeEcccc..........",
  "..cceeeeseeeeEeeeecc........",
  ".ceeCCCCeeeeeECCCCeec.......",
  ".ceCllllEeeeEEllllCec.......",
  ".ceeCCllllllllllCCeecccc....",
  ".ceeeeCCCCCCCCCCeeeeceeec...",
  ".ceseeeeeeeeeeeeeeeEccceec..",
  ".ceseeeeeeeeeeeeeeeEc..ceec.",
  ".ceseeerreerreeeeeeEc...cec.",
  ".ceseerrrrrrrreeeeeEc...cec.",
  ".ceseerrrrrrrreeeeeEc...cec.",
  ".ceseeerrrrrreeeeeeEc..ceec.",
  ".ceeeeeerrrreeeeeeEEccceec..",
  "..ceeeeeerreeeeeeeEcceeec...",
  "..ceeeeeeeeeeeeeeEEccccc....",
  "...ceeeeeeeeeeeEEEc.........",
  "....cccccccccccccc..........",
];
/** For browser tabs, where there is only room for the idea of it. */
const TINY = [
  "....e...e.......",
  "...e...e........",
  "....e...e.......",
  "................",
  "....cccccc......",
  ".ccceseeEccc....",
  "ceCCeeeeECCec...",
  "ceellEEEllleccc.",
  "ceeeeeeeeeeceeec",
  "ceeerereeeEc..cc",
  "ceeerrreeeEc..cc",
  "ceeeereeeeEceeec",
  "ceeeeeeeeeEcccc.",
  ".ceeeeeeeeEc....",
  "..ccccccccc.....",
  "................",
];
const FLAKES = [[3, 5], [26, 3], [22, 9], [29, 14], [2, 15], [17, 2], [28, 22]];

/** The mug on fresh snow, with `size` cells to a side. Extra room goes all around it. */
function scene(size) {
  const edge = (size - ART) / 2;
  const ground = edge + 25;
  const grid = new Grid(size, size, "d");
  grid.rect(0, ground, size, size - ground, "s").rect(0, ground + 3, size, size - ground - 3, "w");
  for (const [x, y] of FLAKES) grid.px(x + edge, y + edge, "w");
  return grid.stamp(MUG, edge + 3, edge + 4);
}

/** A crisp PNG with `scale` real pixels per cell. */
function png(grid, scale) {
  const pixels = Buffer.alloc(grid.w * grid.h * 4);
  grid.cells.flat().forEach((ink, i) => {
    if (ink !== ".") pixels.set([1, 3, 5].map((at) => parseInt(INK[ink].slice(at, at + 2), 16)).concat(255), i * 4);
  });
  return sharp(pixels, { raw: { width: grid.w, height: grid.h, channels: 4 } })
    .resize(grid.w * scale, grid.h * scale, { kernel: "nearest" })
    .png()
    .toBuffer();
}

/** An .ico file is a short table of contents followed by ordinary PNGs. */
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + i * 16;
    header.writeUInt8(size, at);
    header.writeUInt8(size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(data.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

const tiny = Grid.from(TINY);
await mkdir(root("public/icons"), { recursive: true });
await writeFile(root("app/favicon.ico"), ico(await Promise.all([1, 2, 3].map(async (n) => ({ size: 16 * n, data: await png(tiny, n) })))));
await writeFile(root("app/apple-icon.png"), await png(scene(36), 5)); // 180
await writeFile(root("public/icons/icon-192.png"), await png(scene(ART), 6));
await writeFile(root("public/icons/icon-512.png"), await png(scene(ART), 16));
// Android trims this one to a circle or a squircle, so the mug keeps to the middle.
const trimmed = await png(scene(40), 13);
await writeFile(root("public/icons/maskable-512.png"), await sharp(trimmed).extract({ left: 4, top: 4, width: 512, height: 512 }).png().toBuffer());
console.log("Icons drawn.");
