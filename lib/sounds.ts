/** Small noises, made with Web Audio. Silent while muted. */
import { getAudio, hush, pluck } from "./audio";
import { useSettings } from "./settings";

function creak(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;
  const tone = ctx.createOscillator();
  const wood = ctx.createBiquadFilter();
  const envelope = ctx.createGain();
  tone.type = "sawtooth";
  // The hinge catches, slips and settles.
  tone.frequency.setValueAtTime(62, now);
  tone.frequency.linearRampToValueAtTime(96, now + 0.16);
  tone.frequency.linearRampToValueAtTime(74, now + 0.3);
  tone.frequency.linearRampToValueAtTime(118, now + 0.48);
  wood.type = "bandpass";
  wood.frequency.value = 720;
  wood.Q.value = 5;
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(0.2 * volume, now + 0.06);
  envelope.gain.linearRampToValueAtTime(0.07 * volume, now + 0.26);
  envelope.gain.linearRampToValueAtTime(0.16 * volume, now + 0.4);
  envelope.gain.linearRampToValueAtTime(0, now + 0.54);
  tone.connect(wood).connect(envelope).connect(ctx.destination);
  tone.start(now);
  tone.stop(now + 0.56);
}

function bell(ctx: AudioContext, volume: number): void {
  [[2093, 0], [2637, 0.09], [2093, 0.24]].forEach(([pitch, after]) =>
    pluck(ctx, ctx.destination, pitch, 0.09 * volume, ctx.currentTime + 0.12 + after));
}

function chime(ctx: AudioContext, volume: number): void {
  [784, 1047, 1319].forEach((pitch, i) => pluck(ctx, ctx.destination, pitch, 0.12 * volume, ctx.currentTime + i * 0.16));
}

/** The oven is ready: one bright strike, and a smaller one after it. */
function ding(ctx: AudioContext, volume: number): void {
  pluck(ctx, ctx.destination, 1760, 0.16 * volume, ctx.currentTime + 0.05);
  pluck(ctx, ctx.destination, 2217, 0.08 * volume, ctx.currentTime + 0.22);
}

/** Two pages turning. */
function rustle(ctx: AudioContext, volume: number): void {
  hush(ctx, ctx.destination, { pitch: 3600, volume: 0.1 * volume, at: ctx.currentTime, length: 0.16 });
  hush(ctx, ctx.destination, { pitch: 2600, volume: 0.13 * volume, at: ctx.currentTime + 0.19, length: 0.24 });
}

/** A rubber stamp, coming down on a wooden counter. */
function thump(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;
  const tone = ctx.createOscillator();
  const envelope = ctx.createGain();
  tone.frequency.setValueAtTime(150, now);
  tone.frequency.exponentialRampToValueAtTime(52, now + 0.12);
  envelope.gain.setValueAtTime(0.5 * volume, now);
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
  tone.connect(envelope).connect(ctx.destination);
  tone.start(now);
  tone.stop(now + 0.2);
  hush(ctx, ctx.destination, { pitch: 900, volume: 0.16 * volume, at: now, length: 0.05 });
}

/** One line of a carol, hummed from across a square. */
function carol(ctx: AudioContext, volume: number): void {
  [[523, 0], [587, 0.28], [659, 0.56], [784, 0.84], [659, 1.26], [587, 1.54], [523, 1.82]].forEach(([pitch, after]) => {
    pluck(ctx, ctx.destination, pitch, 0.08 * volume, ctx.currentTime + after);
    pluck(ctx, ctx.destination, pitch / 2, 0.05 * volume, ctx.currentTime + after);
  });
}

/** Ice, complaining: a low groan that slides upwards. */
function iceCreak(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;
  const tone = ctx.createOscillator();
  const envelope = ctx.createGain();
  tone.type = "triangle";
  tone.frequency.setValueAtTime(190, now);
  tone.frequency.exponentialRampToValueAtTime(340, now + 0.3);
  tone.frequency.exponentialRampToValueAtTime(250, now + 0.42);
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(0.14 * volume, now + 0.05);
  envelope.gain.linearRampToValueAtTime(0, now + 0.45);
  tone.connect(envelope).connect(ctx.destination);
  tone.start(now);
  tone.stop(now + 0.46);
}

/** Three sharp snaps, running away across the pond. */
function iceCrack(ctx: AudioContext, volume: number): void {
  [0, 0.07, 0.19].forEach((after, i) =>
    hush(ctx, ctx.destination, { pitch: 2400 - i * 500, volume: (0.34 - i * 0.07) * volume, at: ctx.currentTime + after, length: 0.06 }));
  iceCreak(ctx, volume);
}

function splash(ctx: AudioContext, volume: number): void {
  hush(ctx, ctx.destination, { pitch: 1900, volume: 0.36 * volume, at: ctx.currentTime, length: 0.12 });
  hush(ctx, ctx.destination, { pitch: 700, volume: 0.42 * volume, at: ctx.currentTime + 0.05, length: 0.6 });
  [620, 830, 540].forEach((pitch, i) => pluck(ctx, ctx.destination, pitch, 0.05 * volume, ctx.currentTime + 0.5 + i * 0.13));
}

/** Mittens on packed snow. */
function pat(ctx: AudioContext, volume: number): void {
  [0, 0.11].forEach((after) => hush(ctx, ctx.destination, { pitch: 1100, volume: 0.14 * volume, at: ctx.currentTime + after, length: 0.08 }));
}

/** One foot in fresh snow: a soft crunch, never quite the same twice. */
function snowStep(ctx: AudioContext, volume: number): void {
  const pitch = 1500 + Math.random() * 500;
  hush(ctx, ctx.destination, { pitch, volume: 0.075 * volume, at: ctx.currentTime, length: 0.07 });
  hush(ctx, ctx.destination, { pitch: pitch * 0.6, volume: 0.05 * volume, at: ctx.currentTime + 0.05, length: 0.07 });
}

/** Indoors, on boards or a rug. */
function softStep(ctx: AudioContext, volume: number): void {
  hush(ctx, ctx.destination, { pitch: 260 + Math.random() * 60, volume: 0.1 * volume, at: ctx.currentTime, length: 0.06 });
}

/** Something worth remembering, written down or pinned. */
function noted(ctx: AudioContext, volume: number): void {
  [1175, 1568].forEach((pitch, i) => pluck(ctx, ctx.destination, pitch, 0.06 * volume, ctx.currentTime + i * 0.1));
}

/** A kettle coming to the boil, and thinking better of it. */
function kettle(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(0.045 * volume, now + 0.3);
  envelope.gain.linearRampToValueAtTime(0.055 * volume, now + 0.6);
  envelope.gain.linearRampToValueAtTime(0, now + 0.95);
  envelope.connect(ctx.destination);
  for (const ratio of [1, 1.26]) {
    const tone = ctx.createOscillator();
    tone.frequency.setValueAtTime(900 * ratio, now);
    tone.frequency.exponentialRampToValueAtTime(1650 * ratio, now + 0.45);
    tone.frequency.setValueAtTime(1650 * ratio, now + 0.6);
    tone.frequency.exponentialRampToValueAtTime(1050 * ratio, now + 0.95);
    tone.connect(envelope);
    tone.start(now);
    tone.stop(now + 0.96);
  }
  hush(ctx, ctx.destination, { pitch: 5200, volume: 0.05 * volume, at: now, length: 0.9 });
}

/** The marshmallow catches it. */
function plop(ctx: AudioContext, volume: number): void {
  pluck(ctx, ctx.destination, 294, 0.16 * volume, ctx.currentTime);
  pluck(ctx, ctx.destination, 440, 0.08 * volume, ctx.currentTime + 0.07);
}

/** A fire taking hold. */
function crackle(ctx: AudioContext, volume: number): void {
  hush(ctx, ctx.destination, { pitch: 480, volume: 0.16 * volume, at: ctx.currentTime, length: 0.8 });
  [0.1, 0.22, 0.27, 0.46, 0.61, 0.8].forEach((after, i) =>
    hush(ctx, ctx.destination, { pitch: 2200 + ((i * 700) % 1900), volume: 0.12 * volume, at: ctx.currentTime + after, length: 0.025 }));
}

/** A lamp switch. */
function click(ctx: AudioContext, volume: number): void {
  hush(ctx, ctx.destination, { pitch: 3200, volume: 0.16 * volume, at: ctx.currentTime, length: 0.018 });
  hush(ctx, ctx.destination, { pitch: 1500, volume: 0.12 * volume, at: ctx.currentTime + 0.035, length: 0.02 });
}

/** Gold on a wooden stall. */
function coins(ctx: AudioContext, volume: number): void {
  [2349, 2794, 2489].forEach((pitch, i) => pluck(ctx, ctx.destination, pitch, 0.05 * volume, ctx.currentTime + i * 0.075));
}

const SOUNDS = { snowStep, softStep, noted, kettle, plop, crackle, click, coins, pat, iceCreak, iceCrack, splash, creak, bell, carol, chime, ding, rustle, thump };
export type SoundName = keyof typeof SOUNDS;

export function playSound(...names: SoundName[]): void {
  const { muted, effects } = useSettings.getState();
  if (muted || effects === 0) return;
  const ctx = getAudio();
  if (ctx) names.forEach((name) => SOUNDS[name](ctx, effects));
}
