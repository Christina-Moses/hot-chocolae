/** Small nudges for a player who is not sure what to do next. */
import type { PlaceId } from "@/game/map";
import { DAY_EVENTS, QUIET_TIPS, TIPS } from "./content/events";
import { eventOn, isHurried } from "./events";
import { getLevel, isChristmasEve, targetPlace } from "./levels";
import type { Run } from "./run";

const isLate = (run: Run) => run.slot === "afternoon" || run.slot === "evening";
const wasFound = (run: Run) => run.foundOn === run.day;
/** On a hurried day, somebody has to say where they went first. */
const hasAsked = (run: Run) => Object.values(run.talks).some(({ last }) => last === run.day);

/** Where the arrow points: at the target, once it is late in a day without them. Null when it keeps out of the way. */
export function arrowTo(run: Run): PlaceId | null {
  const level = getLevel(run.levelId);
  if (run.christmas || !isLate(run) || wasFound(run) || isChristmasEve(level, run.day, run.slot)) return null;
  if (isHurried(level, run.day) && !hasAsked(run)) return null;
  return targetPlace(level, run.day, run.slot);
}

const SPILL_WORRY = 60;

/** Today's tip: whatever would help most right now. */
export function tipFor(run: Run): string {
  const level = getLevel(run.levelId);
  const tip = () => {
    if (run.cold && !run.christmas) return TIPS.cold;
    if (run.christmas) return run.gift ? TIPS.wrap : TIPS.buy;
    if (run.spill >= SPILL_WORRY) return TIPS.spill;
    if (arrowTo(run)) return TIPS.arrow;
    const event = eventOn(level, run.day);
    const isEve = isChristmasEve(level, run.day, run.slot);
    if (!isEve && isLate(run) && !wasFound(run) && targetPlace(level, run.day, run.slot)) return TIPS.ask;
    if (!isEve && level.shy && run.thread?.heldBack) return TIPS.heldBack;
    return event ? DAY_EVENTS[event].tip : QUIET_TIPS[run.day % QUIET_TIPS.length];
  };
  return tip().replaceAll("{name}", level.name);
}
