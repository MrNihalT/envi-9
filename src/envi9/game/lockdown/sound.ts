/** Short procedural cues. One shared boot sample and no downloaded audio. */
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
  function silence() { playing.forEach(node => { try { node.stop(); } catch { /* The cue has already ended. */ } }); }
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
    osc.connect(gain); gain.connect(context.destination);
    register(osc, () => gain.disconnect());
    osc.start(now); osc.stop(now + length);
  }
  function bootStep(range: number, open: boolean, bearing: number, stride: number) {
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
    source.playbackRate.value = stride % 2 ? .94 : 1.05;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = open ? 3100 : 400;
    const gain = context.createGain();
    gain.gain.value = (open ? .61 : .31) * (1 - range / 14) ** 1.5;
    const pan = typeof context.createStereoPanner === "function" ? context.createStereoPanner() : null;
    source.connect(filter); filter.connect(gain);
    if (pan) {
      pan.pan.value = Math.sin(bearing) * (open ? .83 : .37);
      gain.connect(pan); pan.connect(context.destination);
    } else {
      gain.connect(context.destination);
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
    setEnabled, tone, voice, bootStep, heartbeat, silence,
    dispose() {
      silence();
      if (context && context !== prepared) void context.close().catch(() => undefined);
      context = null;
      boot = null;
    },
  };
}
