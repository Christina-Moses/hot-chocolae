import type { Gift, Level } from "./content/types";
import type { Profile } from "./profile";

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function pattern(gift: Gift): RegExp {
  const names = [gift.name, ...(gift.aka ?? [])].map(escape).join("|");
  return new RegExp(`\\b(${names})s?\\b`, "i");
}

/**
 * The market gifts a character must never name. A red herring is the exception:
 * "I already own a camera strap" is exactly the hint it is meant to give.
 */
function forbidden(level: Level, profile: Profile): RegExp[] {
  const herrings = profile.herrings.map((herring) => herring.id);
  return level.gifts.filter((gift) => !gift.herrings.some((id) => herrings.includes(id))).map(pattern);
}

export function namesGift(text: string, level: Level, profile: Profile): boolean {
  return forbidden(level, profile).some((name) => name.test(text));
}

/** Drops each sentence that names a gift. May leave nothing. */
export function removeGiftSentences(text: string, level: Level, profile: Profile): string {
  const names = forbidden(level, profile);
  const sentences = text.match(/[^.!?…]+(?:[.!?…]+["”’)]*|$)\s*/g) ?? [];
  return sentences.filter((sentence) => !names.some((name) => name.test(sentence))).join("").trim();
}
