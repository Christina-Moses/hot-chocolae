/** Grandma's cocoa. Nobody ever calls it a quest: it is only some torn paper, and a pan. */
import type { IconName } from "@/game/art/icons";
import type { Run } from "./run";
import type { Save } from "./storage";

export const STEPS = {
  up: { icon: "arrowUp", key: "arrowup", label: "Stir up" },
  down: { icon: "arrowDown", key: "arrowdown", label: "Stir down" },
  left: { icon: "arrowLeft", key: "arrowleft", label: "Stir left" },
  right: { icon: "arrowRight", key: "arrowright", label: "Stir right" },
  butter: { icon: "butter", key: "b", label: "Butter" },
  almonds: { icon: "almonds", key: "a", label: "Almonds" },
} as const satisfies Record<string, { icon: IconName; key: string; label: string }>;
export type Step = keyof typeof STEPS;

interface Scrap {
  id: string;
  steps: Step[];
  /** Where it is, how many looks it takes, and what gives it away until then. */
  spot: string;
  looks: number;
  hint: string;
  /** What the player sees on it. */
  found: string;
}

/** In the order they fit together. */
export const SCRAPS: Scrap[] = [
  { id: "up", steps: ["up", "up"], spot: "urn", looks: 2, hint: "There’s a corner of paper stuck behind it.", found: "Two arrows in brown ink, both pointing up. It smells of cocoa. You keep it in your journal." },
  { id: "down", steps: ["down", "down"], spot: "bakery-churn", looks: 2, hint: "Something papery is caught under the lid.", found: "Two arrows, both pointing down, and a buttery thumbprint. You keep it in your journal." },
  { id: "sway", steps: ["left", "right"], spot: "under-tree", looks: 1, hint: "", found: "One arrow left, one arrow right. Somebody has drawn a tiny pair of feet beside them. You keep it in your journal." },
  { id: "again", steps: ["left", "right"], spot: "library-atlas", looks: 2, hint: "One of the books won’t quite lie flat.", found: "It was marking a page about whisks. One arrow left, one arrow right, and the word “again”. You keep it in your journal." },
  { id: "last", steps: ["butter", "almonds"], spot: "behind-snowman", looks: 1, hint: "", found: "“B, A”, it says. And under that, very small: “Butter, then Almonds”. You keep it in your journal." },
];
export const DANCE: Step[] = SCRAPS.flatMap(({ steps }) => steps);

export const hasScrap = (save: Save, id: string): boolean => save.scraps.includes(id);
export const recipeIsWhole = (save: Save): boolean => SCRAPS.every(({ id }) => hasScrap(save, id));

/** The scrap still waiting at this spot. Once found, it is kept for good. */
export function scrapAt(spotId: string, run: Run, save: Save): Scrap | null {
  if (run.christmas) return null;
  return SCRAPS.find(({ id, spot }) => spot === spotId && !hasScrap(save, id)) ?? null;
}

/** The mug overflows here. */
export const SPILL_MAX = 100;
/** Smaller slips than this go straight past the marshmallow. */
const MISTAKE = 10;

/** In Cocoa mode a marshmallow sits on the Spill mug, until it has caught one mistake. */
export const hasLid = (run: Run, save: Save): boolean => save.marshmallow && !run.lidSpent;

export function withSpill(run: Run, amount: number, save: Save): Run {
  if (amount >= MISTAKE && hasLid(run, save)) return { ...run, lidSpent: true };
  return { ...run, spill: Math.min(SPILL_MAX, run.spill + amount) };
}

export const MIDNIGHT_HEARTS = 5;
/** The last scene of all, for a perfect Christmas with the pan still warm. */
export const earnsMidnight = (save: Save, levelId: string, hearts: number): boolean =>
  save.marshmallow && levelId === "mistelle" && hearts >= MIDNIGHT_HEARTS;

export const MIDNIGHT = {
  title: "Midnight Cocoa",
  lines: [
    "Christmas night. The lamps are low, and the whole Hollow has gone quiet.",
    "There’s a knock. It’s Mistelle, with two mugs and one mitten. “I couldn’t sleep,” she says. “Everything smells of cocoa.”",
    "So you sit out on the step together while it snows marshmallows. She catches one in her cup, and is extremely proud of it.",
    "“How did you know?” she says, after a while. “About the present.”",
    "“You told me,” you say. “All week.”",
    "She thinks about that until her mug is empty. Then she leans her head on your shoulder, and holds it out for more.",
  ],
};

/** Listed beside the easter eggs, but not counted with them. */
export const SECRETS: { id: string; name: string; effect: string; icon: IconName; found: (save: Save) => boolean }[] = [
  {
    id: "recipe", name: "Grandma’s lost recipe", icon: "scrap", found: (save) => save.recipe,
    effect: "It snows marshmallows. One sits on the Spill mug and catches your first mistake each run, and the villagers tell you more.",
  },
  { id: "midnight", name: MIDNIGHT.title, icon: "mug", found: (save) => save.midnight, effect: "Five hearts with Mistelle, and the pan still warm." },
];
