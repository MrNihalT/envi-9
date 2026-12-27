import type { Ambience, Murmur, Tread } from "./ambience";

/** Short procedural cues, room echo and quiet background sound. All of it is generated; nothing is downloaded. */
export function createSound(prepared: AudioContext | null) {
  let context = prepared;
  let enabled = !!prepared;
  let boot: AudioBuffer | null = null;
  const playing = new Set<AudioScheduledSourceNode>();
  function setEnabled(value: boolean) {
    if (!value) { enabled = false; silence(); return false; }
    try {
      context ??= new AudioContext();
      enabled = true;
      void context.resume().catch(() => undefined);
    } catch { enabled = false; }
    return enabled;
  }
  let output: GainNode | null = null, echo: ConvolverNode | null = null, wet: GainNode | null = null, echoSize = -1;
  let hum: OscillatorNode | null = null, humLevel: GainNode | null = null, air: AudioBufferSourceNode | null = null, airFilter: BiquadFilterNode | null = null, airLevel: GainNode | null = null;
  let hush: AudioBuffer | null = null, murmurAt = 0, playingRoom = "";
  /** Everything passes through here, so the room can answer it. */
  function bus() {
    if (!output) {
      output = context!.createGain(); wet = context!.createGain(); echo = context!.createConvolver();
      wet.gain.value = 0;
      output.connect(context!.destination); output.connect(echo); echo.connect(wet); wet.connect(context!.destination);
    }
    return output;
  }
  /** A tail of fading noise. Its length and strength follow the size of the room, in tiles. */
  function echoes(tiles: number) {
    const size = tiles < 14 ? 0 : tiles < 32 ? 1 : 2;
    if (!enabled || !context || size === echoSize) return;
    bus(); echoSize = size;
    const length = [.32, .75, 1.5][size], rate = context.sampleRate, tail = context.createBuffer(2, Math.ceil(rate * length), rate);
    for (let channel = 0; channel < 2; channel++) {
      const samples = tail.getChannelData(channel);
      let smooth = 0;
      for (let i = 0; i < samples.length; i++) { smooth += (Math.random() * 2 - 1 - smooth) * .5; samples[i] = smooth * (1 - i / samples.length) ** 3.2; }
    }
    echo!.buffer = tail;
    wet!.gain.setTargetAtTime([.10, .17, .30][size], context.currentTime, .1);
  }
  function noise() {
    if (!hush) {
      hush = context!.createBuffer(1, context!.sampleRate * 2, context!.sampleRate);
      const samples = hush.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    return hush;
  }
  /** A short burst of filtered noise. */
  function puff(frequency: number, volume: number, length: number, type: BiquadFilterType = "lowpass", pan = 0, attack = .002) {
    if (!enabled || !context || context.state !== "running") return;
    const now = context.currentTime, source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = noise(); filter.type = type; filter.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, now); gain.gain.linearRampToValueAtTime(volume, now + attack); gain.gain.exponentialRampToValueAtTime(.0002, now + length);
    source.connect(filter); filter.connect(gain);
    const side = pan && typeof context.createStereoPanner === "function" ? context.createStereoPanner() : null;
    if (side) { side.pan.value = pan; gain.connect(side); side.connect(bus()); } else gain.connect(bus());
    register(source, () => { filter.disconnect(); gain.disconnect(); side?.disconnect(); });
    source.start(now, Math.random()); source.stop(now + length);
  }
  const murmurs: Record<Murmur, () => void> = {
    drip: () => tone(880 + Math.random() * 500, 1900, .014, .07, "sine"),
    tick: () => puff(3200, .016, .03, "bandpass"),
    beep: () => tone(1180, 1180, .008, .09, "sine"),
    steam: () => puff(2800, .035, 1.1, "highpass", 0, .25),
    creak: () => tone(150 + Math.random() * 60, 95, .010, .5, "sawtooth"),
    organ: () => { tone(196, 195, .014, 2.6, "sine"); tone(294, 293, .009, 2.6, "sine"); },
    buzz: () => tone(118, 121, .010, .35, "sawtooth"),
    clank: () => tone(420, 300, .012, .25, "triangle"),
  };
  /** Sets the background for the room the player is in. `null` lets it fade away. */
  function room(name: string, sounds: Ambience | null, tiles: number, time: number, vent = false) {
    if (!enabled || !context || context.state !== "running") return;
    echoes(tiles);
    const now = context.currentTime, key = sounds ? name + vent : "";
    if (key !== playingRoom) {
      playingRoom = key;
      if (sounds && !hum) {
        hum = context.createOscillator(); humLevel = context.createGain(); hum.type = "triangle"; humLevel.gain.value = 0;
        hum.connect(humLevel); humLevel.connect(context.destination); hum.start();
        air = context.createBufferSource(); air.buffer = noise(); air.loop = true;
        airFilter = context.createBiquadFilter(); airFilter.type = "lowpass"; airLevel = context.createGain(); airLevel.gain.value = 0;
        air.connect(airFilter); airFilter.connect(airLevel); airLevel.connect(context.destination); air.start();
      }
      if (sounds) {
        // Inside a duct the fan drowns out the room.
        hum!.frequency.setTargetAtTime(vent ? 74 : sounds.hum, now, .2); airFilter!.frequency.setTargetAtTime(vent ? 520 : sounds.air, now, .3);
      }
      humLevel?.gain.setTargetAtTime(sounds ? vent ? .03 : sounds.humLevel : 0, now, .4);
      airLevel?.gain.setTargetAtTime(sounds ? vent ? .035 : sounds.airLevel : 0, now, .4);
      murmurAt = time + 1;
    }
    if (sounds && time >= murmurAt) { murmurs[sounds.murmur](); murmurAt = time + sounds.every * (sounds.murmur === "tick" ? 1 : .6 + Math.random() * .8); }
  }
  /** One of the player's own steps, on the floor he is walking on. */
  function footstep(tread: Tread, volume: number, foot: number) {
    const side = foot % 2 ? 1 : .93;
    tone(tread.thud * side, 32, volume * tread.thudLevel, .09);
    puff(tread.scuff * side, volume * .55 * tread.scuffLevel, .06);
    if (tread.ring) tone(tread.ring * side, tread.ring * .94, volume * .16, .16, "sine");
  }
  /** A hinged door: a latch and a creak for the player's own hand, muffled when someone else does it out of sight. */
  function door(opening: boolean, quiet: boolean, range: number, open: boolean, bearing: number) {
    const near = Math.max(0, 1 - range / 16) ** 1.4 * (quiet ? .25 : 1), pan = Math.sin(bearing) * .8;
    if (near <= .01) return;
    puff(open ? 1500 : 330, .17 * near, opening ? .3 : .16, "lowpass", pan, .03);
    tone(opening ? 170 : 120, opening ? 236 : 58, .05 * near * (open ? 1 : .5), opening ? .32 : .15, opening ? "sawtooth" : "triangle");
  }
  function silence() {
    // The background starts again with the next room() call.
    if (context) { humLevel?.gain.setTargetAtTime(0, context.currentTime, .05); airLevel?.gain.setTargetAtTime(0, context.currentTime, .05); }
    playingRoom = "";
    playing.forEach(node => { try { node.stop(); } catch { /* The cue has already ended. */ } });
  }
  function register(source: AudioScheduledSourceNode, cleanup: () => void) {
    playing.add(source);
    source.onended = () => { playing.delete(source); source.disconnect(); cleanup(); };
  }
  function tone(from: number, to: number, volume: number, length: number, type: OscillatorType = "triangle", delay = 0) {
    if (!enabled || !context || context.state !== "running") return;
    const now = context.currentTime + delay, osc = context.createOscillator(), gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(to, now + length);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(.0002, now + length);
    osc.connect(gain); gain.connect(bus());
    register(osc, () => gain.disconnect());
    osc.start(now); osc.stop(now + length);
  }
  function bootStep(range: number, open: boolean, bearing: number, stride: number, tread: Tread) {
    if (!enabled || !context || context.state !== "running" || range >= 14) return;
    if (!boot) {
      const rate = context.sampleRate;
      boot = context.createBuffer(1, Math.ceil(rate * .22), rate);
      const samples = boot.getChannelData(0);
      let seed = 3381, smooth = 0;
      for (let i = 0; i < samples.length; i++) {
        const t = i / rate;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const noise = seed / 4294967296 * 2 - 1;
        smooth += (noise - smooth) * .24;
        const heel = Math.sin(2 * Math.PI * (88 * t - 122 * t * t)) * Math.exp(-27 * t);
        const toe = t >= .028 ? smooth * Math.exp(-30 * (t - .028)) : 0;
        samples[i] = Math.min(1, t * 620) * (.57 * heel + .29 * toe + .20 * noise * Math.exp(-88 * t));
      }
    }
    const source = context.createBufferSource();
    source.buffer = boot;
    source.playbackRate.value = (stride % 2 ? .94 : 1.05) * (.7 + tread.thud / 300);
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = open ? Math.min(3600, 1500 + tread.scuff * .55) : 400;
    const gain = context.createGain();
    gain.gain.value = (open ? .61 : .31) * (1 - range / 14) ** 1.5;
    const pan = typeof context.createStereoPanner === "function" ? context.createStereoPanner() : null;
    source.connect(filter); filter.connect(gain);
    if (pan) {
      pan.pan.value = Math.sin(bearing) * (open ? .83 : .37);
      gain.connect(pan); pan.connect(bus());
    } else {
      gain.connect(bus());
    }
    register(source, () => { filter.disconnect(); gain.disconnect(); pan?.disconnect(); });
    source.start();
  }
  /** A short wordless phrase for whoever speaks. The words themselves are on screen. */
  function voice(who: string, mood: string) {
    if (who === "Batman") {
      const base = mood === "chase" ? 96 : 78, last = mood === "curious" ? 1.22 : .84;
      tone(base, base * .92, .10, .16, "sawtooth"); tone(base * 1.06, base * last, .09, .24, "sawtooth", .17);
      if (mood === "chase") { tone(160, 320, .07, .22, "square", .05); tone(320, 210, .06, .3, "square", .28); }
    } else if (who === "Harley") {
      tone(420, 560, .05, .1, "triangle"); tone(520, 430, .05, .12, "triangle", .11); tone(470, 690, .05, .15, "triangle", .24);
    } else for (let i = 0; i < 3; i++) tone(740, 690, .055, .16, "square", i * .24);
  }
  function heartbeat(close: boolean) {
    const volume = close ? .13 : .061;
    tone(75, 40, volume, .14, "sine");
    tone(64, 37, volume * .66, .14, "sine", .18);
  }
  return {
    setEnabled, tone, voice, bootStep, heartbeat, silence, room, footstep, door,
    dispose() {
      silence();
      for (const node of [hum, air]) try { node?.stop(); } catch { /* Never started. */ }
      for (const node of [hum, humLevel, air, airFilter, airLevel, echo, wet, output]) node?.disconnect();
      hum = null; humLevel = null; air = null; airFilter = null; airLevel = null; echo = null; wet = null; output = null; hush = null;
      if (context && context !== prepared) void context.close().catch(() => undefined);
      context = null;
      boot = null;
    },
  };
}
