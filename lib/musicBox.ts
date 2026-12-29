/** A music box playing "Silent Night" (Franz Gruber, 1818), made with Web Audio. */

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const frequency = (note: string) =>
  440 * 2 ** ((SEMITONES[note[0]] + 12 * (Number(note[1]) + 1) - 69) / 12);

/** Note and length in beats, three beats to a bar. */
const MELODY = `
  G5:1.5 A5:.5 G5:1  E5:3  G5:1.5 A5:.5 G5:1  E5:3
  D6:2 D6:1  B5:3  C6:2 C6:1  G5:3
  A5:2 A5:1  C6:1.5 B5:.5 A5:1  G5:1.5 A5:.5 G5:1  E5:3
  A5:2 A5:1  C6:1.5 B5:.5 A5:1  G5:1.5 A5:.5 G5:1  E5:3
  D6:2 D6:1  F6:1.5 D6:.5 B5:1  C6:3  E6:3
  C6:1 G5:1 E5:1  G5:1.5 F5:.5 D5:1  C5:6
`.trim().split(/\s+/).map((entry) => {
  const [note, beats] = entry.split(":");
  return { pitch: frequency(note), beats: Number(beats) };
});

/** One soft low note at the start of each bar. */
const BASS = "C4 C4 C4 C4 G4 G4 C4 C4 F4 F4 C4 C4 F4 F4 C4 C4 G4 G4 C4 C4 C4 G4 C4 C4"
  .split(" ").map(frequency);

const BEAT = 0.62;
const BEATS_PER_BAR = 3;
const LOOP = BASS.length * BEATS_PER_BAR * BEAT;
/** Long enough to survive a background tab, where timers only fire once a second. */
const LOOKAHEAD = 1.6;

const NOTES = (() => {
  let beat = 0;
  const melody = MELODY.map(({ pitch, beats }) => {
    const note = { at: beat * BEAT, pitch, volume: 0.16 };
    beat += beats;
    return note;
  });
  const bass = BASS.map((pitch, bar) => ({ at: bar * BEATS_PER_BAR * BEAT, pitch, volume: 0.07 }));
  return [...melody, ...bass].sort((a, b) => a.at - b.at);
})();

let context: AudioContext | null = null;

function pluck(ctx: AudioContext, out: AudioNode, pitch: number, volume: number, at: number): void {
  // A struck metal tooth: a clear tone with faint, quickly fading overtones.
  for (const [ratio, level, ring] of [[1, 1, 1.8], [2, 0.25, 0.9], [5.4, 0.08, 0.25]]) {
    const tone = ctx.createOscillator();
    const envelope = ctx.createGain();
    tone.frequency.value = pitch * ratio;
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume * level, at + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + ring);
    tone.connect(envelope).connect(out);
    tone.start(at);
    tone.stop(at + ring);
  }
}

/** The first few notes, to judge the volume by. */
export function previewMusicBox(volume: number): void {
  if (typeof AudioContext === "undefined") return;
  const ctx = (context ??= new AudioContext());
  void ctx.resume();
  MELODY.slice(0, 4).forEach(({ pitch }, i) => pluck(ctx, ctx.destination, pitch, 0.16 * volume, ctx.currentTime + 0.05 + i * 0.22));
}

/** Starts playing, on a loop. Returns a function that fades it out. */
export function playMusicBox(volume: number): () => void {
  if (typeof AudioContext === "undefined") return () => {};
  const ctx = (context ??= new AudioContext());
  void ctx.resume();
  const out = ctx.createGain();
  out.gain.value = volume;
  out.connect(ctx.destination);

  const start = ctx.currentTime + 0.3;
  let next = 0;
  const schedule = () => {
    for (;;) {
      const note = NOTES[next % NOTES.length];
      const at = start + Math.floor(next / NOTES.length) * LOOP + note.at;
      if (at > ctx.currentTime + LOOKAHEAD) return;
      if (at >= ctx.currentTime) pluck(ctx, out, note.pitch, note.volume, at);
      next++;
    }
  };
  schedule();
  const timer = setInterval(schedule, 250);

  return () => {
    clearInterval(timer);
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    setTimeout(() => out.disconnect(), 1500);
  };
}
