/** The record in the bookshop: a short, slow waltz written for this game, played once through. */
import { getAudio, hush } from "./audio";

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const frequency = (note: string) => 440 * 2 ** ((SEMITONES[note[0]] + 12 * (Number(note[1]) + 1) - 69) / 12);

const BEAT = 0.5;
/** Notes and lengths in beats, three beats to a bar. */
const MELODY = "E4:2 G4:1 A4:2 G4:1 E4:1 D4:1 C4:1 D4:3 F4:2 A4:1 C5:2 A4:1 G4:1 F4:1 E4:1 G4:3 C5:2 B4:1 A4:2 E4:1 F4:1 G4:1 A4:1 D4:3 E4:1 G4:1 B4:1 A4:1 F4:1 D4:1 C4:6";
const BASS = "C3 A2 F2 G2 F2 D3 G2 C3 A2 F2 D3 G2 C3 G2 C3 C3";

/** A soft reed: round, a little breathy, with a slow swell. */
function reed(ctx: AudioContext, out: AudioNode, pitch: number, volume: number, at: number, length: number): void {
  for (const [ratio, level] of [[1, 1], [3, 0.16]]) {
    const tone = ctx.createOscillator();
    const envelope = ctx.createGain();
    tone.type = "triangle";
    tone.frequency.value = pitch * ratio;
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume * level, at + 0.07);
    envelope.gain.setValueAtTime(volume * level, at + length * 0.7);
    envelope.gain.linearRampToValueAtTime(0, at + length);
    tone.connect(envelope).connect(out);
    tone.start(at);
    tone.stop(at + length);
  }
}

/** Drops the needle. Returns a function that lifts it again. */
export function playRecord(volume: number): () => void {
  const ctx = getAudio();
  if (!ctx) return () => {};
  const out = ctx.createGain();
  out.gain.value = volume;
  out.connect(ctx.destination);
  let at = ctx.currentTime + 0.9;
  const start = at;
  for (const entry of MELODY.split(" ")) {
    const [note, beats] = entry.split(":");
    const length = Number(beats) * BEAT;
    reed(ctx, out, frequency(note), 0.12, at, length * 0.96);
    at += length;
  }
  BASS.split(" ").forEach((note, bar) => reed(ctx, out, frequency(note), 0.07, start + bar * 3 * BEAT, 2.4 * BEAT));
  // Dust in the groove, from the first turn to the last.
  for (let crackle = ctx.currentTime; crackle < at + 1; crackle += 0.09 + Math.random() * 0.4) {
    hush(ctx, out, { pitch: 3000 + Math.random() * 3000, volume: 0.05, at: crackle, length: 0.02 });
  }
  return () => {
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    setTimeout(() => out.disconnect(), 600);
  };
}
