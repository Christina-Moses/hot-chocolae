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

const SOUNDS = { creak, bell, carol, chime, ding, rustle, thump };
export type SoundName = keyof typeof SOUNDS;

export function playSound(...names: SoundName[]): void {
  const { muted, effects } = useSettings.getState();
  if (muted || effects === 0) return;
  const ctx = getAudio();
  if (ctx) names.forEach((name) => SOUNDS[name](ctx, effects));
}
