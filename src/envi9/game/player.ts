import * as THREE from "three";
import { GAITS, GAME_CONFIG as C, MOVES, POSE, streetZ } from "./config";
import { stepGait } from "./gait";
import { slideBack } from "./jokerAnimator";
import { clamp01, damp, smooth, type Game } from "./state";

/** Where the Joker stands: lanes, cover, peeking, the run between streets, and the camera behind him. */
export function createPlayer(g: Game) {
  /** Standing cover, chosen, and not leaning out or shooting. */
  const held = () => g.shelter.hp > 0 && g.hiding && !g.peek && g.clock >= g.exposeUntil;
  /** Heads for his position: picks up speed, holds it, and brakes in time to stop there. */
  function footwork(k: number) {
    const { speed, start, brake } = g.sprint ? MOVES.sprint : MOVES.walk;
    const left = g.lane * C.lane - g.x;
    const want = Math.sign(left) * Math.min(speed, Math.sqrt(2 * brake * Math.abs(left)));
    // Braking follows the curve that ends at the mark; anything else is pushing off, or turning round.
    const braking = Math.sign(want) === Math.sign(g.vx) && Math.abs(want) < Math.abs(g.vx);
    g.vx = braking ? want : g.vx + THREE.MathUtils.clamp(want - g.vx, -start * k, start * k);
    if (Math.abs(left) <= Math.max(0.004, Math.abs(g.vx) * k) && (braking || !g.vx || Math.abs(left) < 0.004)) {
      g.x = g.lane * C.lane;
      g.vx = 0;
    } else g.x += g.vx * k;
  }
  /** Moves him on by one step. `pace` is his speed as a share of his top speed. */
  function movement(dt: number) {
    const k = dt / 1000,
      j = g.world.joker.root,
      still = g.options.reducedMotion;
    const running = g.runAt >= 0;
    let arrived = false;
    if (running) {
      const t = clamp01((g.clock - g.runAt) / C.run);
      const path = g.runX < 0 ? -1.92 : 1.92;
      const x = THREE.MathUtils.lerp(g.runX, path, smooth(clamp01(t * 5))) * (1 - smooth(clamp01((t - 0.76) / 0.24)));
      const z = streetZ(g.index) - C.spacing * smooth(clamp01((t - 0.16) / 0.84));
      g.vx = (x - g.x) / k;
      g.vz = (z - g.z) / k;
      g.x = x;
      g.z = z;
      arrived = t === 1;
    } else {
      g.vz = 0;
      footwork(k);
    }
    const speed = Math.hypot(g.vx, g.vz);
    const going = running || g.sprint ? MOVES.sprint : MOVES.walk;
    const pace = Math.min(1, speed / (running ? 6 : going.speed));
    const down = held() && Math.abs(g.lane * C.lane - g.x) < 0.45;
    if (down && g.duck < 0.05) g.jokerAnim.coverT = g.clock;
    g.duck = damp(g.duck, down ? 1 : 0, C.crouchSpeed, k);
    const side = g.hiding ? g.peek * 0.81 : 0;
    j.position.set(damp(j.position.x, g.x + side, 24, k), 0, g.z);

    // His hips face the way he goes: all the way into a sprint, part of the way in a sidestep.
    const facing = g.phase === "title" ? 0.43 : g.x / 8;
    const heading = Math.atan2(-g.vx, Math.max(0.001, -g.vz));
    const turn = running ? THREE.MathUtils.clamp(heading, -going.turn, going.turn) : -Math.sign(g.vx) * going.turn;
    j.rotation.y = damp(j.rotation.y, THREE.MathUtils.lerp(facing, turn, pace), g.phase === "title" ? 8 : 15, k);
    g.twist = damp(g.twist, running ? 0 : j.rotation.y - facing, 30, k);

    const sin = Math.sin(j.rotation.y),
      cos = Math.cos(j.rotation.y);
    const hips = g.legs(j);
    const landed = stepGait(
      g.gait,
      hips,
      running || g.sprint ? GAITS.sprint : GAITS.walk,
      -(g.vx * sin + g.vz * cos),
      -(g.vx * cos - g.vz * sin),
      hips[0].userData.y * j.scale.y,
      k,
    );
    const slide = still ? 0 : slideBack(g);
    for (const hip of hips) {
      hip.rotation.x -= g.duck * 1.38;
      hip.position.y = hip.userData.y - 0.9 * g.duck + hip.userData.lift - (still ? 0 : g.gait.dip);
      // The legs face the other way from the rest of him, so back is +z for him and -z for them.
      hip.position.z = hip.userData.z - slide;
    }
    if (landed && g.phase === "playing") g.play("step");
    g.drift = damp(g.drift, g.vx, POSE.leanRate, k);
    g.driftZ = damp(g.driftZ, g.vz, POSE.leanRate, k);
    return { pace, arrived };
  }

  function placeCamera(pace: number) {
    const j = g.world.joker.root.position;
    const narrow = g.camera.aspect < 0.85;
    const title = g.phase === "title";
    const offset = title ? (narrow ? 0.58 : 1.85) : Math.min(1.82, 1.2 * g.camera.aspect);
    // Frame both rows without panning each time an officer changes posts.
    const halfFov = Math.tan(THREE.MathUtils.degToRad(g.camera.fov / 2));
    const distance = title ? 3.35 : Math.max(3.45, 4.05 / (halfFov * Math.max(0.32, g.camera.aspect)) + C.flankZ + C.flankAdvance);
    g.camera.position.set(
      THREE.MathUtils.clamp(j.x + offset, -5.55, 5.55),
      (title ? 2.68 : narrow ? 4.5 : 3.75) - g.duck * 0.35,
      g.z + distance + pace * 1.3,
    );
    g.camera.lookAt(title ? offset * 0.8 : 0, title ? 2.45 : 1.92, g.z - (title ? 8 : 5.55));
    g.camera.updateMatrixWorld();
    g.world.follow(g.z, g.index + (g.runAt >= 0 && g.clock - g.runAt > C.run * 0.35 ? 1 : 0), g.vt, g.options.reducedMotion);
  }
  function cover(value = !g.hiding) {
    if (!g.active) return;
    if (value && !g.shelter.hp) {
      g.quip("No cover here. Move left or right.");
      return;
    }
    g.hiding = value;
    g.peek = 0;
    if (!g.arsenal.queued) g.exposeUntil = 0;
    g.play("step");
  }
  function move(direction: number, fast = false) {
    if (!g.active) return;
    g.sprint = fast;
    if (g.hiding && !fast) {
      g.peek = direction;
      return;
    }
    g.peek = 0;
    g.lane = THREE.MathUtils.clamp(g.lane + direction, -1, 1);
    if (!g.shelter.hp) g.hiding = false;
  }
  /** Peeks towards the latest direction still held, or back into cover when none is. */
  const syncPeek = () => {
    g.peek = g.hiding && g.runAt < 0 ? (g.peekHeld[g.peekHeld.length - 1] ?? 0) : 0;
  };
  const letGo = (direction: number) => {
    g.peekHeld = g.peekHeld.filter((held) => held !== direction);
    syncPeek();
  };
  return {
    movement,
    placeCamera,
    cover,
    move,
    letGo,
    /** C: down for as long as it is held. */
    holdCover(down: boolean) {
      if (down) {
        if (!g.active) return;
        g.coverHeld = true;
        cover(true);
      } else if (g.coverHeld) {
        g.coverHeld = false;
        if (g.active) cover(false);
        else g.hiding = false;
      }
    },
    /** A / D: one position over, or a peek for as long as it is held. */
    step(direction: number) {
      if (!g.active) return;
      g.peekHeld.push(direction);
      move(direction);
    },
    /**
     * Touch arrows. Out of cover a press moves one position. In cover a press peeks for as long as it is held, and a
     * quick tap instead dashes to the next cover.
     */
    arrowUp(direction: number, quick: boolean) {
      if (!g.peekHeld.includes(direction)) return;
      if (g.active && g.hiding && quick) move(direction, true);
      letGo(direction);
    },
    releasePeek() {
      g.peekHeld = [];
      g.peek = 0;
    },
  };
}
export type Player = ReturnType<typeof createPlayer>;
