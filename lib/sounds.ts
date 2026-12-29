/** Small noises, made with Web Audio. Silent while muted. */
import { getAudio, pluck } from "./audio";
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

const SOUNDS = { creak, bell, chime };
export type SoundName = keyof typeof SOUNDS;

export function playSound(...names: SoundName[]): void {
  const { muted, effects } = useSettings.getState();
  if (muted || effects === 0) return;
  const ctx = getAudio();
  if (ctx) names.forEach((name) => SOUNDS[name](ctx, effects));
}
