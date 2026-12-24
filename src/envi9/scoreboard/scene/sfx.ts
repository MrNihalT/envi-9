/**
 * Tiny synthesized cues for the game-over scene: a card flick, a rubber stamp and the throw. They follow the
 * game's mute setting; haptics only where navigator.vibrate exists, and only when sound is on.
 */
let context: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => undefined);
    return context;
  } catch {
    return null;
  }
}

function noise(ctx: AudioContext, seconds: number) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

function burst(ctx: AudioContext, { seconds, type, from, to, q = 1, gain = 0.35 }: { seconds: number; type: BiquadFilterType; from: number; to: number; q?: number; gain?: number }) {
  const t = ctx.currentTime;
  const source = noise(ctx, seconds);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + seconds);
  const level = ctx.createGain();
  level.gain.setValueAtTime(gain, t);
  level.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  source.connect(filter).connect(level).connect(ctx.destination);
  source.start(t);
  source.stop(t + seconds);
}

function thump(ctx: AudioContext, frequency: number, seconds: number, gain = 0.5) {
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(frequency, t);
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.45, t + seconds);
  const level = ctx.createGain();
  level.gain.setValueAtTime(gain, t);
  level.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  osc.connect(level).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + seconds);
}

export const sfx = {
  flick(muted: boolean) {
    const ctx = !muted && audio();
    if (ctx) burst(ctx, { seconds: 0.07, type: "highpass", from: 2400, to: 5200, gain: 0.22 });
  },
  stamp(muted: boolean) {
    const ctx = !muted && audio();
    if (!ctx) return;
    thump(ctx, 150, 0.16, 0.55);
    burst(ctx, { seconds: 0.05, type: "bandpass", from: 1800, to: 900, q: 2, gain: 0.25 });
  },
  pop(muted: boolean) {
    const ctx = !muted && audio();
    if (ctx) thump(ctx, 520, 0.08, 0.18);
  },
  throw(muted: boolean) {
    const ctx = !muted && audio();
    if (ctx) burst(ctx, { seconds: 0.5, type: "bandpass", from: 500, to: 3800, q: 1.4, gain: 0.32 });
  },
  land(muted: boolean) {
    const ctx = !muted && audio();
    if (!ctx) return;
    thump(ctx, 110, 0.22, 0.7);
    burst(ctx, { seconds: 0.09, type: "lowpass", from: 3000, to: 400, gain: 0.3 });
  },
};

export function haptic(pattern: number | number[], muted: boolean) {
  if (muted || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* not allowed here */
  }
}

/** Releases the audio context when the scene closes. */
export function closeSfx() {
  const ctx = context;
  context = null;
  if (ctx) void ctx.close().catch(() => undefined);
}
