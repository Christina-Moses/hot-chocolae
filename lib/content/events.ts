/** What each day's banner says, and its tip in the journal. "{name}" is whoever the player is shopping for. */
import type { IconName } from "@/game/art/icons";
import type { EventId } from "../events";

export const DAY_EVENTS: Record<EventId, { title: string; line: string; icon: IconName; tip: string }> = {
  snow: {
    title: "First snowfall", line: "It came down all night, and it hasn’t finished yet.", icon: "snowflake",
    tip: "Say hello to everybody once. They always know where {name} has got to.",
  },
  mail: {
    title: "The mail mix-up", line: "Half the Hollow has woken up to somebody else’s post.", icon: "letter",
    tip: "A visit indoors uses one moment, however long you stay. The post office sounds busy today.",
  },
  carols: {
    title: "Carols in the square", line: "Three singers, two scarves, and one very brave high note.", icon: "bell",
    tip: "The singers are by the big tree until dusk. It costs nothing to stop and listen.",
  },
  busy: {
    title: "Everybody’s in a hurry", line: "{name} has been seen in four places already. Somebody will know the fifth.", icon: "sun",
    tip: "{name} is hard to catch today. Ask anybody you meet which way she went.",
  },
  eve: {
    title: "Christmas Eve", line: "The whole Hollow is rushing about. Tonight, when the lamps are lit, everyone meets at the big tree.", icon: "present",
    tip: "Sort your notes before tonight. Tomorrow is the market, and you only get to choose one.",
  },
};

/** For days with nothing much on. */
export const QUIET_TIPS = [
  "Follow up on what {name} says. The second answer is usually the good one.",
  "Things in a room can say as much as people do. You can look closely at two of them each visit.",
  "A cookie or a postcard goes a long way. Friends keep your secrets.",
];

export const TIPS = {
  cold: "You’re blue! Nobody will chat until you’ve had a cocoa. The café will see to that as soon as you walk in.",
  spill: "The Spill mug is getting full. Stick to small talk for a bit, and leave the gossip to your friends.",
  arrow: "Haven’t seen {name} today? There’s a little arrow beside you. It knows the way.",
  heldBack: "{name} stopped in the middle of something. Pick it up again next time you talk.",
  ask: "Haven’t seen {name} today? Somebody in the village has. Go and ask.",
  buy: "Read your notes once more before the market. The best gifts suit more than one thing she loves.",
  wrap: "There’s paper and ribbon on the table at home. One of them will feel right.",
};

export const CAROLS = [
  "“Lanterns low and chimneys high, somebody’s sledging down the sky…”",
  "“One for the baker, and two for the snow, and three for whoever is last to go…”",
  "The high note comes round again. Everybody holds their breath. She gets there.",
];
