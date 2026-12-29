/** Cracks in the pond, the hole they lead to, and the splash. */
import { Grid } from "./grid";

/** Zigzags out from the middle. The same angles every time, so a crack never changes shape. */
function crack(w: number, h: number, arms: [angle: number, length: number][], isWide: boolean): Grid {
  const g = new Grid(w, h);
  arms.forEach(([angle, length], arm) => {
    let x = w / 2;
    let y = h / 2;
    for (let i = 0; i < length; i++) {
      const bend = angle + (Math.floor(i / 3) % 2 ? 0.55 : -0.45) * (arm % 2 ? 1 : -1);
      x += Math.cos(bend);
      y += Math.sin(bend) * 0.6;
      g.px(Math.round(x), Math.round(y) + 1, "s");
    }
    x = w / 2;
    y = h / 2;
    for (let i = 0; i < length; i++) {
      const bend = angle + (Math.floor(i / 3) % 2 ? 0.55 : -0.45) * (arm % 2 ? 1 : -1);
      x += Math.cos(bend);
      y += Math.sin(bend) * 0.6;
      g.px(Math.round(x), Math.round(y), "D");
      if (isWide && i < length / 2) g.px(Math.round(x) + 1, Math.round(y), "D");
    }
  });
  return g;
}

export const crackSmall = () => crack(24, 16, [[0.3, 9], [2.7, 8], [4.4, 5]], false);
export const crackBig = () => crack(40, 26, [[0.2, 17], [1.3, 11], [2.5, 16], [3.6, 15], [4.6, 11], [5.6, 15]], true);

/** Dark water with a broken white edge, and two pieces floating in it. */
export function iceHole(): Grid {
  const g = new Grid(28, 18);
  for (let y = 0; y < 18; y++) {
    for (let x = 0; x < 28; x++) {
      const angle = Math.atan2(y - 8.5, x - 13.5);
      const away = Math.hypot((x - 13.5) / 13, (y - 8.5) / 8) + 0.09 * Math.sin(angle * 7) + 0.05 * Math.sin(angle * 11 + 1);
      if (away < 0.78) g.px(x, y, y < 6 ? "n" : "d");
      else if (away < 0.98) g.px(x, y, "s");
    }
  }
  return g.stamp([".sss.", "sIIIs", ".www."], 7, 9).stamp(["sss.", "sIIs", ".ww."], 16, 5).stamp(["DD"], 13, 13).stamp(["DDD"], 11, 5);
}

/** Up, out, and back down. */
export const SPLASH = [
  ["............", "............", "............", "............", "............", "............", "....s..s....", "...sIssIs...", "..sIIIIIIs..", "...sIIIIs..."],
  ["............", "..s......s..", ".....ss.....", ".s..sIIs..s.", "....sIIs....", "..s.sIIs.s..", "..sssIIsss..", ".sIIsIIsIIs.", ".sIIIIIIIIs.", "..sIIIIIIs.."],
  [".s........s.", "....s..s....", "s..........s", "...s....s...", ".s........s.", "............", "s..s....s..s", "............", "..sIs..sIs..", "...ssIIss..."],
].map((rows) => Grid.from(rows));
