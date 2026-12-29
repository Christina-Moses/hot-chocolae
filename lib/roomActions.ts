/** What happens when the player uses something in a room. */
import { ROOMS, type RoomId, type RoomSpot } from "@/game/rooms";
import { CHATTER } from "./content/chatter";
import { withTold } from "./eggs";
import { COOKIES_PER_BATCH } from "./friends";
import { ITEMS } from "./items";
import { getLevel } from "./levels";
import { snoopSpill, villagerTopic } from "./offline";
import { makeProfile } from "./profile";
import { withSpill } from "./recipe";
import type { Jotting, Notice, Run } from "./run";
import type { Save } from "./storage";
import { isPrivate, type PlacedThing } from "./things";
import { looksLeft } from "./visits";
import type { SoundName } from "./sounds";
import { PICKS_SPOT, staffPicks } from "./staffPicks";
import type { Nearby, Panel, ToastMessage } from "./store";

interface RoomResult {
  run: Run;
  message: string | null;
  jotting: Jotting | null;
  timesInARow: number;
  panel?: Panel;
  nearby?: Nearby;
  toast?: ToastMessage;
  sound?: SoundName;
}

const SEEN_ENOUGH = "You’ve had a good look at two things already. Any more, and somebody will ask what you’re up to.";

/** Once a day, the next table is talking about the person the player is shopping for. */
function listenIn(run: Run, times: number): Pick<RoomResult, "run" | "message" | "jotting"> {
  const chatter = CHATTER[(run.seed + run.day * 3 + times) % CHATTER.length];
  const idle = { run, message: `At the next table: ${chatter}`, jotting: null };
  if (run.christmas || run.overheard >= run.day) return idle;
  const level = getLevel(run.levelId);
  const profile = makeProfile(run.seed, level);
  const topic = villagerTopic(profile, run.seed, run.day, run.told);
  if (!topic) return idle;
  const jotting: Jotting = { text: topic.gossip, source: "the next table", topicId: topic.id, isHerring: profile.herrings.includes(topic) };
  return { run: { ...withTold(run, topic.id), overheard: run.day }, message: `The next table is talking about ${level.name}: “${topic.gossip}”`, jotting };
}

const CAUGHT: Record<string, string[]> = {
  mistelle: [
    "“Ooh, what have you found?” Mistelle is watching you from across the room.",
    "“Are you looking for something?” Mistelle’s eyebrows have gone all the way up.",
    "“That’s a very interested face!” Mistelle has stopped humming.",
  ],
  secrette: [
    "“That is mine.” Sécrétte has not looked up. She doesn’t need to.",
    "“Most people ask first,” says Sécrétte, from across the room.",
    "“It’s exactly where I left it. I’d like it to stay there.” Sécrétte is watching you.",
  ],
};

/** Looks at something of somebody's. Being seen gives the game away a little, and shows nothing. */
export function lookAt(thing: PlacedThing, perch: string, run: Run, timesSoFar: number, room: RoomId | null, watched: boolean, save: Save): Omit<RoomResult, "panel" | "nearby" | "toast"> & { noticing: Notice | null } {
  const result = { timesInARow: timesSoFar + 1, jotting: null };
  if (watched && isPrivate(room)) {
    const next = withSpill(run, snoopSpill(getLevel(run.levelId)), save);
    const lines = CAUGHT[run.levelId];
    return { ...result, run: next, message: `${lines[(run.spill + timesSoFar) % lines.length]} ${next.lidSpent === run.lidSpent ? "The Spill mug fills." : "The marshmallow lid catches it."}`, noticing: null };
  }
  const { visit } = run;
  const isNew = visit !== null && !visit.looked.includes(perch);
  if (isNew && looksLeft(run) === 0) {
    return { ...result, run, message: SEEN_ENOUGH, noticing: null };
  }
  const { id, name, topicId, isHerring, line } = thing;
  const looked = isNew ? { ...run, visit: { ...visit, looked: [...visit.looked, perch] } } : run;
  return {
    ...result,
    run: topicId ? withTold(looked, topicId) : looked,
    message: line,
    noticing: { id, name, text: line, source: room ? ROOMS[room].name : "a bench", topicId, isHerring },
  };
}

/** Reading the board is one of the visit's close looks. */
function readPicks(run: Run): Pick<RoomResult, "run" | "message" | "panel" | "sound"> {
  const { visit } = run;
  if (!visit || visit.looked.includes(PICKS_SPOT)) return { run, message: null, panel: "picks", sound: "rustle" };
  if (looksLeft(run) === 0) return { run, message: SEEN_ENOUGH };
  const seen: Run = { ...run, visit: { ...visit, looked: [...visit.looked, PICKS_SPOT] } };
  return { run: staffPicks(run).reduce<Run>((next, { topicId }) => (topicId ? withTold(next, topicId) : next), seen), message: null, panel: "picks", sound: "rustle" };
}

/** One batch a day. */
function bake(run: Run): Pick<RoomResult, "run" | "message" | "toast" | "sound"> {
  if (run.christmas) return { run, message: "There’s a note on the door: “Not today, love. Go and give your present. The buns can wait.”" };
  if (run.baked === run.day) return { run, message: "One batch a day, Bram says. The oven likes a rest, and so do trousers." };
  return {
    run: { ...run, baked: run.day, cookies: run.cookies + COOKIES_PER_BATCH },
    message: "In they go. You watch them all the way up, and then: ding! Golden, every one.",
    toast: { title: "Three warm cookies", text: "Far too many for one person. Somebody out there looks hungry.", icon: "cookie" },
    sound: "ding",
  };
}

/** Whether a postcard sent now would still get there in time. */
function postIsClosed(run: Run): string | null {
  if (run.christmas) return "The shutter is down. A card on it says, “Gone home to open my own.”";
  if (run.postcards.some(({ day }) => day === run.day)) return "“One a day each,” says the sign, “or my bag won’t close.”";
  if (run.day >= getLevel(run.levelId).days) return "The last bag before Christmas has already gone. Better to say it in person now.";
  return null;
}

/** Null when this is something the eggs look after. */
export function actInRoom(spot: RoomSpot, run: Run, timesSoFar: number): RoomResult | null {
  const { id, name, lines, bySlot, use, take, opens, listen, bakes, sound } = spot;
  const result = { run, message: null, jotting: null, timesInARow: timesSoFar + 1 };
  if (opens === "menu") return { ...result, panel: "menu", run: { ...run, readMenu: true } };
  if (opens === "bed" && run.christmas) return { ...result, message: "Not today. It’s Christmas morning, and there’s somebody to see." };
  if (opens === "picks") return { ...result, ...readPicks(run) };
  if (opens === "postcard") {
    const closed = postIsClosed(run);
    return closed ? { ...result, message: closed } : { ...result, panel: opens };
  }
  if (opens === "wrapping" && !run.gift) {
    return { ...result, message: run.christmas ? "Paper, scissors, ribbon. All it needs is a present. The market’s open." : lines?.[0] ?? null };
  }
  if (opens) return { ...result, panel: opens };
  if (bakes) return { ...result, ...bake(run) };
  if (take) {
    const { icon, name: title, taken } = ITEMS[take];
    return { ...result, run: { ...run, items: [...run.items, take] }, toast: { title, text: taken, icon }, sound: "rustle" };
  }
  if (use) {
    const wasOn = run.switched.includes(id);
    return {
      ...result,
      run: { ...run, switched: wasOn ? run.switched.filter((other) => other !== id) : [...run.switched, id] },
      message: wasOn ? use.off : use.on,
      nearby: { id, name, action: wasOn ? spot.action : use.undo },
      sound,
    };
  }
  if (listen) return { ...result, ...listenIn(run, timesSoFar) };
  if (bySlot) return { ...result, message: bySlot[run.slot] };
  if (lines) return { ...result, message: lines[timesSoFar % lines.length], sound };
  return null;
}
