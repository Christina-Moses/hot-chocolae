import * as Phaser from "phaser";
import type { TimeSlot } from "@/lib/content/types";
import { ditherAt } from "./art/grid";
import { LIGHTS, WORLD_H, WORLD_W } from "./map";

type Rgb = [number, number, number];

interface Mood {
  /** The tint of the open air. */
  ambient: Rgb;
  /** How strongly the lamps and windows glow. */
  glow: number;
  /** Low sunlight from one side, fading out across the village. */
  sun?: { from: "east" | "west"; colour: Rgb; reach: number };
}

const MOODS: Record<TimeSlot, Mood> = {
  // Blue shade that a pale pink sunrise has not reached yet.
  morning: { ambient: [214, 228, 255], glow: 0.12, sun: { from: "east", colour: [255, 236, 224], reach: 1.1 } },
  // Clear and bright, with hardly a shadow.
  midday: { ambient: [246, 248, 255], glow: 0.05 },
  // Long golden light, on its way down.
  afternoon: { ambient: [232, 220, 232], glow: 0.4, sun: { from: "west", colour: [255, 234, 206], reach: 1.1 } },
  evening: { ambient: [122, 134, 196], glow: 1 },
};
const WARM: Rgb = [255, 218, 146];

const BANDS = 7;

const SUN_BANDS = 10;

export const lightKey = (slot: TimeSlot) => `light-${slot}`;

/** Paints the light for one part of the day: a picture multiplied over the whole village. */
export function paintLightMap(textures: Phaser.Textures.TextureManager, slot: TimeSlot): void {
  const { ambient, glow, sun } = MOODS[slot];
  const texture = textures.createCanvas(lightKey(slot), WORLD_W, WORLD_H);
  if (!texture) return;

  const image = texture.context.createImageData(WORLD_W, WORLD_H);
  for (let y = 0; y < WORLD_H; y++) {
    for (let x = 0; x < WORLD_W; x++) {
      let dark = 1;
      for (const light of LIGHTS) {
        const distance = Math.hypot(x - light.x, (y - light.y) * 1.15) / light.radius;
        if (distance < 1) dark *= 1 - light.strength * glow * (1 - distance) ** 1.2;
      }
      const threshold = ditherAt(x, y);
      const lit = Math.min(1, Math.floor((1 - dark) * BANDS + threshold * 0.6 + 0.2) / BANDS);
      let air = ambient;
      if (sun) {
        // The light falls at a slant, so its edge leans.
        const across = (x + y * 0.5) / (WORLD_W + WORLD_H * 0.5);
        const near = sun.reach * (sun.from === "east" ? across : 1 - across);
        const sunlit = Math.min(1, Math.floor(near * SUN_BANDS + threshold) / SUN_BANDS);
        air = ambient.map((shade, c) => shade + (sun.colour[c] - shade) * sunlit) as Rgb;
      }
      const i = (y * WORLD_W + x) * 4;
      for (let c = 0; c < 3; c++) image.data[i + c] = air[c] + (WARM[c] - air[c]) * lit;
      image.data[i + 3] = 255;
    }
  }
  texture.context.putImageData(image, 0, 0);
  texture.refresh();
}
