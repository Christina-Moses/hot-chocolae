/** What the player can say. Each topic's own questions are written beside it, in the level files. */
import type { PlaceId } from "@/game/map";

interface PlaceTalk {
  /** Eases into a natural question, said on arriving. */
  leads: string[];
  /** Far too direct. */
  direct: string[];
}

export const PLACE_TALK: Record<PlaceId, PlaceTalk> = {
  square: {
    leads: ["The tree gets taller every night, I’m sure of it.", "I could stand under these lights for hours."],
    direct: ["So what do you want to find under that tree?", "Have you got a Christmas wish list?"],
  },
  cafe: {
    leads: ["You can smell the cinnamon from the bridge.", "It’s so warm by this window."],
    direct: ["Quick, before our order comes: what do you want for Christmas?", "What’s the best present I could get you?"],
  },
  cottage: {
    leads: ["Thanks for having me in. It’s so warm in here.", "It’s so peaceful up this end."],
    direct: ["If I left a present on your step, what should be in it?", "What’s at the top of your wish list?"],
  },
  bookshop: {
    leads: ["They’ve changed the window display again.", "I always lose an hour here."],
    direct: ["Is there anything in this window you want for Christmas?", "What kind of present would you like best?"],
  },
  pond: {
    leads: ["Listen, the ice is creaking.", "It’s so quiet down here."],
    direct: ["While nobody’s listening: what do you want for Christmas?", "Give me one gift idea. Just one."],
  },
  post: {
    leads: ["Look at all those parcels.", "Wren’s been rushed off her feet."],
    direct: ["If one of those parcels was your present, what would be in it?", "What do you want me to send you for Christmas?"],
  },
  market: {
    leads: ["I only came for the oranges.", "It’s hard to walk past these stalls."],
    direct: ["See anything here you’d want as a present?", "Point at the gift you want. I’ll look away."],
  },
  library: {
    leads: ["I didn’t know anyone else came here.", "It’s so quiet, I can hear the lamps."],
    direct: ["Hypothetically, what would you want for Christmas?", "I need to buy you a present. Any ideas?"],
  },
};

/** Picks up a topic they opened in an earlier conversation. */
export const PICK_UP = ["I’ve been thinking about what you said.", "You never finished telling me something."];

/** Stays with someone who holds back at first. */
export const PATIENT = ["I’m in no hurry. Go on.", "It’s interesting to me. Really.", "I’ve got time. Tell me properly."];

/** Lets them keep it for another day. */
export const NO_RUSH = ["That’s all right. How’s your day been, otherwise?", "Keep it for later, then. Tell me something good.", "No hurry at all. What’s made you laugh today?"];

/** Lingers on something they have just told you. */
export const LINGER = ["Go on, I’m listening.", "I had no idea. Tell me more.", "That’s made my day. What else?"];

/** When there is nothing left to find out. */
export const CATCH_UP = ["Anything new since we last talked?", "How’s your day going, really?", "Tell me something good."];

/** Steers away from what they were saying. */
export const SWERVE = ["Oh, by the way.", "That reminds me.", "Sorry, I got distracted."];
