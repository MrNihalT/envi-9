import type * as THREE from "three";
import { LOOP } from "./config";

/** One simulation step, in milliseconds. */
export const STEP = 1000 / LOOP.rate;

type Hooks = {
  step(): void;
  /** Real milliseconds one step stands for: longer in slow motion. */
  cost(): number;
  /** Real time that had to be dropped because the device can't keep up. */
  skipped(ms: number): void;
  /** Draws one frame, `alpha` (0-1) of the way from the last step to the next. */
  draw(alpha: number, time: number, dt: number): void;
  idle(): boolean;
};

/** Runs the simulation at a fixed rate whatever the display does, and draws in between. */
export function createLoop(hooks: Hooks) {
  let raf = 0,
    last = 0,
    banked = 0,
    running = false;
  /** Feeds real time in; returns how far into the next step it leaves us. */
  const advance = (dt: number) => {
    banked += dt;
    for (let n = 0; n < LOOP.maxSteps && banked >= hooks.cost(); n++) {
      banked -= hooks.cost();
      hooks.step();
    }
    const cost = hooks.cost();
    if (banked >= cost) {
      const keep = banked % cost;
      hooks.skipped(banked - keep);
      banked = keep;
    }
    return banked / cost;
  };
  const tick = (time: number) => {
    raf = requestAnimationFrame(tick);
    if (hooks.idle()) return;
    const dt = last ? time - last : STEP;
    last = time;
    hooks.draw(advance(dt), time, dt);
  };
  return {
    advance,
    start() {
      if (running) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    /** Forgets the time since the last frame, after a pause or at the start of a round. */
    resync() {
      last = banked = 0;
    },
  };
}

type Pose = { px: number; py: number; pz: number; rx: number; ry: number; rz: number };
const read = (o: THREE.Object3D, pose: Pose) => {
  pose.px = o.position.x;
  pose.py = o.position.y;
  pose.pz = o.position.z;
  pose.rx = o.rotation.x;
  pose.ry = o.rotation.y;
  pose.rz = o.rotation.z;
};
const blank = (): Pose => ({ px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0 });

/**
 * Draws moving things between two steps. `remember` notes where they were before a step; `show` puts them part of the
 * way for one frame and `restore` puts them back, so drawing never touches the simulation.
 */
export function createBlender(objects: THREE.Object3D[]) {
  const items = objects.map((o) => ({ o, from: blank(), to: blank() }));
  let shown = false;
  return {
    remember() {
      for (const item of items) read(item.o, item.from);
    },
    show(alpha: number) {
      shown = true;
      const mix = (a: number, b: number) => a + (b - a) * alpha;
      for (const { o, from, to } of items) {
        read(o, to);
        // A jump (a new arrival, the street sliding back under the camera) is not a movement.
        if (Math.abs(to.pz - from.pz) + Math.abs(to.px - from.px) > LOOP.jump) continue;
        o.position.set(mix(from.px, to.px), mix(from.py, to.py), mix(from.pz, to.pz));
        o.rotation.set(mix(from.rx, to.rx), mix(from.ry, to.ry), mix(from.rz, to.rz));
      }
    },
    /** Returns true if anything had been moved for drawing. */
    restore() {
      if (!shown) return false;
      shown = false;
      for (const { o, to } of items) {
        o.position.set(to.px, to.py, to.pz);
        o.rotation.set(to.rx, to.ry, to.rz);
      }
      return true;
    },
  };
}
