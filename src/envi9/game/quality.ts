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
 * desktops start at high. The engine still steps the pixel ratio down if frames run slow.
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
