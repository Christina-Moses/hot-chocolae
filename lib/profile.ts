import type { Gift, Interest, Level, Topic } from "./content/types";
import { sample, seededRandom } from "./random";

export interface Profile {
  interests: Interest[];
  herrings: Topic[];
}

const REAL_INTERESTS = 4;
const RED_HERRINGS = 2;

export interface GiftFit {
  matches: Interest[];
  trap: Topic | null;
}

export function giftFit(profile: Profile, gift: Gift): GiftFit {
  return {
    matches: profile.interests.filter((interest) => gift.interests.includes(interest.id)),
    trap: profile.herrings.find((herring) => gift.herrings.includes(herring.id)) ?? null,
  };
}

/** The affordable gift that suits them best, or null when nothing matches two interests. */
function findBestGift(profile: Profile, level: Level): Gift | null {
  let best: Gift | null = null;
  let most = 1;
  for (const gift of level.gifts) {
    const { matches, trap } = giftFit(profile, gift);
    if (trap || gift.price > level.budget || matches.length <= most) continue;
    best = gift;
    most = matches.length;
  }
  return best;
}

/** The same seed and level always give the same person. */
export function makeProfile(seed: number, level: Level): Profile {
  const random = seededRandom(seed);
  // Some mixes have no gift worth finding. Draw again until one exists.
  for (;;) {
    const profile = {
      interests: sample(level.interests, REAL_INTERESTS, random),
      herrings: sample(level.herrings, RED_HERRINGS, random),
    };
    if (findBestGift(profile, level)) return profile;
  }
}

export function bestGift(profile: Profile, level: Level): Gift {
  const gift = findBestGift(profile, level);
  if (!gift) throw new Error("Profiles always have a best gift");
  return gift;
}

/** Several gifts can tie for best. Any of them is a right answer. */
export function isPerfectGift(profile: Profile, level: Level, gift: Gift): boolean {
  const { matches, trap } = giftFit(profile, gift);
  return (
    !trap &&
    gift.price <= level.budget &&
    matches.length === giftFit(profile, bestGift(profile, level)).matches.length
  );
}

/** A fresh seed whose answer differs from the previous run's. */
export function newSeed(level: Level, previousSeed: number | null): number {
  const answer = (seed: number) => bestGift(makeProfile(seed, level), level).id;
  const previous = previousSeed === null ? null : answer(previousSeed);
  for (;;) {
    const seed = Math.floor(Math.random() * 2 ** 32);
    if (answer(seed) !== previous) return seed;
  }
}
