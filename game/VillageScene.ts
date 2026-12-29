import * as Phaser from "phaser";
import { SECRETTE } from "@/lib/content/secrette";
import { TIME_SLOTS, type TimeSlot } from "@/lib/content/types";
import { getLevel, isChristmasEve, isIn, targetPlace } from "@/lib/levels";
import { hiddenAt } from "@/lib/memories";
import { cracksToday, holeToday, isInHole } from "@/lib/ice";
import { areSinging } from "@/lib/carols";
import { eventOn } from "@/lib/events";
import { arrowTo } from "@/lib/guidance";
import { scrapAt } from "@/lib/recipe";
import type { Run } from "@/lib/run";
import { playSound } from "@/lib/sounds";
import { useSettings } from "@/lib/settings";
import { outfitKey, snowmanNow } from "@/lib/snowman";
import { thingAt } from "@/lib/things";
import { TARGET_ID, useGameStore } from "@/lib/store";
import type { Direction } from "./art/characters";
import { TREE_BULBS } from "./art/scenery";
import { THING_ART } from "./art/things";
import { drawSnowman, SNOWMAN_H, SNOWMAN_W } from "./art/snowman";
import { addPicture, createTextures } from "./art/textures";
import { lightKey, paintLightMap } from "./lighting";
import {
  BIG_TREE, CHIMNEYS, COTTAGE, PLAYER_START, PROPS, WORLD_H, WORLD_W,
  LETTER_SPOT, PERCHES, SCRAP_SPOTS, SINGERS, SINGERS_SPOT, POND, TARGET_STANDS, areaAt, canStand, doorstepOf, isBehindCottage, isPathTile, nearestSpot, placesOn, pondDistance, step, TILE, villagersAt,
  type Point, type Prop, type Spot, type Villager,
} from "./map";
import { STEP_LENGTH, WalkScene } from "./WalkScene";

const FOOTPRINT_LIFE = 5000;
const LAPS = 3;
const OFF_THE_POND = 1.3;
const LIGHT_FADE = 900;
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

/** How far the arrow floats from the player, and how close they get before it has done its job. */
const WAY_REACH = 20;
const WAY_SHOWN = 48;

const DUNK_MS = 1100;
/** Any lower, and the trees in front would hide whoever climbs out. */
const LOWEST_BANK = 281;

export class VillageScene extends WalkScene {
  private leftFoot = false;
  /** How far round the pond the player has skated, in radians. Turning back undoes it. */
  private skated = 0;
  private flakes: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private backWindow!: Phaser.GameObjects.Image;
  private cottage!: Phaser.GameObjects.Image;
  private balcony!: Phaser.GameObjects.Image;
  private villagers: Stroller[] = [];
  /** Copies of the villagers, which move as they stroll. */
  private crowd: Villager[] = [];
  /** Which finds are laid out, to notice when they change. */
  private found = "";
  /** Things left on benches this run, and a letter in the snow. */
  private finds: { spot: Spot; image: Phaser.GameObjects.Image }[] = [];
  private target: { spot: Spot; image: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Image } | null = null;
  private singers: { x: number; y: number; image: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Image }[] = [];
  /** The little arrow beside the player, for a day when the target is nowhere to be seen. */
  private way!: Phaser.GameObjects.Image;
  /** Coming down twice as thick. */
  private heavySnow = false;
  private snowman!: Phaser.GameObjects.Image;
  private cracks: Phaser.GameObjects.Image[] = [];
  /** Under the ice until this time. */
  private dunkedUntil: number | null = null;
  private wobbleUntil = 0;
  private shownLight: TimeSlot = "evening";
  private lightLayers!: Record<TimeSlot, Phaser.GameObjects.Image>;
  private fading: { prop: Prop; image: Phaser.GameObjects.Image; extras: Phaser.GameObjects.Image[] }[] = [];

  constructor() {
    super("village");
  }

  create(): void {
    createTextures(this.textures);
    TIME_SLOTS.forEach((slot) => paintLightMap(this.textures, slot));
    this.pos = { ...PLAYER_START };
    this.followSettings();

    this.add.image(0, 0, "ground").setOrigin(0).setDepth(DEPTH.ground);
    this.addProps();
    this.addPeople();
    this.addPlayer(DEPTH);
    this.way = this.add.image(0, 0, "wayStraight").setDepth(DEPTH.prompt).setAlpha(0.9).setVisible(false);
    this.addSnowfall();
    this.addSmoke();
    const light = (slot: TimeSlot) =>
      this.add
        .image(0, 0, lightKey(slot))
        .setOrigin(0)
        .setDepth(DEPTH.light)
        .setBlendMode(Phaser.BlendModes.MULTIPLY)
        .setAlpha(slot === this.shownLight ? 1 : 0);
    this.lightLayers = { morning: light("morning"), midday: light("midday"), afternoon: light("afternoon"), evening: light("evening") };

    this.events.on(Phaser.Scenes.Events.WAKE, () => {
      // Whatever happened indoors has already happened out here.
      this.followRun(useGameStore.getState().run, useGameStore.getState().screen === "title", true);
      this.comeIn();
    });
    this.placeCamera(WORLD_W, WORLD_H);
    useGameStore.getState().setReady(true);
  }

  update(time: number, delta: number): void {
    // A long pause (a hidden tab) should not become one giant step through a wall.
    const { run, screen, panel, room } = useGameStore.getState();
    if (this.followSettings()) this.addSnowfall();
    if (room) {
      this.goThroughDoor(() => {
        this.followRun(run, false, true);
        this.pos = doorstepOf(room);
        this.facing = "down";
        this.scene.launch("interior", { room });
        this.scene.sleep();
      });
    }
    const settled = this.waitForCard(run, time);
    if (settled) this.followRun(run, screen === "title");
    const playing = settled && !this.leaving && screen === "village";
    const elapsed = Math.min(delta, 50);
    const from = this.pos;
    const people = [...this.crowd, ...this.singers, ...(this.target ? [this.target.spot] : [])];
    const hole = holeToday(this.shownRun);
    const fits = (x: number, y: number) => canStand(x, y) && !isInHole(hole, x, y);
    this.walk(playing && !panel && this.dunkedUntil === null ? elapsed : 0, people, fits, () => this.leaveFootprint());
    this.feelTheCold(time, people);
    if (this.pos !== from) this.countLaps(from);
    if (screen === "title" || (playing && !panel)) this.stroll(time, elapsed);
    this.fadeWhatHidesThePlayer();
    this.dressSnowman();
    this.sing(time);
    if (!this.leaving) this.updatePrompt(time, playing && this.dunkedUntil === null);
    this.pointTheWay(time, playing && !panel);
    const { area, setArea } = useGameStore.getState();
    const here = areaAt(this.pos.x, this.pos.y);
    if (!room && !this.leaving && here !== area) setArea(here);
    this.placeCamera(WORLD_W, WORLD_H);
  }

  // ------------------------------------------------------------- set-up

  private addProps(): void {
    for (const prop of PROPS) {
      if (prop.texture === "snowman") {
        // One pixel of him is sunk in the snow.
        this.snowman = this.add.image(prop.x - SNOWMAN_W / 2, prop.y - SNOWMAN_H + 1, "smoke").setOrigin(0).setDepth(prop.y);
        this.dressSnowman();
        continue;
      }
      // Whole-pixel top-left corners keep every sprite on the pixel grid.
      const image = this.add
        .image(Math.round(prop.x - prop.w / 2), prop.y - prop.h, prop.texture)
        .setOrigin(0)
        .setDepth(prop.y);
      if (prop === COTTAGE) this.cottage = image;
      if (prop.texture === "balcony") this.balcony = image;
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
    this.crowd = villagersAt(1, this.shownLight, false);
    this.villagers = this.crowd.map((spot, i) => ({
      spot,
      facing: "down",
      walked: 0,
      goal: null,
      restUntil: 1500 + i * 1300,
      shadow: shadow(spot.x, spot.y),
      image: this.add.image(spot.x, spot.y, spot.texture, "down-0").setOrigin(0.5, 1).setDepth(spot.y),
    }));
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
          frequency: (this.calm ? frequency * CALM_SNOW : frequency) / (this.heavySnow ? 2 : 1),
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

  /** Catches the village up with the story: the light, and where the target is. */
  private followRun(run: Run | null, onTitle: boolean, atOnce = false): void {
    const light = onTitle || !run ? "evening" : run.slot;
    if (light !== this.shownLight) {
      this.shownLight = light;
      for (const slot of TIME_SLOTS) {
        this.tweens.killTweensOf(this.lightLayers[slot]);
        this.tweens.add({ targets: this.lightLayers[slot], alpha: slot === light ? 1 : 0, duration: atOnce ? 0 : LIGHT_FADE });
      }
    }
    if (run === this.shownRun) return;
    this.layFinds(run);
    this.crackIce(run);
    this.dressCottage(run?.levelId === SECRETTE.id);
    const previous = this.shownRun;
    this.shownRun = run;
    if (run && run.seed !== previous?.seed) {
      this.pos = { ...PLAYER_START };
      this.facing = "down";
      this.dunkedUntil = null;
    }
    if (
      run && run.seed === previous?.seed && run.day === previous.day && run.slot === previous.slot
    ) {
      if (run.skating && !previous.skating) this.joinOnIce();
      return;
    }
    this.skated = 0;
    this.placeTarget(run);
    this.placeSingers(run);
    const heavy = run !== null && !run.christmas && eventOn(getLevel(run.levelId), run.day) === "snow";
    if (heavy !== this.heavySnow) {
      this.heavySnow = heavy;
      this.addSnowfall();
    }

    const isEve = run !== null && isChristmasEve(getLevel(run.levelId), run.day, run.slot);
    this.moveVillagers(villagersAt(run?.day ?? 1, light, isEve));
    if (isEve) {
      // Join them in front of the tree.
      this.pos = { ...PLAYER_START };
      this.facing = "up";
    }
  }

  /** Everybody goes about their day, out of sight behind the day card. */
  private moveVillagers(everyone: Villager[]): void {
    everyone.forEach((villager, i) => {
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
    const others = [this.pos, ...this.singers, ...this.crowd.filter((other) => other !== spot), ...(this.target ? [this.target.spot] : [])];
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

  /** The cottage by the balcony belongs to whoever the player is shopping for. */
  private dressCottage(isFlat: boolean): void {
    this.cottage.setTexture(isFlat ? "flat" : "cottage");
    this.balcony.setTexture(isFlat ? "balconyTidy" : "balcony");
  }

  /** Puts the snowman in whatever he should be wearing today. */
  private dressSnowman(): void {
    const outfit = snowmanNow(this.shownRun, useSettings.getState().keepSnowman);
    const key = `snowman-${outfitKey(outfit)}`;
    if (this.snowman.texture.key === key) return;
    const before = this.snowman.texture.key;
    addPicture(this.textures, key, drawSnowman(outfit));
    this.snowman.setTexture(key);
    if (before.startsWith("snowman-")) this.textures.remove(before);
  }

  private layFinds(run: Run | null): void {
    const { save } = useGameStore.getState();
    const things = run ? PERCHES.flatMap((perch) => {
      const thing = thingAt(run, perch.id);
      return thing ? [{ perch, thing }] : [];
    }) : [];
    const letter = run !== null && hiddenAt(LETTER_SPOT.id, run, save) !== null;
    const scraps = run ? SCRAP_SPOTS.filter(({ id }) => scrapAt(id, run, save)) : [];
    const wanted = [...things.map(({ perch, thing }) => `${perch.id}:${thing.id}`), ...(letter ? [LETTER_SPOT.id] : []), ...scraps.map(({ id }) => id)].join();
    if (wanted === this.found) return;
    this.found = wanted;
    this.finds.forEach(({ image }) => image.destroy());
    this.finds = things.map(({ perch, thing }) => {
      const { w, h } = THING_ART[thing.id];
      return {
        spot: {
          id: perch.id, perch: perch.id, name: thing.name, action: "Take a look", line: "",
          x: perch.standX, y: perch.standY, arrowX: perch.x, arrowY: perch.y - h - 2,
        },
        image: this.add.image(perch.x - w / 2, perch.y - h, `thing-${thing.id}`).setOrigin(0).setDepth(perch.on + 0.5),
      };
    });
    for (const spot of scraps) {
      this.finds.push({ spot, image: this.add.image(spot.x - 2, spot.y - 4, "scrap").setOrigin(0.5, 1).setDepth(spot.y - 6) });
    }
    if (letter) {
      const { x, y } = LETTER_SPOT;
      this.finds.push({ spot: LETTER_SPOT, image: this.add.image(x, y - 2, "letter").setOrigin(0.5, 1).setDepth(y - 6) });
    }
  }

  private placeTarget(run: Run | null): void {
    this.target?.image.destroy();
    this.target?.shadow.destroy();
    this.target = null;
    // On Christmas morning they are at home, waiting.
    if (!run || run.christmas) return;
    const level = getLevel(run.levelId);
    const place = targetPlace(level, run.day, run.slot);
    if (!place || isIn(level, run.day, run.slot)) return;
    const { x, y } = TARGET_STANDS[place];
    this.target = {
      spot: { id: TARGET_ID, name: level.name, action: "Chat", line: "", x, y, arrowX: x, arrowY: y - 20 },
      shadow: this.add.image(x, y, "shadow").setAlpha(0.25).setDepth(DEPTH.shadow),
      image: this.add.image(x, y, level.sprite, "down-0").setOrigin(0.5, 1).setDepth(y),
    };
  }

  private placeSingers(run: Run | null): void {
    this.singers.forEach(({ image, shadow }) => {
      image.destroy();
      shadow.destroy();
    });
    this.singers = areSinging(run) ? SINGERS.map(({ texture, x, y }) => ({
      x, y,
      shadow: this.add.image(x, y, "shadow").setAlpha(0.25).setDepth(DEPTH.shadow),
      image: this.add.image(x, y, texture, "down-0").setOrigin(0.5, 1).setDepth(y),
    })) : [];
  }

  /** They bob in turn, more or less in time. */
  private sing(time: number): void {
    this.singers.forEach(({ image, y }, i) => image.setY(y - (!this.calm && Math.floor(time / 450 + i) % 3 === 0 ? 1 : 0)));
  }

  /** A small arrow beside the player, towards somebody who has not been found all day. */
  private pointTheWay(time: number, playing: boolean): void {
    const run = this.shownRun;
    const place = playing && !this.leaving && run ? arrowTo(run) : null;
    const goal = place && run && (isIn(getLevel(run.levelId), run.day, run.slot) ? placesOn(run.levelId).find(({ id }) => id === place) : TARGET_STANDS[place]);
    const away = goal ? Math.hypot(goal.x - this.pos.x, goal.y - this.pos.y) : 0;
    this.way.setVisible(away > WAY_SHOWN);
    if (!goal || away <= WAY_SHOWN) return;
    // One of eight ways, so the art is only ever turned by a quarter.
    const eighth = (Math.round(Math.atan2(goal.y - this.pos.y, goal.x - this.pos.x) / (Math.PI / 4)) + 8) % 8;
    const turn = (eighth * Math.PI) / 4;
    const reach = WAY_REACH + (this.calm ? 0 : Math.round(Math.sin(time / 400)));
    this.way
      .setTexture(eighth % 2 ? "wayDiagonal" : "wayStraight")
      .setAngle(Math.floor(eighth / 2) * 90)
      .setPosition(Math.round(this.pos.x + Math.cos(turn) * reach) + 0.5, Math.round(this.pos.y - 7 + Math.sin(turn) * reach) + 0.5);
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

  protected isOnIce(): boolean {
    return pondDistance(this.pos.x, this.pos.y) < 1;
  }

  /** Coming down on the ice. The third time in a day, it has had enough. */
  protected land(): void {
    const { shownRun: run, pos } = this;
    if (!this.isOnIce()) playSound("snowStep");
    if (!run || !this.isOnIce() || holeToday(run)) return;
    // Cracks stay on the ice, however close to the edge the jump was.
    let { x, y } = pos;
    while (pondDistance(x, y) > 0.62) {
      x += (POND.x - x) * 0.1;
      y += (POND.y - y) * 0.1;
    }
    const now = this.time.now;
    const stage = useGameStore.getState().jumpOnIce({ x: Math.round(x), y: Math.round(y) });
    if (stage === 2) this.wobbleUntil = now + 500;
    if (stage < 3) return;
    this.dunkedUntil = now + DUNK_MS;
    this.speed = { x: 0, y: 0 };
    const splash = this.add.image(Math.round(x), Math.round(y) + 2, "splash-0").setOrigin(0.5, 1).setScale(2).setDepth(pos.y + 1);
    [1, 2].forEach((frame) => this.time.delayedCall(frame * 170, () => splash.setTexture(`splash-${frame}`)));
    this.time.delayedCall(600, () => splash.destroy());
  }

  /** Draws today's cracks where they were made. */
  private crackIce(run: Run | null): void {
    this.cracks.forEach((crack) => crack.destroy());
    const marks = cracksToday(run);
    this.cracks = marks.map(({ x, y }, i) =>
      this.add.image(x, y, ["crackSmall", "crackBig", "iceHole"][i]).setDepth(DEPTH.footprint + i));
  }

  /** Under the water, back out on the bank, and blue until there has been cocoa. */
  private feelTheCold(time: number, people: Point[]): void {
    if (this.dunkedUntil !== null && time >= this.dunkedUntil) {
      this.dunkedUntil = null;
      this.pos = this.nearestBank(people);
      this.facing = "down";
      this.showPlayer();
      useGameStore.getState().climbOut();
    }
    this.setPlayerVisible(this.dunkedUntil === null);
    const isCold = this.shownRun?.cold ?? false;
    const shakes = !this.calm && (time < this.wobbleUntil || (isCold && time % 1400 < 420));
    if (shakes) this.player.x += Math.floor(time / 60) % 2 ? 1 : 0;
  }

  /** The closest dry snow to where the player went in. */
  private nearestBank(people: Point[]): Point {
    const { x, y } = this.pos;
    let best: Point = { x: 104, y: 230 };
    let nearest = Infinity;
    for (let turn = 0; turn < 48; turn++) {
      const angle = (turn / 48) * Math.PI * 2;
      const at = { x: Math.round(POND.x + Math.cos(angle) * (POND.rx + 9)), y: Math.round(POND.y + Math.sin(angle) * (POND.ry + 9)) };
      const away = Math.hypot(at.x - x, at.y - y);
      const isFree = at.y <= LOWEST_BANK && canStand(at.x, at.y) && !people.some((person) => Math.hypot(person.x - at.x, person.y - at.y) < 14);
      if (isFree && away < nearest) [best, nearest] = [at, away];
    }
    return best;
  }

  /** Adds up the way round the pond, for as long as the player stays on the ice, or close to it. */
  private countLaps(from: { x: number; y: number }): void {
    const { x, y } = this.pos;
    const away = pondDistance(x, y);
    // Sliding onto the bank for a moment is forgiven. Walking off is not.
    if (away >= OFF_THE_POND) this.skated = 0;
    // Spinning on the spot in the middle is not a lap.
    if (away >= OFF_THE_POND || away < 0.3) return;
    const turn = Math.atan2(y - POND.y, x - POND.x) - Math.atan2(from.y - POND.y, from.x - POND.x);
    this.skated += Phaser.Math.Angle.Wrap(turn);
    if (Math.abs(this.skated) < LAPS * Math.PI * 2) return;
    this.skated = 0;
    useGameStore.getState().finishLaps();
  }

  private leaveFootprint(): void {
    const { x, y } = this.pos;
    if (pondDistance(x, y) < 1.05) return; // ice keeps no prints
    this.tread("snowStep");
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
    const spot = playing
      ? nearestSpot(this.pos.x, this.pos.y, this.target?.spot ?? null, this.crowd, [...this.finds.map(({ spot }) => spot), ...(this.singers.length ? [SINGERS_SPOT] : [])], this.shownRun?.levelId)
      : null;

    if (!this.showPrompt(time, spot)) return;
    this.villagers.forEach((villager) => this.showVillager(villager));
    this.target?.image.setFrame(`${this.target.spot === spot ? this.directionTo(spot) : "down"}-0`);
  }
}
