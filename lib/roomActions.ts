/** What happens when the player uses something in a room. */
import type { RoomSpot } from "@/game/rooms";
import { CHATTER } from "./content/chatter";
import { withTold } from "./eggs";
import { ITEMS } from "./items";
import { getLevel } from "./levels";
import { villagerTopic } from "./offline";
import { makeProfile } from "./profile";
import type { Jotting, Run } from "./run";
import type { Nearby, Panel, ToastMessage } from "./store";

interface RoomResult {
  run: Run;
  message: string | null;
  jotting: Jotting | null;
  timesInARow: number;
  panel?: Panel;
  nearby?: Nearby;
  toast?: ToastMessage;
}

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

/** Null when this is something the eggs look after. */
export function actInRoom(spot: RoomSpot, run: Run, timesSoFar: number): RoomResult | null {
  const { id, name, lines, bySlot, use, take, opens, listen } = spot;
  const result = { run, message: null, jotting: null, timesInARow: timesSoFar + 1 };
  if (opens === "menu") return { ...result, panel: "menu", run: { ...run, readMenu: true } };
  if (opens === "bed" && run.christmas) return { ...result, message: "Not today. It’s Christmas morning, and there’s somebody to see." };
  if (opens) return { ...result, panel: opens };
  if (take) {
    const { icon, name: title, taken } = ITEMS[take];
    return { ...result, run: { ...run, items: [...run.items, take] }, toast: { title, text: taken, icon } };
  }
  if (use) {
    const wasOn = run.switched.includes(id);
    return {
      ...result,
      run: { ...run, switched: wasOn ? run.switched.filter((other) => other !== id) : [...run.switched, id] },
      message: wasOn ? use.off : use.on,
      nearby: { id, name, action: wasOn ? spot.action : use.undo },
    };
  }
  if (listen) return { ...result, ...listenIn(run, timesSoFar) };
  if (bySlot) return { ...result, message: bySlot[run.slot] };
  if (lines) return { ...result, message: lines[timesSoFar % lines.length] };
  return null;
}
