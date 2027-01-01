import { FEATURES } from "./features";
import { lens, type LensParts } from "./lensPass";
import { curve, damp, lerp, loop, onTick, smoothstep } from "./loopDirector";
import { quality } from "./quality";

/**
 * What the lens does on the way through the two doors. Everything follows the visitor's place, so scrolling back undoes it,
 * and everything is 0 while posters can be read and on the last frame before the front.
 */
const BLUR = [[.2, 0], [.34, 1], [.6, 5], [.7, 5], [.8, 3], [.93, 0]] as const;
const BLUR_BACK = [[0, 0], [.14, 2], [.45, 4], [.72, 4], [.95, 0]] as const;
const JOLT = [[.74, 0], [.9, 2], [1, .9]] as const;
const JOLT_BACK = [[.72, 0], [.85, .9], [.96, 0]] as const;
const TO_YARD = [[.34, 0], [.6, .25], [.8, .6], [.95, .9], [1, 1]] as const;
const GRADE = .35, GRAIN = .015;

/** Share of the normal exposure: eyes used to lamplight see little of the night at first, then more than usual, then as always. */
export const eye = { value: 1 };
const DARKEN = [[.34, 1], [.6, .95], [.8, .85], [.95, .8], [1, .8]] as const;

function update(_: number, dt: number) {
  const back = loop.phase === "return", leaving = 1 - smoothstep(loop.passage, .72, .97);
  lens.blur = back ? curve(BLUR_BACK, loop.passage) : curve(BLUR, loop.exit);
  lens.aberration = back ? curve(JOLT_BACK, loop.passage) : curve(JOLT, loop.exit) * (1 - loop.settle);
  const yard = back ? 1 - smoothstep(loop.passage, .14, .72) : curve(TO_YARD, loop.exit);
  lens.places = back ? [1 - yard, 0, yard] : [0, 1 - yard, yard];
  lens.grade = GRADE * (back ? leaving : smoothstep(loop.exit, .15, .5));
  lens.grain = GRAIN * (back ? leaving : smoothstep(loop.exit, .05, .34));
  if (!FEATURES.eyeAdaptation || quality.tier === "low") { eye.value = 1; return; }
  // The goal depends on the place alone; getting used to it takes a moment, also after a fast scroll.
  const goal = back ? 1 : loop.exit < 1 ? curve(DARKEN, loop.exit) : lerp(1.2, 1, loop.settle);
  eye.value = Math.min(1.35, Math.max(.75, damp(eye.value, goal, 2.6, dt)));
  if (Math.abs(eye.value - goal) < .002) eye.value = goal;
}

/** `world`: the hall's canvas takes the focus pull at the back door, the courtyard's at the far door. */
export function lensParts(world: "hall" | "yard"): LensParts {
  const back = loop.phase === "return", { lens: level } = quality.settings;
  // Through the far door the front is already its plain self: its sky is a page picture that no lens reaches.
  const on = level !== "off" && !(back && world === "hall"), full = on && level === "full";
  return {
    blur: full && FEATURES.focusPull && back === (world === "yard"),
    aberration: full && FEATURES.aberration,
    grade: on && FEATURES.placeGrade,
    grain: on && FEATURES.filmGrain,
  };
}

let users = 0, stop: (() => void) | null = null;
export function startLens() {
  if (!users++) stop = onTick("state", update);
  return () => { if (!--users) { stop?.(); stop = null; } };
}
