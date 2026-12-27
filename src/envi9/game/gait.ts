import type * as THREE from "three";
import { GAIT, type GaitStyle } from "./config";
import { damp } from "./state";

/** Where a walker is in their stride. The feet are driven by distance covered, never by the clock. */
export type Gait = {
  /** 0-1 through a cycle of two steps. */
  phase: number;
  /** How much of the stride shows: 0 standing, 1 walking. */
  weight: number;
  /** -1 to 1: which leg is ahead, for the arms and hips. */
  swing: number;
  /** How far the hips sink as the legs spread, in units. */
  dip: number;
};
export const createGait = (): Gait => ({ phase: 0, weight: 0, swing: 0, dip: 0 });

/** One leg at `p` (0-1) of its cycle: its foot's place along the way, -1 (behind) to 1 (ahead), and its lift. */
export function footAt(p: number, duty: number) {
  // On the ground the foot goes back exactly as fast as the body goes forward; in the air it swings ahead.
  if (p < duty) return { along: 1 - (2 * p) / duty, lift: 0 };
  const t = (p - duty) / (1 - duty);
  return { along: -Math.cos(t * Math.PI), lift: Math.sin(t * Math.PI) };
}

/**
 * Moves the legs on by one step of `k` seconds. `ahead` and `aside` are the walker's velocity in the hips' own frame
 * (+z and +x), so he can walk backwards or sideways without turning his feet. `leg` is hip to ground in world units.
 * Returns true when a foot lands.
 */
export function stepGait(gait: Gait, hips: THREE.Object3D[], style: GaitStyle, ahead: number, aside: number, leg: number, k: number) {
  const speed = Math.hypot(ahead, aside);
  const before = gait.phase;
  gait.phase = (before + (speed * k * style.duty) / (2 * style.reach)) % 1;
  gait.weight = damp(gait.weight, speed > GAIT.still ? 1 : 0, GAIT.settle, k);
  gait.swing = gait.dip = 0;
  for (let i = 0; i < 2; i++) {
    const { along, lift } = footAt((gait.phase + i / 2) % 1, style.duty);
    const lean = Math.asin(Math.min(0.9, (style.reach / leg) * Math.abs(along))) * Math.sign(along) * gait.weight;
    if (speed > 1e-3) {
      hips[i].rotation.x = (-lean * ahead) / speed;
      hips[i].rotation.z = (lean * aside) / speed;
    } else {
      hips[i].rotation.x *= gait.weight;
      hips[i].rotation.z *= gait.weight;
    }
    hips[i].userData.lift = lift * GAIT.lift * gait.weight;
    if (!i) gait.swing = along * gait.weight;
    if (!lift) gait.dip = Math.max(gait.dip, leg * (1 - Math.cos(lean)) * GAIT.dip);
  }
  // A foot lands as its half of the cycle begins.
  return speed > GAIT.still && (gait.phase < before || (before < 0.5 && gait.phase >= 0.5));
}
