/** One audio context for the whole game, and the sound of something small being struck. */
let context: AudioContext | null = null;

/** Null where the browser has no Web Audio. */
export function getAudio(): AudioContext | null {
  if (typeof AudioContext === "undefined") return null;
  context ??= new AudioContext();
  void context.resume();
  return context;
}

/** A struck metal tooth: a clear tone with faint, quickly fading overtones. */
export function pluck(ctx: AudioContext, out: AudioNode, pitch: number, volume: number, at: number): void {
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

/** A breath of soft noise around one pitch, for paper and crackle. */
export function hush(ctx: AudioContext, out: AudioNode, { pitch, volume, at, length }: { pitch: number; volume: number; at: number; length: number }): void {
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  const band = ctx.createBiquadFilter();
  const envelope = ctx.createGain();
  source.buffer = noise;
  band.type = "bandpass";
  band.frequency.value = pitch;
  band.Q.value = 0.8;
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(volume, at + length * 0.3);
  envelope.gain.linearRampToValueAtTime(0, at + length);
  source.connect(band).connect(envelope).connect(out);
  source.start(at);
}
