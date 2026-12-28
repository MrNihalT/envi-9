/** Player preferences, kept in the browser. They change controls and drawing only, never the rules. */
export type Quality = "auto" | "low" | "high";
export type Settings = {
  mouse: number;
  touch: number;
  invert: boolean;
  fov: number;
  bob: boolean;
  leftHanded: boolean;
  quality: Quality;
};
export const DEFAULTS: Settings = { mouse: 1, touch: 1, invert: false, fov: 61, bob: true, leftHanded: false, quality: "auto" };
export const LIMITS = { mouse: [.3, 3], touch: [.3, 3], fov: [50, 90] } as const;
const KEY = "envi9-lockdown-settings";

const within = (value: unknown, [min, max]: readonly [number, number], fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

/** Accepts anything found in storage and returns usable settings. */
export function cleanSettings(value: unknown): Settings {
  const raw = (value && typeof value === "object" ? value : {}) as Partial<Record<keyof Settings, unknown>>;
  const flag = (key: "invert" | "bob" | "leftHanded") => typeof raw[key] === "boolean" ? raw[key] as boolean : DEFAULTS[key];
  return {
    mouse: within(raw.mouse, LIMITS.mouse, DEFAULTS.mouse),
    touch: within(raw.touch, LIMITS.touch, DEFAULTS.touch),
    fov: within(raw.fov, LIMITS.fov, DEFAULTS.fov),
    invert: flag("invert"), bob: flag("bob"), leftHanded: flag("leftHanded"),
    quality: raw.quality === "low" || raw.quality === "high" ? raw.quality : "auto",
  };
}
export function loadSettings() {
  try { return cleanSettings(JSON.parse(localStorage.getItem(KEY) ?? "null")); } catch { return { ...DEFAULTS }; }
}
export function saveSettings(settings: Settings) {
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* They still apply to this session. */ }
}
