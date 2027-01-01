import { clamp01, loop, onTick, smoothstep, worlds } from "./loopDirector";

const LOUDEST = .05;
/**
 * Rain, made from filtered noise: a dull murmur behind the shut back door, open and bright outside, gone before the far
 * door. Only the visitor's place decides how loud it is, so walking back turns it down again.
 */
export function startRain(audio: AudioContext) {
  const seconds = 4, buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate), data = buffer.getChannelData(0), seam = Math.floor(audio.sampleRate * .25);
  let low = 0;
  for (let i = 0; i < data.length; i++) { const white = Math.random() * 2 - 1; low += (white - low) * .18; data[i] = white * .35 + low * 1.1 + (Math.random() < .0009 ? white * 1.6 : 0); }
  // The end fades into the beginning, so the loop has no click.
  for (let i = 0; i < seam; i++) { const at = data.length - seam + i, mix = i / seam; data[at] = data[at] * (1 - mix) + data[i] * mix; }
  const source = audio.createBufferSource(), muffle = audio.createBiquadFilter(), level = audio.createGain();
  source.buffer = buffer; source.loop = true; source.loopStart = seam / audio.sampleRate; source.loopEnd = seconds;
  muffle.type = "lowpass"; muffle.frequency.value = 400; level.gain.value = 0;
  source.connect(muffle).connect(level).connect(audio.destination);
  source.start();
  let heard = -1;
  const stop = onTick("state", () => {
    const outside = worlds.yard ? smoothstep(loop.exit, .34, 1) : 0, behindDoor = worlds.yard ? .12 * smoothstep(loop.exit, .1, .34) : 0;
    const over = loop.phase === "return" ? 0 : 1 - smoothstep(loop.courtyard, .85, .99);
    // Quieter once there is something to read.
    const loudness = document.hidden ? 0 : clamp01(Math.max(behindDoor, outside * (1 - .55 * loop.settle)) * over);
    if (Math.abs(loudness - heard) < .004 && loudness !== 0) return;
    if (loudness === heard) return;
    heard = loudness;
    level.gain.setTargetAtTime(loudness * LOUDEST, audio.currentTime, .12);
    muffle.frequency.setTargetAtTime(400 + 5200 * outside, audio.currentTime, .12);
  });
  return () => { stop(); level.gain.setTargetAtTime(0, audio.currentTime, .05); source.stop(audio.currentTime + .3); };
}
