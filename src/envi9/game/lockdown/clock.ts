import { step, type Input, type Run } from "./model.ts";
import { wrapAngle, type Point } from "./space.ts";

export const STEP = 1 / 60;
type Body = Point & { yaw: number; look: number; paces: number };

const bodies = (run: Run): Body[] => [run.bat, run.harley, ...run.staff];
const snapshot = (run: Run) => ({
  player: { x: run.player.x, z: run.player.z }, time: run.time, paces: run.paces, stance: run.stance, lean: run.lean,
  bodies: bodies(run).map(({ x, z, yaw, look, paces }) => ({ x, z, yaw, look, paces })),
});
const between = (a: number, b: number, t: number) => a + (b - a) * t;
function place(into: Point, a: Point, b: Point, t: number) {
  // Anything that jumped (a new run, a checkpoint) is shown where it is, not sliding across the building.
  const near = Math.hypot(b.x - a.x, b.z - a.z) < 1;
  into.x = near ? between(a.x, b.x, t) : b.x; into.z = near ? between(a.z, b.z, t) : b.z;
}

/**
 * Runs the rules in fixed steps whatever the screen's refresh rate, and gives the renderer a smooth in-between view.
 * The view angle is not part of it: looking around always shows the newest input.
 */
export function createClock() {
  let debt = 0, before: ReturnType<typeof snapshot> | null = null, owner: Run | null = null;
  function remember(run: Run) { owner = run; before = snapshot(run); }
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
      const t = Math.max(0, Math.min(1, debt / STEP)), old = before;
      const shown: Run = { ...run, player: { ...run.player }, bat: { ...run.bat }, harley: { ...run.harley }, staff: run.staff.map(guard => ({ ...guard })) };
      place(shown.player, old.player, run.player, t);
      const now = bodies(run);
      bodies(shown).forEach((body, i) => {
        const a = old.bodies[i], b = now[i];
        place(body, a, b, t);
        body.yaw = a.yaw + wrapAngle(b.yaw - a.yaw) * t;
        body.look = between(a.look, b.look, t);
        body.paces = between(a.paces, b.paces, t);
      });
      for (const key of ["time", "paces", "stance", "lean"] as const) shown[key] = between(old[key], run[key], t);
      return shown;
    },
    reset() { debt = 0; owner = null; },
  };
}
