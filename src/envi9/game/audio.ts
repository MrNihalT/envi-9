import gunShotUrl from "./gun_shot.mp3?url";
import shotgunUrl from "./shot_gun.mp3?url";
import laughUrl from "./jokerLaugh.mp3?url";
import jesterGunUrl from "./jesterGun.mp3?url";

/**
 * Sound effects for the game: the Joker's three guns and his laugh are recorded samples (gun_shot.mp3 for the
 * pistol and, lower and quieter, for police fire; shot_gun.mp3 for the shotgun, jesterGun.mp3 for the Jester Burst, jokerLaugh.mp3 for the laugh); every
 * other cue is synthesized. The context is created only from a user gesture (Start), every cue is short, and overlapping
 * repeats of the same cue are rate limited. Until a gunshot has decoded (or if it fails) that shot is synthesized.
 * A laugh asked for before its recording is ready (the round's opening "HAHAHA") waits briefly for it instead.
 */
export type Cue = "burst" | "siren" | "step" | "patter" | "radio" | "incoming" | "block" | "city" | "shoot" | "blast" | "reload" | "empty" | "hit" | "perfect" | "miss" | "emerge" | "retreat" | "combo" | "warning" | "lifeLost" | "laugh" | "gameOver" | "button";

export function createGameAudio() {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let noise: AudioBuffer | null = null;
  let muted = false;
  type Sampled = "shoot" | "blast" | "burst" | "laugh";
  const samples: Partial<Record<Sampled, AudioBuffer>> = {};
  const failed = new Set<Sampled>();
  /** A laugh requested before its recording decoded plays when it arrives, if that is before this time. */
  let laughWaitUntil = 0;
  /** How long an early laugh may wait for the recording to decode after Start. */
  const LAUGH_WAIT_MS = 2500;
  // Download the recordings straight away, while the title screen shows: no gesture is needed to fetch, so on
  // Start only the (quick) decode is left. Each context decodes its own copy, since decoding detaches the bytes.
  const downloads = ([["shoot", gunShotUrl], ["blast", shotgunUrl], ["burst", jesterGunUrl], ["laugh", laughUrl]] as const).map(([cue, url]) => [cue,
    fetch(url).then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.arrayBuffer(); }),
  ] as const);
  for (const [, download] of downloads) download.catch(() => undefined);
  const lastPlayed = new Map<Cue, number>();
  // The recorded laugh is ~2.8 s long: a second one never starts on top of it.
  const minGap: Partial<Record<Cue, number>> = { shoot: 60, blast: 300, empty: 200, emerge: 120, retreat: 120, miss: 80, warning: 400, laugh: 2600 };

  const ensure = () => {
    if (context || typeof window.AudioContext !== "function") return context;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = muted ? 0 : .55;
    master.connect(context.destination);
    noise = context.createBuffer(1, context.sampleRate * .5, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    // Decode the downloaded recordings once per context: the gunshots are ~8-10 KB, the laugh ~56 KB.
    const owner = context;
    for (const [cue, download] of downloads) {
      download
        .then(bytes => owner.decodeAudioData(bytes.slice(0)))
        .then(buffer => {
          if (context !== owner) return;
          samples[cue] = buffer;
          if (cue === "laugh") playWaitingLaugh();
        })
        .catch(error => {
          failed.add(cue);
          if (cue === "laugh") laughWaitUntil = 0;
          if (import.meta.env.DEV) console.info(`Joker game: ${cue} sample unavailable, using a synthesized one.`, error);
        });
    }
    return context;
  };
  /**
   * A recorded sample. Shots get a little pitch and level variation so rapid fire doesn't sound like a loop;
   * the laugh is a voice and plays as recorded.
   */
  const sample = (buffer: AudioBuffer, start: number, vary = true, slice?: { from: number; length: number; fade: number }, tone = { rate: 1, level: 1 }) => {
    const audio = context!, out = master!;
    const source = audio.createBufferSource(), gain = audio.createGain();
    source.buffer = buffer;
    source.playbackRate.value = (vary ? .94 + Math.random() * .12 : 1) * tone.rate;
    const level = (vary ? .85 + Math.random() * .15 : 1) * tone.level;
    gain.gain.value = level;
    source.connect(gain).connect(out);
    if (!slice) { source.start(start); return; }
    // A cut from a longer recording: fade its end so the cut never clicks.
    const length = slice.length / source.playbackRate.value;
    gain.gain.setValueAtTime(level, start + length - slice.fade);
    gain.gain.linearRampToValueAtTime(.0001, start + length);
    source.start(start, slice.from, slice.length);
  };
  /**
   * jesterGun.mp3 is 7.6 s of automatic fire; its last three shots (4.10, 4.19, 4.29 s) and their echo are one
   * clean volley. Each Jester Burst round plays one of those shots, chosen by how many rounds its volley has
   * left, so the final round of every volley, even one cut short by an empty magazine, carries the echo.
   */
  const JESTER_SHOTS = [
    { from: 4.285, length: .55, fade: .2 },
    { from: 4.19, length: .095, fade: .015 },
    { from: 4.1, length: .09, fade: .015 },
  ] as const;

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

  /** Plays a laugh that was asked for while its recording (or the audio context) was still getting ready. */
  const playWaitingLaugh = () => {
    if (!laughWaitUntil || performance.now() > laughWaitUntil || muted || !samples.laugh || context?.state !== "running") return;
    laughWaitUntil = 0;
    lastPlayed.set("laugh", performance.now());
    sample(samples.laugh, context.currentTime, false);
  };

  /** `left`: for the Jester Burst, the rounds of its volley still to fire, this one included. */
  const play = (cue: Cue, left = 1) => {
    if (muted) return;
    const audio = ensure();
    // The opening laugh is requested on the Start click, before the context has resumed or the file decoded.
    if (cue === "laugh" && !failed.has("laugh") && (!samples.laugh || audio?.state !== "running")) {
      laughWaitUntil = performance.now() + LAUGH_WAIT_MS;
      return;
    }
    if (!audio || audio.state !== "running") return;
    const now = performance.now();
    const gap = minGap[cue];
    if (gap && now - (lastPlayed.get(cue) ?? 0) < gap) return;
    lastPlayed.set(cue, now);
    const t = audio.currentTime;
    switch (cue) {
      case "city": hiss(340, 520, t, 3.1, .042); tone("sine", 67, 66, t, 3, .026); break;
      case "step": hiss(390, 90, t, .12, .29); break;
      // An officer's boots: a hint of where they are going, well under everything else.
      case "patter": hiss(300, 110, t, .07, .05); break;
      case "radio": hiss(1400, 1000, t, .42, .13); tone("square", 850, 810, t + .42, .08, .05); break;
      case "siren":
        for (let i=0;i<3;i++) {
          tone("triangle",430,890,t+i,.54,.22); tone("triangle",890,430,t+i+.5,.5,.21);
        }
        break;
      // Police fire: the same recorded gunshot as the Joker's revolver, lower and quieter so it reads as enemy
      // fire from up the street, with a softer incoming whoosh that still warns of the bullet.
      case "incoming":
        if (samples.shoot) { sample(samples.shoot, t, true, undefined, { rate: .82, level: .62 }); hiss(2700, 350, t + .03, .16, .22); }
        else { hiss(2700,350,t,.18,.4); tone("sawtooth",670,130,t,.13,.12); }
        break;
      case "block": hiss(3500,1600,t,.16,.24); tone("triangle",1600,950,t,.19,.15); break;
      case "burst":
        if (samples.burst) sample(samples.burst, t, true, JESTER_SHOTS[Math.min(JESTER_SHOTS.length, Math.max(1, left)) - 1]);
        else { hiss(3400,750,t,.07,.45); tone("sawtooth",290,82,t,.08,.18); }
        break;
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
      case "laugh":
        if (samples.laugh) sample(samples.laugh, t, false);
        else [0, .19, .37, .54, .7].forEach((delay, i) => ha(t + delay, 190 - i * 9, .5));
        break;
      case "gameOver": tone("triangle", 392, 392, t, .2, .22); tone("triangle", 311, 311, t + .22, .2, .22); tone("triangle", 233, 233, t + .44, .45, .25); break;
      case "button": tone("sine", 660, 880, t, .05, .12); break;
    }
  };

  return {
    /** Call from a user gesture before the first cue. */
    unlock() { const audio = ensure(); if (audio?.state === "suspended") void audio.resume().then(playWaitingLaugh); },
    play,
    get muted() { return muted; },
    setMuted(value: boolean) { muted = value; if (master && context) master.gain.setTargetAtTime(value ? 0 : .55, context.currentTime, .02); },
    suspend() { if (context?.state === "running") void context.suspend(); },
    resume() { if (context?.state === "suspended" && !muted) void context.resume(); },
    dispose() { const audio = context; context = null; master = null; delete samples.shoot; delete samples.blast; delete samples.burst; delete samples.laugh; laughWaitUntil = 0; if (audio && audio.state !== "closed") void audio.close(); },
  };
}

export type GameAudio = ReturnType<typeof createGameAudio>;
