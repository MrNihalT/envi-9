/**
 * Render quality tiers for "Joker's Last Laugh". Tiers change only how the street is drawn (resolution,
 * shadows, texture size, particles), never the gameplay: spawn timing, exposure and hitboxes are identical.
 */
export type Tier = "high" | "medium" | "low";

export type Quality = {
  tier: Tier;
  /** Upper bound for the device pixel ratio; the adaptive loop may go lower. */
  maxPixelRatio: number;
  /** Lowest pixel ratio the adaptive loop may fall back to. */
  minPixelRatio: number;
  antialias: boolean;
  /** One shadow-casting moonlight (cars and characters onto the street). */
  shadows: boolean;
  shadowMapSize: number;
  /** Edge length of the larger procedural textures (asphalt, facades). */
  textureSize: number;
  dust: number;
  /** A brief light flash from the muzzle on every shot. */
  muzzleLight: boolean;
  /** Mesh detail for rounded parts. */
  segments: number;
};

const TIERS: Record<Tier, Quality> = {
  high: { tier: "high", maxPixelRatio: 2, minPixelRatio: 1, antialias: true, shadows: true, shadowMapSize: 1024, textureSize: 1024, dust: 160, muzzleLight: true, segments: 20 },
  medium: { tier: "medium", maxPixelRatio: 1.5, minPixelRatio: .85, antialias: false, shadows: false, shadowMapSize: 0, textureSize: 512, dust: 70, muzzleLight: true, segments: 14 },
  low: { tier: "low", maxPixelRatio: 1.15, minPixelRatio: .7, antialias: false, shadows: false, shadowMapSize: 0, textureSize: 256, dust: 24, muzzleLight: false, segments: 10 },
};

/**
 * Picks a starting tier from the device. Phones and tablets start at medium (low on weak hardware);
 * desktops start at high. The engine still steps the pixel ratio down and back up with the frame rate.
 */
export function detectQuality(): Quality {
  const forced = import.meta.env.DEV ? new URLSearchParams(location.search).get("jgq") : null;
  if (forced === "high" || forced === "medium" || forced === "low") return TIERS[forced];
  const coarse = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  if (!coarse) return cores <= 2 || memory <= 2 ? TIERS.medium : TIERS.high;
  return cores <= 4 || memory <= 3 ? TIERS.low : TIERS.medium;
}

/** Frame-time limits (ms) for the resolution governor. The gap between them is what keeps it from oscillating. */
export const RESOLUTION = { slow: 22, quick: 17.6, frames: 90, step: 0.2, settle: 2500, patience: 6000, maxPatience: 96000 };

/**
 * Trades resolution for frame rate, both ways. It steps down as soon as frames average over `slow`, and back up only
 * after they have stayed under `quick` for a while. A step up that has to be taken back doubles the wait before the
 * next try, so a device at its limit settles instead of flickering between two sizes.
 */
export function createResolutionGovernor(ratio: number, min: number, max: number) {
  const R = RESOLUTION;
  const frames = new Float32Array(R.frames);
  let count = 0, total = 0, changedAt = 0, raisedAt = -Infinity, patience = R.patience;
  const change = (time: number, next: number) => {
    ratio = Math.min(max, Math.max(min, Math.round(next * 100) / 100));
    changedAt = time;
    count = total = 0;
    return ratio;
  };
  /** Feed one frame; returns the new pixel ratio when it should change, otherwise 0. */
  return (time: number, dt: number) => {
    const i = count % R.frames;
    total += dt - (count >= R.frames ? frames[i] : 0);
    frames[i] = dt;
    count++;
    if (count < R.frames || time - changedAt < R.settle) return 0;
    const average = total / R.frames;
    if (average > R.slow && ratio > min) {
      if (time - raisedAt < 15000) patience = Math.min(R.maxPatience, patience * 2);
      return change(time, ratio - R.step);
    }
    if (average < R.quick && ratio < max && time - changedAt >= patience) {
      raisedAt = time;
      return change(time, ratio + R.step);
    }
    return 0;
  };
}
