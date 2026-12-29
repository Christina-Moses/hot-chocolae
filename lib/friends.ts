/** Winning the villagers over, with a cookie or a postcard. */
import type { Run } from "./run";

export const COOKIES_PER_BATCH = 3;

/** A postcard that has reached this villager. Post goes out overnight. */
export const postcardArrived = (run: Run, villagerId: string): boolean =>
  run.postcards.some(({ to, day }) => to === villagerId && day < run.day);

export const isFriend = (run: Run, villagerId: string): boolean =>
  run.friends.includes(villagerId) || postcardArrived(run, villagerId);

export const befriend = (run: Run, villagerId: string): Run =>
  run.friends.includes(villagerId) ? run : { ...run, friends: [...run.friends, villagerId] };
