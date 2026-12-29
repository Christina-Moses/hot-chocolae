import * as Phaser from "phaser";
import type { TimeSlot } from "@/lib/content/types";
import type { Run } from "@/lib/run";
import { getLevel, isIn } from "@/lib/levels";
import { TARGET_ID, useGameStore } from "@/lib/store";
import { thingAt } from "@/lib/things";
import { THING_ART } from "./art/things";
import type { Direction } from "./art/characters";
import { nearestOf, type Point, type Spot } from "./map";
import { canStandIn, isLeaving, roomEntrance, ROOMS, type HostRoute, type Room, type RoomId, type RoomProp, type RoomSpot } from "./rooms";
import { STEP_LENGTH, WalkScene } from "./WalkScene";

const DEPTH = { floor: -1000, flat: -900, shadow: -800, hung: -700, shade: 1000, glow: 1010, outside: 1020, prompt: 1200 };

/** Further than any glow reaches. */
const OUTSIDE = 120;

/** The colour laid over the whole room at each time of day. */
const SHADE: Record<TimeSlot, number> = { morning: 0xf2f1ff, midday: 0xffffff, afternoon: 0xffeedb, evening: 0xa9a3cf };
const GLOW: Record<TimeSlot, number> = { morning: 0.08, midday: 0.05, afternoon: 0.12, evening: 0.2 };

interface Piece {
  prop: RoomProp;
  image: Phaser.GameObjects.Image;
  glow?: Phaser.GameObjects.Image;
}

const HOST_SPEED = 34;
/** How long she stays in the room, and then in the kitchen. */
const HOST_STAYS = 9000;
const HOST_AWAY = 9000;

/** Multiplies two colours, so a room keeps its own light at every hour. */
const blend = (a: number, b: number) =>
  [16, 8, 0].reduce((sum, shift) => sum + (Math.round((((a >> shift) & 255) * ((b >> shift) & 255)) / 255) << shift), 0);

/** Whoever lives here, in and out of the kitchen. */
interface Host extends HostRoute {
  spot: Spot;
  image: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  facing: Direction;
  walked: number;
  goal: Point | null;
  /** Milliseconds until she next moves. */
  rest: number;
  visits: number;
}

/** Whichever room the player has walked into. Built afresh each time. */
export class InteriorScene extends WalkScene {
  private room!: Room;
  private pieces: Piece[] = [];
  private spots: RoomSpot[] = [];
  private belongings: RoomSpot[] = [];
  private host: Host | null = null;
  private shade!: Phaser.GameObjects.Rectangle;
  /** Where to stand on getting up. Null while on their feet. */
  private standAt: Point | null = null;
  /** The last thing read, so sitting down happens once for each. */
  private lastMessage: string | null = null;

  constructor() {
    super("interior");
  }

  create({ room }: { room: RoomId }): void {
    this.room = ROOMS[room];
    this.followSettings();
    this.add.image(0, 0, `room-${room}`).setOrigin(0).setDepth(DEPTH.floor);
    this.pieces = this.room.props.map((prop) => this.addPiece(prop));
    this.shade = this.add
      .rectangle(0, 0, this.room.w, this.room.h, 0xffffff)
      .setOrigin(0).setDepth(DEPTH.shade).setBlendMode(Phaser.BlendModes.MULTIPLY);
    // The light stays indoors.
    const { w, h } = this.room;
    for (const [x, y, width, height] of [[-OUTSIDE, -OUTSIDE, w + 2 * OUTSIDE, OUTSIDE], [-OUTSIDE, h, w + 2 * OUTSIDE, OUTSIDE], [-OUTSIDE, 0, OUTSIDE, h], [w, 0, OUTSIDE, h]]) {
      this.add.rectangle(x, y, width, height, 0x1b2340).setOrigin(0).setDepth(DEPTH.outside);
    }
    for (const { x, y, w: width, h: height } of this.room.cuts) {
      this.add.rectangle(x, y, width, height, 0x1b2340).setOrigin(0).setDepth(DEPTH.outside);
    }
    this.addPlayer(DEPTH);
    this.pos = roomEntrance(this.room);
    this.facing = "up";
    this.standAt = null;
    this.lastMessage = null;
    this.shownRun = null;
    const { run } = useGameStore.getState();
    this.spots = [];
    this.follow(run);
    this.host = null;
    if (run) this.addBelongings(run);
    useGameStore.getState().setWatched(this.host !== null);
    this.showPlayer();
    this.placeCamera(this.room.w, this.room.h);
    this.comeIn();
  }

  update(time: number, delta: number): void {
    const { run, screen, panel, room, message, leaveRoom } = useGameStore.getState();
    this.followSettings();
    if (room !== this.room.id) {
      this.goThroughDoor(() => {
        this.scene.wake("village");
        this.scene.stop();
      });
    }
    const settled = this.waitForCard(run, time);
    if (settled && run !== this.shownRun) this.follow(run);
    const playing = settled && !this.leaving && screen === "village";
    const before = this.pos;
    const elapsed = playing && !panel ? Math.min(delta, 50) : 0;
    this.potter(elapsed);
    const people = this.host?.image.visible ? [this.host.spot] : [];
    this.walk(elapsed, people, (x, y) => this.standAt !== null || canStandIn(this.room, x, y), () => this.tread("softStep"));
    if (this.standAt && (this.pos.x !== before.x || this.pos.y !== before.y)) {
      this.pos = this.standAt;
      this.standAt = null;
    }
    if (playing && isLeaving(this.room, this.pos.x, this.pos.y)) leaveRoom();
    else if (!this.leaving) {
      const { x, y } = this.pos;
      const host = nearestOf(x, y, this.host?.image.visible ? [this.host.spot] : []);
      const spot: RoomSpot | null = playing ? (host ?? nearestOf(x, y, [...this.spots, ...this.belongings])) : null;
      this.showPrompt(time, spot);
      if (spot?.seat && message && message !== this.lastMessage && !this.standAt) {
        this.standAt = { x: spot.x, y: spot.y };
        this.pos = { ...spot.seat };
        this.facing = "down";
        this.showPlayer();
      }
      this.lastMessage = message;
    }
    this.placeCamera(this.room.w, this.room.h);
  }

  private addPiece(prop: RoomProp): Piece {
    const depth = prop.flat ? DEPTH.flat : prop.hangs ? DEPTH.hung : prop.on !== undefined ? prop.on + 0.5 : prop.y;
    const image = this.add.image(Math.round(prop.x - prop.w / 2), prop.y - prop.h, prop.texture).setOrigin(0).setDepth(depth);
    const glow = prop.glows
      ? this.add.image(prop.x, prop.y - prop.h / 2, "glow").setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD).setTint(this.room.light.glow)
      : undefined;
    return { prop, image, glow };
  }

  /** Things that differ from run to run, and whoever lives here. */
  private addBelongings(run: Run): void {
    this.belongings = (this.room.perches ?? []).flatMap((perch) => {
      const thing = thingAt(run, perch.id);
      if (!thing) return [];
      const { w, h } = THING_ART[thing.id];
      this.add.image(perch.x - w / 2, perch.y - h, `thing-${thing.id}`).setOrigin(0).setDepth(perch.on + 0.5);
      return [{
        id: perch.id, perch: perch.id, name: thing.name, action: "Take a look", line: "",
        x: perch.standX, y: perch.standY, arrowX: perch.x, arrowY: perch.y - h - 2,
      }];
    });
    const level = getLevel(run.levelId);
    const { host } = this.room;
    if (!host || !isIn(level, run.day, run.slot)) return;
    const [{ x, y }] = host.potters;
    this.host = {
      spot: { id: TARGET_ID, name: level.name, action: "Chat", line: "", x, y, arrowX: x, arrowY: y - 20 },
      shadow: this.add.image(x, y, "shadow").setAlpha(0.25).setDepth(DEPTH.shadow),
      image: this.add.image(x, y, level.sprite, "down-0").setOrigin(0.5, 1).setDepth(y),
      ...host, facing: "down", walked: 0, goal: null, rest: HOST_STAYS, visits: 0,
    };
  }

  /** She goes to the kitchen and comes back, over and over. While she is gone, nobody is watching. */
  private potter(delta: number): void {
    const { host } = this;
    if (!host || delta === 0) return;
    const { spot, image, shadow } = host;
    const met = image.visible && Math.hypot(this.pos.x - spot.x, this.pos.y - spot.y) < 20;
    if (!host.goal) {
      if (!met) host.rest -= delta;
      if (host.rest > 0) {
        image.setFrame(`${met ? this.directionTo(spot) : host.facing}-0`);
        return;
      }
      if (image.visible) host.goal = host.away;
      else {
        host.visits++;
        host.goal = host.potters[host.visits % host.potters.length];
        image.setVisible(true);
        shadow.setVisible(true);
        useGameStore.getState().setWatched(true);
      }
    }
    const { goal } = host;
    // Sideways first on the way out, and last on the way back, to keep clear of the lamp.
    const across = goal.x - spot.x;
    const along = goal.y - spot.y;
    const step = (HOST_SPEED * delta) / 1000;
    const goesAcross = goal === host.away ? Math.abs(across) > 0.5 : Math.abs(along) <= 0.5;
    if (goesAcross) spot.x += Math.sign(across) * Math.min(step, Math.abs(across));
    else spot.y += Math.sign(along) * Math.min(step, Math.abs(along));
    host.facing = goesAcross ? (across > 0 ? "right" : "left") : along > 0 ? "down" : "up";
    host.walked += step;
    spot.arrowX = spot.x;
    spot.arrowY = spot.y - 20;
    if (Math.abs(goal.x - spot.x) < 0.5 && Math.abs(goal.y - spot.y) < 0.5) {
      const away = goal === host.away;
      host.goal = null;
      host.facing = "down";
      host.rest = away ? HOST_AWAY : HOST_STAYS;
      image.setVisible(!away);
      shadow.setVisible(!away);
      if (away) useGameStore.getState().setWatched(false);
    }
    const frame = host.goal ? 1 + (Math.floor(host.walked / STEP_LENGTH) % 2) : 0;
    image.setFrame(`${host.facing}-${frame}`).setPosition(Math.round(spot.x), Math.round(spot.y)).setDepth(spot.y);
    shadow.setPosition(Math.round(spot.x), Math.round(spot.y));
  }

  /** Catches the room up with the story: the light, what is switched on, and what has been taken. */
  private follow(run: Run | null): void {
    this.shownRun = run;
    if (!run) return;
    const { slot, items, switched } = run;
    this.shade.setFillStyle(blend(SHADE[slot], this.room.light.air));
    for (const { prop, image, glow } of this.pieces) {
      const on = prop.switchId !== undefined && switched.includes(prop.switchId);
      const texture = prop.window && slot === "evening" ? `${prop.texture}Night` : on ? `${prop.texture}On` : prop.texture;
      image.setTexture(texture).setVisible(!prop.item || !items.includes(prop.item));
      glow?.setVisible(on || prop.switchId === undefined).setAlpha(GLOW[slot]);
    }
    // Keep the same objects, so whatever is in reach stays in reach.
    const here = this.room.spots.filter(({ take, level }) => (!take || !items.includes(take)) && (!level || level === run.levelId));
    this.spots = here.map((spot) => {
      const known = this.spots.find(({ id }) => id === spot.id) ?? { ...spot };
      return Object.assign(known, { action: spot.use && switched.includes(spot.id) ? spot.use.undo : spot.action });
    });
  }
}
