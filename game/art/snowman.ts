/** The snowman, in anything he owns. */
import type { Outfit } from "@/lib/snowman";
import { Grid } from "./grid";

export const SNOWMAN_W = 38;
export const SNOWMAN_H = 37;
const MID = SNOWMAN_W / 2;
const GROUND = SNOWMAN_H - 1;

/** Snowballs from the ground up, as [half width, half height]. The last is his head. */
const BALLS: Record<string, [number, number][]> = {
  small: [[6, 5], [4, 3.5]],
  medium: [[7, 6], [4.5, 4]],
  large: [[9, 7.5], [5, 4.5]],
  tall: [[7, 5.5], [5.5, 4.5], [4, 3.5]],
};

const HATS: Record<string, string[]> = {
  top: ["..nnnnnn..", "..nddddn..", "..nddddn..", "..nrrrrn..", "nnnnnnnnnn"],
  beanie: ["....ee....", "..nnnnnn..", ".nppppppn.", ".npGppGpn.", "neeeeeeeen"],
  pot: ["..nnnnnn..", "..nllOln..", "..nlllln..", ".nllllOln.", "nOOOOOOOOn"],
  marshmallow: ["..nnnnnn..", ".nsssssEn.", ".nsssssEn.", ".nssssEEn.", "nnnnnnnnnn"],
  crown: [".n..nn..n.", "nyn.yy.nyn", "nyynyynyyn", "nyryyyyryn", "nOOOOOOOOn"],
};

const EXTRAS: Record<string, string[]> = {
  mug: ["..w...", ".w.w..", "nnnnn.", "nccc.n", "nrrrrn", "nrrrn.", ".nnn.."],
  lantern: ["..nn..", ".n..n.", "nnnnnn", "nyeeyn", "nyeeyn", "nOyyOn", "nnnnnn"],
  star: ["...n...", "..nyn..", "nnnynnn", "nyyeyyn", ".nyyyn.", ".nynyn.", ".nn.nn."],
  teapot: ["...n....", ".nnnnn..", "nrrerrnn", "nrerrrrn", "nrrrrrn.", ".nnnnn.."],
  skates: ["nnn....", "neen...", "neennn.", "neeeen.", "nnnnnn.", "wwwwwww"],
  moon: [".nnnn..", "nyeen..", "nyen...", "nyyn...", "nyyyn.n", ".nyyyyn", "..nnnn."],
};

function snowball(g: Grid, cy: number, rx: number, ry: number): void {
  for (let y = 0; y < SNOWMAN_H; y++) {
    for (let x = 0; x < SNOWMAN_W; x++) {
      const dx = (x + 0.5 - MID) / rx;
      const dy = (y + 0.5 - cy) / ry;
      const away = Math.hypot(dx, dy);
      if (away > 1.02) continue;
      const isShaded = dx * 0.6 + dy * 0.5 > 0.45;
      g.px(x, y, isShaded ? "w" : "s");
    }
  }
}

export function drawSnowman({ size, hat, scarf, nose, eyes, arms, extra }: Outfit): Grid {
  const g = new Grid(SNOWMAN_W, SNOWMAN_H);
  const balls = BALLS[size];
  let top = GROUND;
  const centres = balls.map(([, ry]) => {
    const cy = top - ry;
    top = Math.round(cy - ry + 1.5);
    return cy;
  });
  balls.forEach(([rx, ry], i) => snowball(g, centres[i], rx, ry));
  g.outline();

  const [headW, headH] = balls[balls.length - 1];
  const headY = centres[centres.length - 1];
  const crown = Math.round(headY - headH);
  const neck = Math.round(headY + headH) - 1;
  const chest = balls.length - 2;
  const chestY = Math.round(centres[chest]);
  const side = Math.ceil(balls[chest][0]);

  // Buttons down his front.
  for (let y = neck + 3; y < GROUND - 2; y += 3) g.px(MID, y, "n");

  // Arms, and where the right hand ends up.
  const lift = arms === "waving" ? -1 : arms === "hips" ? 0 : -0.35;
  let hand = { x: MID + side + 4, y: chestY - 2 };
  for (const way of [-1, 1]) {
    const from = way < 0 ? MID - side : MID + side - 1;
    if (arms === "hips") {
      [[1, -1], [2, -1], [3, 0], [3, 1], [2, 2], [1, 3], [0, 3]].forEach(([x, y]) => g.px(from + way * x, chestY + y, "c"));
      if (way > 0) hand = { x: from + 5, y: chestY + 2 };
      continue;
    }
    for (let i = 0; i <= 4; i++) g.px(from + way * i, Math.round(chestY - 1 + i * lift), "c");
    const end = { x: from + way * 4, y: Math.round(chestY - 1 + 4 * lift) };
    if (arms === "mittened") g.rect(end.x - (way < 0 ? 1 : 0), end.y - 2, 2, 3, "r").px(end.x - way, end.y - 1, "R");
    else g.px(end.x, end.y - 2, "c").px(end.x + way, end.y - 1, "c");
    if (way > 0) hand = { x: end.x + 1, y: end.y };
  }

  const w = Math.round(headW * 2) - 1;
  const left = MID - Math.floor(w / 2) - (w % 2 ? 0 : 0);
  const band = (inks: string) => {
    for (let x = 0; x < w; x++) g.px(left + x, neck, inks[Math.floor(x / 2) % inks.length]).px(left + x, neck + 1, inks[Math.floor(x / 2 + 1) % inks.length]);
    for (let y = 2; y < 6; y++) g.px(left + 1, neck + y, inks[y % inks.length]).px(left + 2, neck + y, inks[y % inks.length]);
  };
  if (scarf === "red") band("rR");
  if (scarf === "green") band("pG");
  if (scarf === "stripes") band("aD");
  if (scarf === "bow") g.stamp(["rr...rr", "rRr.rRr", "rr.R.rr"], MID - 3, neck).px(MID, neck + 1, "r");
  if (scarf === "mittens") {
    for (let x = 0; x < w; x++) g.px(left + x, neck, "y");
    for (const [x, ink] of [[left, "r"], [left + w - 2, "p"]] as const) g.px(x, neck + 1, "y").px(x, neck + 2, "y").rect(x - 1, neck + 3, 3, 3, ink).px(x + (ink === "r" ? 2 : -2), neck + 4, ink);
  }

  const eyeY = Math.round(headY) - 1;
  const eye = (x: number, isOpen: boolean) => {
    if (!isOpen) g.px(x - 1, eyeY, "n").px(x, eyeY, "n");
    else if (eyes === "wide") g.px(x, eyeY - 1, "n").px(x, eyeY, "n");
    else g.px(x, eyeY, "n");
  };
  eye(MID - 2, eyes !== "sleepy");
  eye(MID + (eyes === "sleepy" || eyes === "wink" ? 3 : 2), eyes !== "sleepy" && eyes !== "wink");
  if (nose === "carrot") g.stamp(["OOOO", "lO.."], MID, eyeY + 1);
  if (nose === "button") g.rect(MID - 1, eyeY + 1, 2, 2, "r").px(MID, eyeY + 2, "R");
  if (nose === "pinecone") g.stamp(["lcl", "clc", ".c."], MID - 1, eyeY + 1);

  if (hat === "muffs") {
    for (let x = -4; x <= 3; x++) g.px(MID + x, crown - 1, "D");
    for (const x of [MID - Math.round(headW) - 2, MID + Math.round(headW) - 1]) g.rect(x, eyeY - 1, 3, 4, "r").px(x + 1, eyeY, "R");
    g.px(MID - 5, crown, "D").px(MID + 4, crown, "D");
  } else if (HATS[hat]) g.stamp(HATS[hat], MID - 5, crown - 4);

  if (EXTRAS[extra]) g.stamp(EXTRAS[extra], Math.min(hand.x - 1, SNOWMAN_W - EXTRAS[extra][0].length), hand.y - 2);
  return g;
}
