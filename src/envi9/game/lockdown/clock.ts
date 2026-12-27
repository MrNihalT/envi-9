import { step, type Input, type Run } from "./model.ts";
import { wrapAngle, type Point } from "./space.ts";

export const STEP = 1 / 60;
type Body = Point & { yaw: number };

/** Two copies of the moving parts of a run: where they were one step ago, and the blend that is drawn. */
const poses = (run: Run) => ({ player: { ...run.player }, bat: { x: run.bat.x, z: run.bat.z, yaw: run.bat.yaw }, harley: { x: run.harley.x, z: run.harley.z, yaw: run.harley.yaw } });
const between = (a: number, b: number, t: number) => a + (b - a) * t;
function place(into: Point, a: Point, b: Point, t: number) {
  // Anything that jumped (a new run, a checkpoint) is shown where it is, not sliding across the building.
  const near = Math.hypot(b.x - a.x, b.z - a.z) < 1;
  into.x = near ? between(a.x, b.x, t) : b.x; into.z = near ? between(a.z, b.z, t) : b.z;
}
function turn(into: Body, a: Body, b: Body, t: number) { place(into, a, b, t); into.yaw = a.yaw + wrapAngle(b.yaw - a.yaw) * t; }

/**
 * Runs the rules in fixed steps whatever the screen's refresh rate, and gives the renderer a smooth in-between view.
 * The view angle is not part of it: looking around always shows the newest input.
 */
export function createClock() {
  let debt = 0, before: ReturnType<typeof poses> | null = null, owner: Run | null = null;
  let shown: Run | null = null;
  const start = { time: 0, stride: 0, escort: 0, paces: 0, stance: 0, lean: 0 };
  function remember(run: Run) {
    owner = run; before = poses(run);
    Object.assign(start, { time: run.time, stride: run.batTravel, escort: run.escort, paces: run.paces, stance: run.stance, lean: run.lean });
  }
  return {
    /** Advances by one drawn frame. `input` is asked once per step, so a recording replays exactly. */
    advance(run: Run, seconds: number, input: () => Input) {
      if (owner !== run) { remember(run); debt = 0; }
      debt += seconds;
      let steps = 0;
      // The tiny allowance keeps rounding from pushing a step into the next frame.
      while (debt >= STEP - 1e-9 && run.phase === "playing") {
        remember(run);
        step(run, input(), STEP);
        debt -= STEP; steps++;
      }
      return steps;
    },
    /** The run as it should be drawn now. Only positions, facing and stride differ from the real one. */
    view(run: Run): Run {
      if (owner !== run || !before || run.phase !== "playing") return run;
      const t = Math.max(0, Math.min(1, debt / STEP));
      if (!shown || shown.level !== run.level) shown = { ...run };
      const { player, bat, harley } = shown;
      Object.assign(shown, run);
      shown.player = player === run.player ? { ...player } : player;
      shown.bat = bat === run.bat ? { ...bat } : Object.assign(bat, run.bat);
      shown.harley = harley === run.harley ? { ...harley } : Object.assign(harley, run.harley);
      place(shown.player, before.player, run.player, t);
      turn(shown.bat, before.bat, run.bat, t);
      turn(shown.harley, before.harley, run.harley, t);
      shown.time = between(start.time, run.time, t);
      shown.batTravel = between(start.stride, run.batTravel, t);
      shown.paces = between(start.paces, run.paces, t);
      shown.stance = between(start.stance, run.stance, t);
      shown.lean = between(start.lean, run.lean, t);
      shown.escort = between(start.escort, run.escort, t);
      return shown;
    },
    reset() { debt = 0; owner = null; },
  };
}
