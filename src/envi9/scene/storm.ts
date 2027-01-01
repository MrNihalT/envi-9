import * as THREE from "three";
import { seeded } from "./asylumTextures";
import { MOON } from "./estateLayout";
import { clamp01, loop, onTick, smoothstep, worlds } from "./loopDirector";

/**
 * One storm sits over the courtyard, and the visitor walks through it. These few numbers describe it. Both worlds read the
 * same ones, so a cloud that covers the moon dims the sky, the floor and the light through the door together.
 */
export const air = {
  /** Seconds of weather so far; stands still when nobody is moving and nothing needs drawing */
  time: { value: 0 },
  /** 0 dry, 1 full storm */
  storm: { value: 0 },
  /** 0..1, moonlight left after the clouds */
  moon: { value: 1 },
  /** How far the two cloud layers have drifted, in turns of the noise */
  drift: { value: new THREE.Vector4() },
};

const SIZE = 256, SPEED = [.004, .009];
let noise: Uint8Array<ArrayBuffer> | null = null;
/** Tiling noise in two grains (red broad, green fine). Made once and shared. */
function noiseData() {
  if (noise) return noise;
  const random = seeded(4099), data = new Uint8Array(SIZE * SIZE * 4);
  const field = (cells: number[]) => {
    const layers = cells.map((count, i) => ({ count, weight: .5 ** i, grid: Array.from({ length: count * count }, random) })), total = layers.reduce((sum, { weight }) => sum + weight, 0);
    return (x: number, y: number) => layers.reduce((sum, { count, weight, grid }) => {
      const u = x / SIZE * count, v = y / SIZE * count, i = Math.floor(u), j = Math.floor(v), fu = smoothstep(u - i), fv = smoothstep(v - j);
      const at = (a: number, b: number) => grid[(b % count) * count + a % count];
      return sum + weight * ((at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv);
    }, 0) / total;
  };
  const broad = field([5, 11, 23, 47]), fine = field([13, 29, 61, 127]);
  for (let y = 0, i = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++, i += 4) { data[i] = 255 * broad(x, y); data[i + 1] = 255 * fine(x, y); data[i + 3] = 255; }
  return noise = data;
}
export function stormNoise() {
  const texture = new THREE.DataTexture(noiseData(), SIZE, SIZE);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** Same sum in the shader (see CLOUDS) and here, where it decides how much moonlight comes through. */
const SCALE = [.055, .13], FLAT = .22;
/** Noise above this is cloud: about 60% of the sky in full storm, a few streaks without one. */
const threshold = (storm: number) => .66 - .2 * storm;
export const CLOUDS = /* glsl */`
uniform sampler2D stormNoise;
uniform vec4 drift;
uniform float storm;
float cloudAt( vec3 ray ) {
  vec2 flat_ = ray.xz / ( max( ray.y, 0.0 ) + ${FLAT} );
  float n = texture2D( stormNoise, flat_ * ${SCALE[0]} + drift.xy ).r * 0.68 + texture2D( stormNoise, flat_ * ${SCALE[1]} + drift.zw ).g * 0.32;
  float from = 0.66 - 0.2 * storm;
  return smoothstep( from, from + 0.2, n );
}`;
function cloudOverMoon() {
  const data = noiseData(), length = Math.hypot(...MOON), x = MOON[0] / length, y = MOON[1] / length, z = MOON[2] / length, { value: drift } = air.drift;
  const read = (scale: number, du: number, dv: number, channel: number) => {
    const u = ((x / (y + FLAT) * scale + du) % 1 + 1) % 1 * SIZE, v = ((z / (y + FLAT) * scale + dv) % 1 + 1) % 1 * SIZE, i = Math.floor(u), j = Math.floor(v);
    const at = (a: number, b: number) => data[((b % SIZE) * SIZE + a % SIZE) * 4 + channel] / 255, fu = u - i, fv = v - j;
    return (at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv;
  };
  const from = threshold(air.storm.value);
  return smoothstep(read(SCALE[0], drift.x, drift.y, 0) * .68 + read(SCALE[1], drift.z, drift.w, 1) * .32, from, from + .2);
}

/** Dry at the front, a hint of it at the end of the hall, all of it outside, over before the far door. */
export function stormAt() {
  if (loop.phase === "return") return 0;
  const hall = worlds.hall?.camera, depth = hall ? clamp01((-22 - hall.position.z) / 78) : 0;
  const outside = smoothstep(loop.exit, .2, .9);
  return (.15 * depth * (1 - outside) + outside) * (1 - smoothstep(loop.courtyard, .85, .99));
}

let users = 0, stop: (() => void) | null = null, last = -1;
/** Runs the weather while somebody uses it. Returns the function that lets go of it. */
export function startStorm() {
  if (!users++) stop = onTick("state", time => {
    const passed = last < 0 ? 0 : Math.min(time - last, .05);
    last = time;
    air.storm.value = stormAt();
    air.time.value += passed;
    const speed = passed * (1 + air.storm.value), { value: drift } = air.drift;
    drift.set((drift.x + speed * SPEED[0]) % 1, (drift.y + speed * SPEED[0] * .35) % 1, (drift.z + speed * SPEED[1]) % 1, (drift.w - speed * SPEED[1] * .2) % 1);
    air.moon.value = 1 - .8 * cloudOverMoon();
  });
  return () => { if (!--users) { stop?.(); stop = null; last = -1; } };
}
