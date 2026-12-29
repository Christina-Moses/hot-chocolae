import * as Phaser from "phaser";
import { TIME_SLOTS, type TimeSlot } from "@/lib/content/types";
import type { Run } from "@/lib/run";
import { useGameStore } from "@/lib/store";
import { nearestOf, type Point } from "./map";
import { canStandIn, isLeaving, roomEntrance, ROOMS, type Room, type RoomId, type RoomProp, type RoomSpot } from "./rooms";
import { WalkScene } from "./WalkScene";

const DEPTH = { floor: -1000, flat: -900, shadow: -800, hung: -700, shade: 1000, glow: 1010, outside: 1020, prompt: 1200 };

/** Further than any glow reaches. */
const OUTSIDE = 120;

/** The colour laid over the whole room at each time of day. */
const SHADE: Record<TimeSlot, number> = { morning: 0xf2f1ff, afternoon: 0xffeedb, evening: 0xa9a3cf };
const GLOW: Record<TimeSlot, number> = { morning: 0.1, afternoon: 0.16, evening: 0.34 };

interface Piece {
  prop: RoomProp;
  image: Phaser.GameObjects.Image;
  glow?: Phaser.GameObjects.Image;
}

/** Whichever room the player has walked into. Built afresh each time. */
export class InteriorScene extends WalkScene {
  private room!: Room;
  private pieces: Piece[] = [];
  private spots: RoomSpot[] = [];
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
    this.addPlayer(DEPTH);
    this.pos = roomEntrance(this.room);
    this.facing = "up";
    this.standAt = null;
    this.lastMessage = null;
    this.shownRun = null;
    this.follow(useGameStore.getState().run);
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
    this.walk(playing && !panel ? Math.min(delta, 50) : 0, [], (x, y) => this.standAt !== null || canStandIn(this.room, x, y));
    if (this.standAt && (this.pos.x !== before.x || this.pos.y !== before.y)) {
      this.pos = this.standAt;
      this.standAt = null;
    }
    if (playing && isLeaving(this.room, this.pos.x, this.pos.y)) leaveRoom();
    else if (!this.leaving) {
      const spot = playing ? nearestOf(this.pos.x, this.pos.y, this.spots) : null;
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
      ? this.add.image(prop.x, prop.y - prop.h / 2, "glow").setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD)
      : undefined;
    return { prop, image, glow };
  }

  /** Catches the room up with the story: the light, what is switched on, and what has been taken. */
  private follow(run: Run | null): void {
    this.shownRun = run;
    if (!run) return;
    const { slot, items, switched } = run;
    this.shade.setFillStyle(SHADE[slot]);
    for (const { prop, image, glow } of this.pieces) {
      const on = prop.switchId !== undefined && switched.includes(prop.switchId);
      const texture = prop.window && slot === TIME_SLOTS[2] ? "windowNight" : on ? `${prop.texture}On` : prop.texture;
      image.setTexture(texture).setVisible(!prop.item || !items.includes(prop.item));
      glow?.setVisible(on || prop.switchId === undefined).setAlpha(GLOW[slot]);
    }
    // Keep the same objects, so whatever is in reach stays in reach.
    const here = this.room.spots.filter(({ take }) => !take || !items.includes(take));
    this.spots = here.map((spot) => {
      const known = this.spots.find(({ id }) => id === spot.id) ?? { ...spot };
      return Object.assign(known, { action: spot.use && switched.includes(spot.id) ? spot.use.undo : spot.action });
    });
  }
}
