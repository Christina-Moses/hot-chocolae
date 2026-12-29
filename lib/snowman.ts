/** Everything a snowman can wear, what unlocks the rarer pieces, and which one is standing by the pond. */
import { z } from "zod";
import { MEMORIES } from "./content/memories";
import type { Run } from "./run";

/** The parts of a save that unlock things. Spelled out here, because the save itself holds snowmen. */
interface Save {
  best: Record<string, number>;
  eggs: string[];
  memories: string[];
  marshmallow: boolean;
  recipe: boolean;
  midnight: boolean;
}

interface Piece {
  id: string;
  name: string;
  /** Kept out of sight until this is so. */
  unlocked?: (save: Save) => boolean;
}

const piece = <T extends string>(id: T, name: string, unlocked?: Piece["unlocked"]) => ({ id, name, unlocked });

export const WARDROBE = {
  size: [piece("small", "Pocket-sized"), piece("medium", "Just right"), piece("large", "Well fed"), piece("tall", "Three snowballs")],
  hat: [
    piece("top", "Top hat"), piece("beanie", "Bobble hat"), piece("pot", "Flowerpot"), piece("muffs", "Earmuffs"), piece("none", "No hat"),
    piece("marshmallow", "Marshmallow hat", (save) => save.recipe || save.marshmallow),
    piece("crown", "Paper crown", (save) => Object.values(save.best).some((hearts) => hearts === 5)),
  ],
  scarf: [
    piece("red", "Red scarf"), piece("green", "Green scarf"), piece("stripes", "Stripy scarf"), piece("bow", "Bow tie"), piece("none", "No scarf"),
    piece("mittens", "Mittens on a string", (save) => Object.keys(MEMORIES).every((id) => save.memories.includes(id))),
  ],
  nose: [piece("carrot", "Carrot"), piece("button", "Button"), piece("pinecone", "Pinecone")],
  eyes: [piece("coal", "Coal"), piece("wide", "Wide awake"), piece("sleepy", "Half asleep"), piece("wink", "Winking")],
  arms: [piece("twigs", "Twigs"), piece("waving", "Waving"), piece("mittened", "Twigs with mittens"), piece("hips", "Hands on hips")],
  extra: [
    piece("none", "Nothing"), piece("mug", "Mug of cocoa"), piece("lantern", "Lantern"), piece("star", "Tiny star"),
    piece("teapot", "The teapot", (save) => save.eggs.includes("tea")),
    piece("skates", "Skates", (save) => save.eggs.includes("skate")),
    piece("moon", "A bit of the moon", (save) => save.midnight),
  ],
} as const satisfies Record<string, readonly Piece[]>;

export type Part = keyof typeof WARDROBE;
export const PARTS = Object.keys(WARDROBE) as Part[];
export const PART_NAMES: Record<Part, string> = { size: "Body", hat: "Hat", scarf: "Scarf", nose: "Nose", eyes: "Eyes", arms: "Arms", extra: "Holding" };

export type Outfit = Record<Part, string>;

const wears = (part: Part) => z.string().refine((id) => WARDROBE[part].some((option) => option.id === id));
export const outfitSchema = z.object({
  size: wears("size"), hat: wears("hat"), scarf: wears("scarf"), nose: wears("nose"), eyes: wears("eyes"), arms: wears("arms"), extra: wears("extra"),
});

export const PLAIN_SNOWMAN: Outfit = { size: "medium", hat: "top", scarf: "red", nose: "carrot", eyes: "coal", arms: "twigs", extra: "none" };

/** The same for two snowmen who are dressed the same. */
export const outfitKey = (outfit: Outfit): string => PARTS.map((part) => outfit[part]).join("-");

/** What there is to choose from: whatever has been unlocked, and whatever he already has on. */
export const choicesFor = (part: Part, save: Save, wearing: Outfit): readonly Piece[] =>
  (WARDROBE[part] as readonly Piece[]).filter(({ id, unlocked }) => !unlocked || unlocked(save) || id === wearing[part]);

export const isRare = (part: Part, id: string): boolean => (WARDROBE[part] as readonly Piece[]).some((option) => option.id === id && option.unlocked !== undefined);

export const hasEverything = (save: Save): boolean => PARTS.every((part) => (WARDROBE[part] as readonly Piece[]).every(({ unlocked }) => !unlocked || unlocked(save)));

export function randomOutfit(save: Save, now: Outfit): Outfit {
  const next = { ...now };
  for (const part of PARTS) {
    const options = choicesFor(part, save, now);
    next[part] = options[Math.floor(Math.random() * options.length)].id;
  }
  return next;
}

/** How many the shelf holds. Codes from another device may bring a few more. */
export const CATALOG_MAX = 12;
export const CATALOG_LIMIT = 36;

export const isInCatalog = (catalog: Outfit[], outfit: Outfit): boolean => catalog.some((saved) => outfitKey(saved) === outfitKey(outfit));

/** Whoever is standing by the pond. Unless he is being kept, each morning finds him as he was. */
export const snowmanNow = (run: Run | null, keeps: boolean): Outfit =>
  run?.snowman && (keeps || run.snowman.day === run.day) ? run.snowman.outfit : PLAIN_SNOWMAN;
