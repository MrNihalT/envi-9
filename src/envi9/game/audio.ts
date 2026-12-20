import gunShotUrl from "./gun_shot.mp3?url";
import shotgunUrl from "./shot_gun.mp3?url";

/**
 * Sound effects for the game: the Joker's two guns are recorded samples (gun_shot.mp3 for the pistol,
 * shot_gun.mp3 for the shotgun); every other cue is synthesized. The context is created only from a user gesture (Start), every cue is short, and overlapping
 * repeats of the same cue are rate limited. Until a sample has decoded (or if it fails) that shot is synthesized.
 */
export type Cue = "burst" | "siren" | "step" | "radio" | "incoming" | "block" | "city" | "shoot" | "blast" | "reload" | "empty" | "hit" | "perfect" | "miss" | "emerge" | "retreat" | "combo" | "warning" | "lifeLost" | "laugh" | "gameOver" | "button";

export function createGameAudio() {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let noise: AudioBuffer | null = null;
  let muted = false;
  const samples: Partial<Record<"shoot" | "blast", AudioBuffer>> = {};
  const lastPlayed = new Map<Cue, number>();
  const minGap: Partial<Record<Cue, number>> = { shoot: 60, blast: 300, empty: 200, emerge: 120, retreat: 120, miss: 80, warning: 400 };

  const ensure = () => {
    if (context || typeof window.AudioContext !== "function") return context;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = muted ? 0 : .55;
    master.connect(context.destination);
    noise = context.createBuffer(1, context.sampleRate * .5, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    // Fetch and decode both gunshots once per context; they are ~8-10 KB, so ready long before the first shot.
    const owner = context;
    for (const [cue, url] of [["shoot", gunShotUrl], ["blast", shotgunUrl]] as const) {
      fetch(url)
        .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.arrayBuffer(); })
        .then(bytes => owner.decodeAudioData(bytes))
        .then(buffer => { if (context === owner) samples[cue] = buffer; })
        .catch(error => { if (import.meta.env.DEV) console.info(`Joker game: ${cue} sample unavailable, using a synthesized shot.`, error); });
    }
    return context;
  };
  /** The recorded shot, with a little pitch and level variation so rapid fire doesn't sound like a loop. */
  const sample = (buffer: AudioBuffer, start: number) => {
    const audio = context!, out = master!;
    const source = audio.createBufferSource(), gain = audio.createGain();
    source.buffer = buffer;
    source.playbackRate.value = .94 + Math.random() * .12;
    gain.gain.value = .85 + Math.random() * .15;
    source.connect(gain).connect(out);
    source.start(start);
  };

  const tone = (type: OscillatorType, from: number, to: number, start: number, length: number, level: number) => {
    const audio = context!, out = master!;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + length);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.linearRampToValueAtTime(level, start + .008);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    osc.connect(gain).connect(out);
    osc.start(start); osc.stop(start + length + .02);
  };
  const hiss = (filterFrom: number, filterTo: number, start: number, length: number, level: number, type: BiquadFilterType = "bandpass") => {
    const audio = context!, out = master!;
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    source.buffer = noise;
    filter.type = type; filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(filterFrom, start);
    filter.frequency.exponentialRampToValueAtTime(filterTo, start + length);
    gain.gain.setValueAtTime(level, start);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    source.connect(filter).connect(gain).connect(out);
    source.start(start, Math.random() * .3, length + .02);
  };
  /** A short "ha" syllable: a buzzy source through two vowel formants. */
  const ha = (start: number, pitch: number, level: number) => {
    const audio = context!, out = master!;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(pitch * 1.15, start);
    osc.frequency.exponentialRampToValueAtTime(pitch * .85, start + .16);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.linearRampToValueAtTime(level, start + .02);
    gain.gain.exponentialRampToValueAtTime(.0001, start + .17);
    for (const [frequency, q] of [[800, 6], [1200, 8]] as const) {
      const formant = audio.createBiquadFilter();
      formant.type = "bandpass"; formant.frequency.value = frequency; formant.Q.value = q;
      osc.connect(formant).connect(gain);
    }
    gain.connect(out);
    osc.start(start); osc.stop(start + .2);
    hiss(2600, 1800, start, .05, level * .6);
  };

  const play = (cue: Cue) => {
    if (muted) return;
    const audio = ensure();
    if (!audio || audio.state !== "running") return;
    const now = performance.now();
    const gap = minGap[cue];
    if (gap && now - (lastPlayed.get(cue) ?? 0) < gap) return;
    lastPlayed.set(cue, now);
    const t = audio.currentTime;
    switch (cue) {
      case "city": hiss(340, 520, t, 3.1, .042); tone("sine", 67, 66, t, 3, .026); break;
      case "step": hiss(390, 90, t, .12, .29); break;
      case "radio": hiss(1400, 1000, t, .42, .13); tone("square", 850, 810, t + .42, .08, .05); break;
      case "siren":
        for (let i=0;i<3;i++) {
          tone("triangle",430,890,t+i,.54,.22); tone("triangle",890,430,t+i+.5,.5,.21);
        }
        break;
      case "incoming": hiss(2700,350,t,.18,.4); tone("sawtooth",670,130,t,.13,.12); break;
      case "block": hiss(3500,1600,t,.16,.24); tone("triangle",1600,950,t,.19,.15); break;
      case "burst": hiss(3400,750,t,.07,.45); tone("sawtooth",290,82,t,.08,.18); break;
      case "shoot":
        if (samples.shoot) sample(samples.shoot, t);
        else { hiss(3200, 600, t, .09, .5); tone("square", 220, 70, t, .07, .18); }
        break;
      case "blast":
        if (samples.blast) sample(samples.blast, t);
        else { hiss(2400, 300, t, .22, .7); tone("square", 140, 45, t, .16, .25); }
        break;
      case "reload": tone("square", 1400, 900, t, .03, .1); tone("square", 900, 600, t + .09, .04, .12); break;
      case "empty": tone("square", 2200, 2000, t, .02, .08); break;
      case "hit": tone("triangle", 520, 980, t, .09, .32); hiss(1800, 400, t, .12, .35); break;
      case "perfect": tone("triangle", 660, 1320, t, .1, .3); tone("triangle", 990, 1980, t + .06, .12, .25); break;
      case "miss": tone("sine", 160, 60, t, .12, .25); break;
      case "emerge": hiss(500, 2400, t, .16, .12); break;
      case "retreat": hiss(2400, 400, t, .14, .1); break;
      case "combo": [0, .07, .14].forEach((delay, i) => tone("square", 440 * 2 ** (i * 4 / 12), 440 * 2 ** (i * 4 / 12), t + delay, .08, .12)); break;
      case "warning": tone("square", 880, 880, t, .06, .1); break;
      case "lifeLost": tone("sawtooth", 300, 90, t, .35, .2); break;
      case "laugh": [0, .19, .37, .54, .7].forEach((delay, i) => ha(t + delay, 190 - i * 9, .5)); break;
      case "gameOver": tone("triangle", 392, 392, t, .2, .22); tone("triangle", 311, 311, t + .22, .2, .22); tone("triangle", 233, 233, t + .44, .45, .25); break;
      case "button": tone("sine", 660, 880, t, .05, .12); break;
    }
  };

  return {
    /** Call from a user gesture before the first cue. */
    unlock() { const audio = ensure(); if (audio?.state === "suspended") void audio.resume(); },
    play,
    get muted() { return muted; },
    setMuted(value: boolean) { muted = value; if (master && context) master.gain.setTargetAtTime(value ? 0 : .55, context.currentTime, .02); },
    suspend() { if (context?.state === "running") void context.suspend(); },
    resume() { if (context?.state === "suspended" && !muted) void context.resume(); },
    dispose() { const audio = context; context = null; master = null; delete samples.shoot; delete samples.blast; if (audio && audio.state !== "closed") void audio.close(); },
  };
}

export type GameAudio = ReturnType<typeof createGameAudio>;
