import * as Phaser from "phaser";
import { PALETTE } from "@/lib/palette";
import { WORLD_H, WORLD_W } from "./map";
import { InteriorScene } from "./InteriorScene";
import { VillageScene } from "./VillageScene";

const ART_SCALE = 3;

/**
 * The canvas is drawn at art resolution and enlarged by a whole number of
 * device pixels, so every art pixel stays square even at 125% display scaling.
 */
function measure(parent: HTMLElement) {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, parent.clientWidth) * dpr;
  const h = Math.max(1, parent.clientHeight) * dpr;
  // On big screens, enlarge further so the village always fills the view.
  const pixel = Math.max(Math.round(ART_SCALE * dpr), Math.ceil(w / WORLD_W), Math.ceil(h / WORLD_H));
  return { width: Math.ceil(w / pixel), height: Math.ceil(h / pixel), zoom: pixel / dpr };
}

/** Starts the village inside `parent`. Returns a function that tears it down. */
export function createGame(parent: HTMLElement): () => void {
  const { width, height, zoom } = measure(parent);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width,
    height,
    zoom,
    pixelArt: true,
    backgroundColor: PALETTE.night,
    banner: false,
    audio: { noAudio: true },
    scale: { mode: Phaser.Scale.NONE },
    scene: [VillageScene, InteriorScene],
  });

  const fit = () => {
    const next = measure(parent);
    game.scale.setZoom(next.zoom);
    game.scale.resize(next.width, next.height);
  };
  const observer = new ResizeObserver(() => {
    if (game.isBooted) fit();
  });
  observer.observe(parent);

  return () => {
    observer.disconnect();
    game.destroy(true);
  };
}
