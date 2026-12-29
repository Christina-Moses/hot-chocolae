import * as Phaser from "phaser";
import { pad } from "@/lib/pad";
import type { Run } from "@/lib/run";
import { useSettings } from "@/lib/settings";
import { useGameStore } from "@/lib/store";
import type { Direction } from "./art/characters";
import { step, type Point, type Spot } from "./map";

const WALK_SPEED = 62; // art pixels per second
export const STEP_LENGTH = 9; // art pixels between footprints
/** How long the day card takes to turn solid. The scene changes behind it. */
const CARD_FADE = 250;
const DOOR_FADE = 220;
const NIGHT = [27, 35, 64] as const;

type KeyName = "UP" | "DOWN" | "LEFT" | "RIGHT" | "W" | "A" | "S" | "D" | "E" | "SPACE";

/** Anywhere the player can walk about and use what is near: the village, and every room. */
export abstract class WalkScene extends Phaser.Scene {
  private keys!: Record<KeyName, Phaser.Input.Keyboard.Key>;
  protected pos: Point = { x: 0, y: 0 };
  protected facing: Direction = "down";
  private walked = 0;
  protected player!: Phaser.GameObjects.Image;
  private playerShadow!: Phaser.GameObjects.Image;
  private arrow!: Phaser.GameObjects.Image;
  protected spot: Spot | null = null;
  protected calm = false;
  protected marshmallow = false;
  /** The run last drawn, to notice when the store moves on. */
  protected shownRun: Run | null = null;
  /** When the change waiting behind the day card may happen. */
  private changeAt: number | null = null;
  /** Fading out through a door. */
  protected leaving = false;

  /** Call after the ground is drawn, before anything that should lie over the player. */
  protected addPlayer(depth: { shadow: number; prompt: number }): void {
    this.playerShadow = this.add.image(0, 0, "shadow").setAlpha(0.25).setDepth(depth.shadow);
    this.player = this.add.image(0, 0, "player", "down-0").setOrigin(0.5, 1);
    this.arrow = this.add.image(0, 0, "arrow").setOrigin(0.5, 1).setDepth(depth.prompt).setVisible(false);
    this.spot = null;
    this.walked = 0;
    this.leaving = false;

    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error("Keyboard input is unavailable");
    // Not captured, so typing in the React overlay still works.
    this.keys = keyboard.addKeys("UP,DOWN,LEFT,RIGHT,W,A,S,D,E,SPACE", false) as typeof this.keys;
    // Events rather than per-frame checks, so a tap shorter than a frame still counts.
    const interact = (_key: unknown, event: KeyboardEvent) => {
      // Still held from the other side of a door.
      if (this.spot && !event.repeat) useGameStore.getState().interact();
    };
    this.keys.E.on("down", interact);
    this.keys.SPACE.on("down", interact);
  }

  /** Picks up changes to how the player likes things. True when there were any. */
  protected followSettings(): boolean {
    const { marshmallow } = useGameStore.getState().save;
    const { reduceMotion } = useSettings.getState();
    const changed = marshmallow !== this.marshmallow || reduceMotion !== this.calm;
    this.marshmallow = marshmallow;
    this.calm = reduceMotion;
    return changed;
  }

  /** False while the day card is still fading in over a change of day or time. */
  protected waitForCard(run: Run | null, time: number): boolean {
    const shown = this.shownRun;
    const moved = run && shown && (run.seed !== shown.seed || run.day !== shown.day || run.slot !== shown.slot);
    if (!moved) {
      this.changeAt = null;
      return true;
    }
    this.changeAt ??= time + CARD_FADE;
    if (time < this.changeAt) return false;
    this.changeAt = null;
    return true;
  }

  /** Fades to dark, then hands over. */
  protected goThroughDoor(arrive: () => void): void {
    if (this.leaving) return;
    this.leaving = true;
    this.arrow.setVisible(false);
    this.spot = null;
    this.cameras.main.fadeOut(DOOR_FADE, ...NIGHT);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      // Whatever was held down would otherwise stay down.
      this.input.keyboard?.resetKeys();
      arrive();
    });
  }

  protected comeIn(): void {
    this.leaving = false;
    this.cameras.main.resetFX();
    this.cameras.main.fadeIn(DOOR_FADE, ...NIGHT);
  }

  protected walk(delta: number, people: Point[], fits: (x: number, y: number) => boolean, onStep?: () => void): void {
    const { UP, DOWN, LEFT, RIGHT, W, A, S, D } = this.keys;
    const right = Number(RIGHT.isDown || D.isDown) - Number(LEFT.isDown || A.isDown) || pad.right;
    const down = Number(DOWN.isDown || S.isDown) - Number(UP.isDown || W.isDown) || pad.down;

    if (delta > 0 && (right || down)) {
      // Keep facing the same way when a diagonal still includes it.
      const facings: Direction[] = [];
      if (right) facings.push(right > 0 ? "right" : "left");
      if (down) facings.push(down > 0 ? "down" : "up");
      if (!facings.includes(this.facing)) this.facing = facings[0];

      const distance = (WALK_SPEED * delta) / 1000 / Math.hypot(right, down);
      const next = step(this.pos.x, this.pos.y, right * distance, down * distance, people, fits);
      const moved = Math.hypot(next.x - this.pos.x, next.y - this.pos.y);
      this.pos = next;
      const before = Math.floor(this.walked / STEP_LENGTH);
      this.walked = moved > 0 ? this.walked + moved : 0;
      if (moved > 0 && Math.floor(this.walked / STEP_LENGTH) > before) onStep?.();
    } else {
      this.walked = 0;
    }
    this.showPlayer();
  }

  protected showPlayer(): void {
    const frame = this.walked > 0 ? 1 + (Math.floor(this.walked / STEP_LENGTH) % 2) : 0;
    const x = Math.round(this.pos.x);
    const y = Math.round(this.pos.y);
    this.player
      .setTexture(this.marshmallow ? "playerScarf" : "player", `${this.facing}-${frame}`)
      .setPosition(x, y).setDepth(this.pos.y);
    this.playerShadow.setPosition(x, y);
  }

  /** Points the arrow at what is near. True when that has changed. */
  protected showPrompt(time: number, spot: Spot | null): boolean {
    const changed = spot !== this.spot;
    if (changed) {
      this.spot = spot;
      this.arrow.setVisible(spot !== null);
      useGameStore.getState().setNearby(spot && { id: spot.id, name: spot.name, action: spot.action, perch: spot.perch });
    }
    if (spot) {
      const bounce = this.calm ? 0 : Math.round(Math.abs(Math.sin(time / 220)) * 4);
      this.arrow.setPosition(Math.round(spot.arrowX), Math.round(spot.arrowY) - bounce);
    }
    return changed;
  }

  /** The way someone at `from` turns to look at the player. */
  protected directionTo(from: Point): Direction {
    const dx = this.pos.x - from.x;
    const dy = this.pos.y - from.y;
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "right" : "left";
    return dy > 0 ? "down" : "up";
  }

  /** Follows in whole pixels, in step with the player, so nothing shimmers. Small worlds sit in the middle. */
  protected placeCamera(worldW: number, worldH: number): void {
    const { width, height } = this.scale;
    const centre = (at: number, view: number, world: number) =>
      view >= world
        ? -Math.floor((view - world) / 2)
        : Phaser.Math.Clamp(Math.round(at) - Math.floor(view / 2), 0, world - view);
    this.cameras.main.setScroll(centre(this.pos.x, width, worldW), centre(this.pos.y - 8, height, worldH));
  }
}
