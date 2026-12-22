import * as Phaser from "phaser";
import type { TimeSlot } from "@/lib/content/types";
import { LIGHTS, WORLD_H, WORLD_W } from "./map";

type Rgb = [number, number, number];

/** How the open air is tinted, and how strongly the lamps and windows glow. */
const MOODS: Record<TimeSlot, { ambient: Rgb; glow: number }> = {
  morning: { ambient: [246, 248, 255], glow: 0.15 },
  afternoon: { ambient: [255, 236, 214], glow: 0.35 },
  evening: { ambient: [122, 134, 196], glow: 1 },
};
const WARM: Rgb = [255, 218, 146];

// Ordered dithering turns smooth falloff into chunky pixel-art bands.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const BANDS = 7;

/** Paints the light map: a picture multiplied over the whole village. */
export function paintLightMap(textures: Phaser.Textures.TextureManager, slot: TimeSlot): void {
  const { ambient, glow } = MOODS[slot];
  const texture = textures.exists("lightMap")
    ? (textures.get("lightMap") as Phaser.Textures.CanvasTexture)
    : textures.createCanvas("lightMap", WORLD_W, WORLD_H);
  if (!texture) return;

  const image = texture.context.createImageData(WORLD_W, WORLD_H);
  for (let y = 0; y < WORLD_H; y++) {
    for (let x = 0; x < WORLD_W; x++) {
      let dark = 1;
      for (const light of LIGHTS) {
        const distance = Math.hypot(x - light.x, (y - light.y) * 1.15) / light.radius;
        if (distance < 1) dark *= 1 - light.strength * glow * (1 - distance) ** 1.2;
      }
      const threshold = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
      const lit = Math.min(1, Math.floor((1 - dark) * BANDS + threshold * 0.6 + 0.2) / BANDS);
      const i = (y * WORLD_W + x) * 4;
      for (let c = 0; c < 3; c++) image.data[i + c] = ambient[c] + (WARM[c] - ambient[c]) * lit;
      image.data[i + 3] = 255;
    }
  }
  texture.context.putImageData(image, 0, 0);
  texture.refresh();
}
