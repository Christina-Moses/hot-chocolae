/** Winning the villagers over: a cookie, a postcard, or simply turning up. */
import type { Run } from "./run";

export const COOKIES_PER_BATCH = 3;
/** Days of stopping to talk that make a friend by themselves. */
const DAYS_TO_FRIENDSHIP = 3;

/** A postcard that has reached this villager. Post goes out overnight. */
export const postcardArrived = (run: Run, villagerId: string): boolean =>
  run.postcards.some(({ to, day }) => to === villagerId && day < run.day);

export const isFriend = (run: Run, villagerId: string): boolean =>
  run.friends.includes(villagerId) || postcardArrived(run, villagerId) || (run.talks[villagerId]?.days ?? 0) >= DAYS_TO_FRIENDSHIP;

export function withTalk(run: Run, villagerId: string): Run {
  const { days, last, times } = run.talks[villagerId] ?? { days: 0, last: 0, times: 0 };
  return { ...run, talks: { ...run.talks, [villagerId]: { days: days + Number(last !== run.day), last: run.day, times: times + 1 } } };
}

export const befriend = (run: Run, villagerId: string): Run =>
  run.friends.includes(villagerId) ? run : { ...run, friends: [...run.friends, villagerId] };
