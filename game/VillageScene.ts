import * as Phaser from "phaser";
import { TIME_SLOTS, type TimeSlot } from "@/lib/content/types";
import { getLevel, isChristmasEve, targetPlace } from "@/lib/levels";
import { pad } from "@/lib/pad";
import { useSettings } from "@/lib/settings";
import type { Run } from "@/lib/run";
import { TARGET_ID, useGameStore } from "@/lib/store";
import type { Direction } from "./art/characters";
import { TREE_BULBS } from "./art/scenery";
import { createTextures } from "./art/textures";
import { lightKey, paintLightMap } from "./lighting";
import {
  BIG_TREE, CHIMNEYS, COTTAGE, PLAYER_START, PROPS, VILLAGERS, VILLAGERS_ON_EVE, WORLD_H, WORLD_W,
  POND, TARGET_STANDS, isBehindCottage, isPathTile, nearestSpot, pondDistance, step, TILE,
  type Prop, type Spot, type Villager,
} from "./map";

const WALK_SPEED = 62; // art pixels per second
const STEP_LENGTH = 9; // art pixels between footprints
const FOOTPRINT_LIFE = 5000;
const LAPS = 3;
const LIGHT_FADE = 900;
/** How long the day card takes to turn solid. The village changes behind it. */
const CARD_FADE = 250;
/** How many times further apart the flakes fall when motion is reduced. */
const CALM_SNOW = 5;
const STROLL_SPEED = 16;
/** Villagers stop and wait when the player comes this close. */
const POLITE_DISTANCE = 30;

/** Things on the ground are sorted by where they stand; these layers are not. */
const DEPTH = { ground: -1000, footprint: -900, shadow: -800, smoke: 900, light: 1000, bulb: 1050, snow: 1100, prompt: 1200 };

interface Stroller {
  image: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  spot: Villager;
  facing: Direction;
  walked: number;
  /** Where they are off to, or null while they stand about. */
  goal: { x: number; y: number } | null;
  /** Standing about until this time. */
  restUntil: number;
}

type KeyName = "UP" | "DOWN" | "LEFT" | "RIGHT" | "W" | "A" | "S" | "D" | "E" | "SPACE";

export class VillageScene extends Phaser.Scene {
  private keys!: Record<KeyName, Phaser.Input.Keyboard.Key>;
  private pos = { ...PLAYER_START };
  private facing: Direction = "down";
  private walked = 0;
  private leftFoot = false;
  /** How far round the pond the player has skated, in radians. Turning back undoes it. */
  private skated = 0;
  private flakes: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private marshmallow = false;
  private player!: Phaser.GameObjects.Image;
  private playerShadow!: Phaser.GameObjects.Image;
  private arrow!: Phaser.GameObjects.Image;
  private backWindow!: Phaser.GameObjects.Image;
  private spot: Spot | null = null;
  private villagers: Stroller[] = [];
  /** Copies of the villagers, which move as they stroll. */
  private crowd: Villager[] = [];
  private calm = false;
  private target: { spot: Spot; image: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Image } | null = null;
  /** The run and light last drawn, to notice when the store moves on. */
  private shownRun: Run | null = null;
  private shownLight: TimeSlot = "evening";
  private lightLayers!: Record<TimeSlot, Phaser.GameObjects.Image>;
  /** When the change waiting behind the day card may happen. */
  private changeAt: number | null = null;
  private fading: { prop: Prop; image: Phaser.GameObjects.Image; extras: Phaser.GameObjects.Image[] }[] = [];

  constructor() {
    super("village");
  }

  create(): void {
    createTextures(this.textures);
    TIME_SLOTS.forEach((slot) => paintLightMap(this.textures, slot));
    this.calm = useSettings.getState().reduceMotion;

    this.add.image(0, 0, "ground").setOrigin(0).setDepth(DEPTH.ground);
    this.addProps();
    this.addPeople();
    this.marshmallow = useGameStore.getState().save.marshmallow;
    this.addSnowfall();
    this.addSmoke();
    const light = (slot: TimeSlot) =>
      this.add
        .image(0, 0, lightKey(slot))
        .setOrigin(0)
        .setDepth(DEPTH.light)
        .setBlendMode(Phaser.BlendModes.MULTIPLY)
        .setAlpha(slot === this.shownLight ? 1 : 0);
    this.lightLayers = { morning: light("morning"), afternoon: light("afternoon"), evening: light("evening") };
    this.arrow = this.add.image(0, 0, "arrow").setOrigin(0.5, 1).setDepth(DEPTH.prompt).setVisible(false);

    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error("Keyboard input is unavailable");
    // Not captured, so typing in the React overlay still works.
    this.keys = keyboard.addKeys("UP,DOWN,LEFT,RIGHT,W,A,S,D,E,SPACE", false) as typeof this.keys;
    // Events rather than per-frame checks, so a tap shorter than a frame still counts.
    const interact = () => {
      if (this.spot) useGameStore.getState().interact();
    };
    this.keys.E.on("down", interact);
    this.keys.SPACE.on("down", interact);

    this.placeCamera();
    useGameStore.getState().setReady(true);
  }

  update(time: number, delta: number): void {
    // A long pause (a hidden tab) should not become one giant step through a wall.
    const { run, screen, panel, save } = useGameStore.getState();
    const { reduceMotion } = useSettings.getState();
    if (save.marshmallow !== this.marshmallow || reduceMotion !== this.calm) {
      this.marshmallow = save.marshmallow;
      this.calm = reduceMotion;
      this.addSnowfall();
    }
    const settled = this.waitForCard(run, time);
    if (settled) this.followRun(run, screen === "title");
    const playing = settled && screen === "village";
    const elapsed = Math.min(delta, 50);
    this.walk(playing && !panel ? elapsed : 0);
    if (screen === "title" || (playing && !panel)) this.stroll(time, elapsed);
    this.fadeWhatHidesThePlayer();
    this.updatePrompt(time, playing);
    this.placeCamera();
  }

  // ------------------------------------------------------------- set-up

  private addProps(): void {
    for (const prop of PROPS) {
      // Whole-pixel top-left corners keep every sprite on the pixel grid.
      const image = this.add
        .image(Math.round(prop.x - prop.w / 2), prop.y - prop.h, prop.texture)
        .setOrigin(0)
        .setDepth(prop.y);
      if (prop.fades) this.fading.push({ prop, image, extras: prop === BIG_TREE ? this.addBulbs() : [] });
    }
    this.backWindow = this.add
      .image(COTTAGE.x - 8, COTTAGE.y - COTTAGE.h + 7, "backWindow")
      .setOrigin(0)
      .setDepth(COTTAGE.y + 0.5)
      .setVisible(false);
  }

  private addBulbs(): Phaser.GameObjects.Image[] {
    const colours = [0xffc56b, 0xff7d86, 0x7fe3c3, 0xfff4e0];
    const bulbs = TREE_BULBS.map(([x, y], i) =>
      this.add
        .image(BIG_TREE.x - BIG_TREE.w / 2 + x, BIG_TREE.y - BIG_TREE.h + y, "bulb")
        .setOrigin(0)
        .setDepth(DEPTH.bulb)
        .setTint(colours[i % colours.length]),
    );
    let beat = 0;
    this.time.addEvent({
      delay: 450,
      loop: true,
      callback: () => {
        beat++;
        bulbs.forEach((bulb, i) => bulb.setVisible((i * 3 + beat) % 4 !== 0));
      },
    });
    return bulbs;
  }

  private addPeople(): void {
    const shadow = (x: number, y: number) =>
      this.add.image(x, y, "shadow").setAlpha(0.25).setDepth(DEPTH.shadow);
    this.crowd = VILLAGERS.map((villager) => ({ ...villager }));
    this.villagers = this.crowd.map((spot, i) => ({
      spot,
      facing: "down",
      walked: 0,
      goal: null,
      restUntil: 1500 + i * 1300,
      shadow: shadow(spot.x, spot.y),
      image: this.add.image(spot.x, spot.y, spot.texture, "down-0").setOrigin(0.5, 1).setDepth(spot.y),
    }));
    this.playerShadow = shadow(0, 0);
    this.player = this.add.image(0, 0, "player", "down-0").setOrigin(0.5, 1);
  }

  /** Starts the snow, replacing any that is already falling. */
  private addSnowfall(): void {
    this.flakes.forEach((flakes) => flakes.destroy());
    const fall = (texture: string, speed: [number, number], frequency: number, alpha: number) => {
      const lifespan = ((WORLD_H + 20) / speed[0]) * 1000;
      return this.add
        .particles(0, 0, texture, {
          x: { min: -40, max: WORLD_W + 40 },
          y: -8,
          speedY: { min: speed[0], max: speed[1] },
          speedX: { min: -5, max: 7 },
          lifespan,
          frequency: this.calm ? frequency * CALM_SNOW : frequency,
          alpha,
          // Start with the sky already full.
          advance: lifespan,
        })
        .setDepth(DEPTH.snow);
    };
    this.flakes = this.marshmallow
      ? [fall("marshmallowSmall", [16, 26], 90, 0.9), fall("marshmallowBig", [26, 38], 260, 1)]
      : [fall("flakeSmall", [16, 26], 55, 0.75), fall("flakeBig", [26, 38], 260, 0.9)];
  }

  private addSmoke(): void {
    for (const [x, y] of CHIMNEYS) {
      this.add
        .particles(x, y, "smoke", {
          speedY: { min: -11, max: -7 },
          speedX: { min: 1, max: 5 },
          lifespan: 3200,
          frequency: 700,
          alpha: { start: 0.6, end: 0 },
          advance: 3200,
        })
        .setDepth(DEPTH.smoke);
    }
  }

  // --------------------------------------------------------- every frame

  /** False while the day card is still fading in over a change of day or time. */
  private waitForCard(run: Run | null, time: number): boolean {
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

  /** Catches the village up with the story: the light, and where the target is. */
  private followRun(run: Run | null, onTitle: boolean): void {
    const light = onTitle || !run ? "evening" : run.slot;
    if (light !== this.shownLight) {
      this.shownLight = light;
      for (const slot of TIME_SLOTS) {
        this.tweens.killTweensOf(this.lightLayers[slot]);
        this.tweens.add({ targets: this.lightLayers[slot], alpha: slot === light ? 1 : 0, duration: LIGHT_FADE });
      }
    }
    if (run === this.shownRun) return;
    const previous = this.shownRun;
    this.shownRun = run;
    if (run && run.seed !== previous?.seed) {
      this.pos = { ...PLAYER_START };
      this.facing = "down";
    }
    if (
      run && run.seed === previous?.seed && run.day === previous.day && run.slot === previous.slot
    ) {
      if (run.skating && !previous.skating) this.joinOnIce();
      return;
    }
    this.skated = 0;
    this.placeTarget(run);

    const isEve = run !== null && isChristmasEve(getLevel(run.levelId), run.day, run.slot);
    this.gatherVillagers(isEve);
    if (isEve) {
      // Join them in front of the tree.
      this.pos = { ...PLAYER_START };
      this.facing = "up";
    }
  }

  /** On Christmas Eve everyone stands by the tree. Otherwise they go back to strolling. */
  private gatherVillagers(isEve: boolean): void {
    if (isEve === !this.crowd[0].roam) return;
    (isEve ? VILLAGERS_ON_EVE : VILLAGERS).forEach((villager, i) => {
      Object.assign(this.crowd[i], villager);
      this.villagers[i].goal = null;
      this.villagers[i].facing = "down";
      this.showVillager(this.villagers[i]);
    });
  }

  private showVillager({ spot, image, shadow, facing, walked, goal }: Stroller): void {
    const x = Math.round(spot.x);
    const y = Math.round(spot.y);
    const frame = goal ? 1 + (Math.floor(walked / STEP_LENGTH) % 2) : 0;
    const turned = this.spot === spot ? this.directionTo(spot) : facing;
    image.setFrame(`${turned}-${frame}`).setPosition(x, y).setDepth(spot.y);
    shadow.setPosition(x, y);
  }

  /** Villagers amble a few steps, stop for a while, and wait for anyone who comes over. */
  private stroll(time: number, delta: number): void {
    for (const villager of this.villagers) {
      const { spot } = villager;
      const { roam } = spot;
      const met = Math.hypot(this.pos.x - spot.x, this.pos.y - spot.y) < POLITE_DISTANCE;
      if (!roam || this.calm || met) {
        villager.goal = null;
        villager.restUntil = Math.max(villager.restUntil, time + 1200);
      } else if (villager.goal) {
        this.strollOn(villager, time, delta);
      } else if (time > villager.restUntil) {
        // One axis at a time, like everyone else in the village.
        const sideways = roam.w > roam.h ? Math.random() < 0.7 : Math.random() < 0.3;
        villager.goal = sideways
          ? { x: roam.x + Math.random() * roam.w, y: spot.y }
          : { x: spot.x, y: roam.y + Math.random() * roam.h };
      }
      this.showVillager(villager);
    }
  }

  private strollOn(villager: Stroller, time: number, delta: number): void {
    const { spot, goal } = villager;
    if (!goal) return;
    const dx = goal.x - spot.x;
    const dy = goal.y - spot.y;
    const left = Math.hypot(dx, dy);
    const distance = Math.min(left, (STROLL_SPEED * delta) / 1000);
    const others = [this.pos, ...this.crowd.filter((other) => other !== spot), ...(this.target ? [this.target.spot] : [])];
    const next = left > 0.5 ? step(spot.x, spot.y, (dx / left) * distance, (dy / left) * distance, others) : spot;
    const moved = Math.hypot(next.x - spot.x, next.y - spot.y);
    if (moved === 0) {
      // Arrived, or something is in the way.
      villager.goal = null;
      villager.facing = "down";
      villager.restUntil = time + 2000 + Math.random() * 4000;
      return;
    }
    villager.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    villager.walked += moved;
    spot.arrowX += next.x - spot.x;
    spot.arrowY += next.y - spot.y;
    spot.x = next.x;
    spot.y = next.y;
  }

  private placeTarget(run: Run | null): void {
    this.target?.image.destroy();
    this.target?.shadow.destroy();
    this.target = null;
    // On Christmas morning they are at home, waiting.
    if (!run || run.christmas) return;
    const level = getLevel(run.levelId);
    const place = targetPlace(level, run.day, run.slot);
    if (!place) return;
    const { x, y } = TARGET_STANDS[place];
    this.target = {
      spot: { id: TARGET_ID, name: level.name, action: "Chat", line: "", x, y, arrowX: x, arrowY: y - 20 },
      shadow: this.add.image(x, y, "shadow").setAlpha(0.25).setDepth(DEPTH.shadow),
      image: this.add.image(x, y, level.sprite, "down-0").setOrigin(0.5, 1).setDepth(y),
    };
  }

  /** The target glides over to the player, on whichever side is further from the bank. */
  private joinOnIce(): void {
    if (!this.target || !this.shownRun) return;
    if (targetPlace(getLevel(this.shownRun.levelId), this.shownRun.day, this.shownRun.slot) !== "pond") return;
    const { spot, image, shadow } = this.target;
    const x = Math.round(this.pos.x) + (this.pos.x > POND.x ? -14 : 14);
    const y = Math.round(this.pos.y);
    Object.assign(spot, { x, y, arrowX: x, arrowY: y - 20 });
    image.setPosition(x, y).setDepth(y);
    shadow.setPosition(x, y);
  }

  /** Adds up the way round the pond, for as long as the player stays on the ice. */
  private countLaps(from: { x: number; y: number }): void {
    const { x, y } = this.pos;
    const away = pondDistance(x, y);
    if (away >= 1) this.skated = 0;
    // Spinning on the spot in the middle is not a lap.
    if (away >= 1 || away < 0.3) return;
    const turn = Math.atan2(y - POND.y, x - POND.x) - Math.atan2(from.y - POND.y, from.x - POND.x);
    this.skated += Phaser.Math.Angle.Wrap(turn);
    if (Math.abs(this.skated) < LAPS * Math.PI * 2) return;
    this.skated = 0;
    useGameStore.getState().finishLaps();
  }

  private walk(delta: number): void {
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
      const people = this.target ? [...this.crowd, this.target.spot] : this.crowd;
      const next = step(this.pos.x, this.pos.y, right * distance, down * distance, people);
      const moved = Math.hypot(next.x - this.pos.x, next.y - this.pos.y);
      const from = this.pos;
      this.pos = next;
      this.countLaps(from);
      const before = Math.floor(this.walked / STEP_LENGTH);
      this.walked = moved > 0 ? this.walked + moved : 0;
      if (moved > 0 && Math.floor(this.walked / STEP_LENGTH) > before) this.leaveFootprint();
    } else {
      this.walked = 0;
    }

    const frame = this.walked > 0 ? 1 + (Math.floor(this.walked / STEP_LENGTH) % 2) : 0;
    const x = Math.round(this.pos.x);
    const y = Math.round(this.pos.y);
    this.player
      .setTexture(this.marshmallow ? "playerScarf" : "player", `${this.facing}-${frame}`)
      .setPosition(x, y).setDepth(this.pos.y);
    this.playerShadow.setPosition(x, y);
  }

  private leaveFootprint(): void {
    const { x, y } = this.pos;
    if (pondDistance(x, y) < 1.05) return; // ice keeps no prints
    this.leftFoot = !this.leftFoot;
    const side = this.leftFoot ? -2 : 2;
    const sideways = this.facing === "left" || this.facing === "right";
    const onPath = isPathTile(Math.floor(x / TILE), Math.floor(y / TILE));
    const print = this.add
      .image(Math.round(x + (sideways ? 0 : side)), Math.round(y - 1 + (sideways ? side / 2 : 0)), "footprint")
      .setOrigin(0)
      .setDepth(DEPTH.footprint)
      .setTint(onPath ? 0x8c98c0 : 0xd4dbf0);
    this.tweens.add({
      targets: print,
      alpha: 0,
      delay: FOOTPRINT_LIFE * 0.3,
      duration: FOOTPRINT_LIFE * 0.7,
      onComplete: () => print.destroy(),
    });
  }

  private fadeWhatHidesThePlayer(): void {
    const { x, y } = this.pos;
    for (const { prop, image, extras } of this.fading) {
      const hidden =
        y < prop.y && y > prop.y - prop.h + 4 && Math.abs(x - prop.x) < prop.w / 2 + 2;
      const alpha = Phaser.Math.Linear(image.alpha, hidden ? 0.45 : 1, 0.15);
      image.setAlpha(alpha);
      // Bulbs shine above the night tint, so they must dodge anyone standing in front.
      const player = this.player.getBounds();
      for (const part of extras) {
        part.setAlpha(y > prop.y && player.contains(part.x, part.y) ? 0 : alpha);
      }
    }
    this.backWindow.setVisible(isBehindCottage(x, y));
  }

  private updatePrompt(time: number, playing: boolean): void {
    const store = useGameStore.getState();
    const spot = playing
      ? nearestSpot(this.pos.x, this.pos.y, this.target?.spot ?? null, this.crowd)
      : null;

    if (spot !== this.spot) {
      this.spot = spot;
      this.arrow.setVisible(spot !== null);
      store.setNearby(spot && { id: spot.id, name: spot.name, action: spot.action });
      this.villagers.forEach((villager) => this.showVillager(villager));
      this.target?.image.setFrame(`${this.target.spot === spot ? this.directionTo(spot) : "down"}-0`);
    }
    if (!spot) return;

    const bounce = this.calm ? 0 : Math.round(Math.abs(Math.sin(time / 220)) * 4);
    this.arrow.setPosition(Math.round(spot.arrowX), Math.round(spot.arrowY) - bounce);
  }

  /** The way someone at `from` turns to look at the player. */
  private directionTo(from: Spot): Direction {
    const dx = this.pos.x - from.x;
    const dy = this.pos.y - from.y;
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "right" : "left";
    return dy > 0 ? "down" : "up";
  }

  /** Follows in whole pixels, in step with the player, so nothing shimmers. */
  private placeCamera(): void {
    const { width, height } = this.scale;
    const centre = (at: number, view: number, world: number) =>
      Phaser.Math.Clamp(Math.round(at) - Math.floor(view / 2), 0, Math.max(0, world - view));
    this.cameras.main.setScroll(
      centre(this.pos.x, width, WORLD_W),
      centre(this.pos.y - 8, height, WORLD_H),
    );
  }
}
