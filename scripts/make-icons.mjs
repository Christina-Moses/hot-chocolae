/**
 * Draws the app icon, a chunky mug with a marshmallow and a curl of steam, in every size that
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

/** A few colours and a thick outline, so it still reads as a mug on a crowded home screen. */
const MUG = [
  "........................",
  "...............CC.......",
  "..............CC........",
  "..............CC........",
  "...............CC.......",
  "...............CC.......",
  ".......CCCCC..CC........",
  "......CCeeeCC...........",
  "...CCCCeeeeeCCCCCC......",
  "...CCllleeelllllCC......",
  "...CCCCCCCCCCCCCCCCC....",
  "...CCrrrrrrrrrrrCCCCCC..",
  "...CCrrrrrrrrrrrCC..CC..",
  "...CCrrrrrrrrrrrCC..CC..",
  "...CCrrrrrrrrrrrCC..CC..",
  "...CCrrrrrrrrrrrCCCCCC..",
  "...CCrrrrrrrrrrrCCCCC...",
  "...CCrrrrrrrrrrrCC......",
  "...CCCrrrrrrrrrCCC......",
  "....CCCCCCCCCCCCC.......",
  ".....CCCCCCCCCCC........",
  "........................",
  "........................",
  "........................",
];
/** Simpler still, for the 16 pixels of a browser tab. */
const TINY_MUG = [
  "................",
  "..........CC....",
  ".........CC.....",
  "..........CC....",
  "...CCCC..CC.....",
  "..CCeeCCCCC.....",
  "..CleeelllC.....",
  "..CCCCCCCCC.....",
  "..CrrrrrrrCCC...",
  "..CrrrrrrrC.CC..",
  "..CrrrrrrrC.CC..",
  "..CrrrrrrrCCC...",
  "..CrrrrrrrC.....",
  "..CCCCCCCCC.....",
  "...CCCCCCC......",
  "................",
];

/** The mug on a warm cream circle. `corners` fills what the circle leaves over. */
function icon(mug, corners = ".") {
  const size = mug.length;
  const middle = (size - 1) / 2;
  const grid = new Grid(size, size, corners);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) if (Math.hypot(x - middle, y - middle) < size / 2) grid.px(x, y, "e");
  }
  return grid.stamp(mug, 0, 0);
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

/** The picture in the middle of a square. Phones trim it, so `edge` runs right to the sides. */
async function framed(grid, scale, size, edge) {
  const pad = (size - grid.w * scale) / 2;
  const background = edge ? INK[edge] : { r: 0, g: 0, b: 0, alpha: 0 };
  return sharp(await png(grid, scale)).extend({ top: pad, bottom: pad, left: pad, right: pad, background }).png().toBuffer();
}

await mkdir(root("public/icons"), { recursive: true });
await writeFile(root("app/favicon.ico"), ico([
  { size: 16, data: await png(icon(TINY_MUG), 1) },
  { size: 32, data: await png(icon(TINY_MUG), 2) },
  { size: 48, data: await png(icon(MUG), 2) },
]));
await writeFile(root("public/icons/icon-192.png"), await png(icon(MUG), 8));
await writeFile(root("public/icons/icon-512.png"), await framed(icon(MUG), 21, 512));
await writeFile(root("app/apple-icon.png"), await framed(icon(MUG, "c"), 7, 180, "c"));
// Android trims this one to a circle or a squircle, which leaves the cream. The mug keeps to the middle.
await writeFile(root("public/icons/maskable-512.png"), await framed(icon(MUG, "e"), 18, 512, "e"));
console.log("Icons drawn.");
