/** Wrapping the gift on Christmas morning. The right paper or ribbon is worth a heart of its own. */
import { POCKET_RIBBON, WRAPPINGS, type Wrapping } from "./content/wrapping";
import type { Interest } from "./content/types";
import type { Judgement } from "./offline";
import type { Profile } from "./profile";
import type { Run } from "./run";

export interface Wrap {
  paper: string;
  ribbon: string;
}

export function onTheTable({ levelId, items }: Pick<Run, "levelId" | "items">): { papers: Wrapping[]; ribbons: Wrapping[] } {
  const { papers, ribbons } = WRAPPINGS[levelId];
  return { papers, ribbons: items.includes("ribbon") ? [...ribbons, POCKET_RIBBON] : ribbons };
}

/** Something they really love that the wrapping suits, if any. */
export function wrappingSuits(wrap: Wrap, levelId: string, profile: Profile): Interest | null {
  const { papers, ribbons } = WRAPPINGS[levelId];
  const suits = [papers.find(({ id }) => id === wrap.paper)?.suits, ribbons.find(({ id }) => id === wrap.ribbon)?.suits];
  return profile.interests.find(({ id }) => suits.includes(id)) ?? null;
}

const MOST_HEARTS = 5;

export function withWrapping<T extends Judgement>(judgement: T, wrap: Wrap | null, levelId: string, profile: Profile): T {
  const loved = wrap && wrappingSuits(wrap, levelId, profile);
  if (!loved) return judgement;
  return { ...judgement, hearts: Math.min(MOST_HEARTS, judgement.hearts + 1), reason: `${judgement.reason} Even the wrapping was right: ${loved.label}.` };
}
