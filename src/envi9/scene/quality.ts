import { FEATURES } from "./features";
import { loop } from "./loopDirector";

export type Tier = "high" | "balanced" | "low";
type Settings = { pixelRatio: number; antialias: boolean; yardMirror: boolean; rain: number; lens: "full" | "grade" | "off" };
export const TIERS: Record<Tier, Settings> = {
  high: { pixelRatio: 1.5, antialias: true, yardMirror: true, rain: 900, lens: "full" },
  balanced: { pixelRatio: 1.25, antialias: true, yardMirror: false, rain: 500, lens: "grade" },
  low: { pixelRatio: 1, antialias: false, yardMirror: false, rain: 150, lens: "off" },
};
const STORE = "envi9-quality", ORDER: Tier[] = ["low", "balanced", "high"];

function starting(): { tier: Tier; fixed: boolean } {
  if (typeof window === "undefined") return { tier: "balanced", fixed: true };
  if (import.meta.env.DEV) {
    const asked = new URLSearchParams(location.search).get("quality") as Tier | null;
    if (asked && asked in TIERS) return { tier: asked, fixed: true };
  }
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (matchMedia("(max-width: 760px), (max-height: 470px)").matches || saving) return { tier: "low", fixed: true };
  if (!FEATURES.qualityTiers) return { tier: "balanced", fixed: true };
  try {
    const known = sessionStorage.getItem(STORE) as Tier | null;
    if (known && known in TIERS) return { tier: known, fixed: true };
  } catch { /* storage is off: measure again */ }
  return { tier: "balanced", fixed: false };
}
const start = starting();
/** One tier for both worlds: a different sharpness on each side of a doorway would show as a blurred rectangle. */
export const quality = { tier: start.tier, settings: TIERS[start.tier] };
/** Edge smoothing is fixed when a canvas is made, so it follows the tier the page started with. */
export const ANTIALIAS = TIERS[start.tier].antialias;

const watchers = new Set<() => void>();
export function onQuality(watcher: () => void) {
  watchers.add(watcher);
  return () => { watchers.delete(watcher); };
}

/** Frames measured at the front, and the 95th percentile that moves the tier (ms). A lap draws two worlds at once, so there has to be room. */
const FRAMES = 90, FAST = 5, SLOW = 15;
/** Collects the cost of the first frames at the front and settles the tier once, while both doors are shut. */
export function createQualityMeter() {
  const costs: number[] = [];
  return {
    get wanted() { return !start.fixed && costs.length < FRAMES; },
    add(ms: number) {
      if (start.fixed || costs.push(ms) < FRAMES || loop.exit > 0 || loop.phase === "return") return;
      start.fixed = true;
      const p95 = costs.sort((a, b) => a - b)[Math.floor(FRAMES * .95)];
      const step = p95 < FAST ? 1 : p95 > SLOW ? -1 : 0;
      const tier = ORDER[Math.max(0, Math.min(2, ORDER.indexOf(quality.tier) + step))];
      try { sessionStorage.setItem(STORE, tier); } catch { /* measured again next time */ }
      if (tier === quality.tier) return;
      quality.tier = tier; quality.settings = TIERS[tier];
      watchers.forEach(watcher => watcher());
    },
  };
}

/** Real cost of a draw on the graphics card where the browser can tell, otherwise the time spent asking for it. */
export function createDrawTimer(gl: WebGL2RenderingContext, report: (ms: number) => void) {
  const ext = gl.getExtension("EXT_disjoint_timer_query_webgl2") as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
  const waiting: { query: WebGLQuery; cpu: number }[] = [];
  return (draw: () => void) => {
    while (ext && waiting.length && gl.getQueryParameter(waiting[0].query, gl.QUERY_RESULT_AVAILABLE)) {
      const { query, cpu } = waiting.shift()!;
      if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) report(Math.max(cpu, gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6));
      gl.deleteQuery(query);
    }
    const query = ext && waiting.length < 8 ? gl.createQuery() : null, began = performance.now();
    if (query) gl.beginQuery(ext!.TIME_ELAPSED_EXT, query);
    draw();
    const cpu = performance.now() - began;
    if (query) { gl.endQuery(ext!.TIME_ELAPSED_EXT); waiting.push({ query, cpu }); }
    else if (!ext) report(cpu);
  };
}
