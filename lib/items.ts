/** Small things the player can pick up and keep in a pocket. */
import type { IconName } from "@/game/art/icons";

export const ITEMS = {
  cinnamon: { name: "A stick of cinnamon", icon: "cinnamon", taken: "Bram won’t miss one. Your pocket smells wonderful now." },
  ribbon: { name: "A spool of red ribbon", icon: "ribbon", taken: "Just enough left on it for one good bow." },
  stamp: { name: "A stray stamp", icon: "stamp", taken: "It never made it onto a letter. It can travel with you instead." },
} as const satisfies Record<string, { name: string; icon: IconName; taken: string }>;

export type ItemId = keyof typeof ITEMS;
export const ITEM_IDS = Object.keys(ITEMS) as [ItemId, ...ItemId[]];
