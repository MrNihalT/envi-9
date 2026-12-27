import * as THREE from "three";
import { GAME_CONFIG as C, streetZ } from "./config";
import { clamp01, damp, smooth, type Game } from "./state";

/** Where the Joker stands: lanes, cover, peeking, the run between streets, and the camera behind him. */
export function createPlayer(g: Game) {
  /** Standing cover, chosen, and not leaning out or shooting. */
  const held = () => g.shelter.hp > 0 && g.hiding && !g.peek && g.clock >= g.exposeUntil;
  function movement(dt: number) {
    const k = dt / 1000,
      j = g.world.joker.root;
    const before = g.x;
    let stride = 0,
      arrived = false;
    if (g.runAt >= 0) {
      const t = clamp01((g.clock - g.runAt) / C.run);
      const path = g.runX < 0 ? -1.92 : 1.92;
      g.x = THREE.MathUtils.lerp(g.runX, path, smooth(clamp01(t * 5))) * (1 - smooth(clamp01((t - 0.76) / 0.24)));
      g.z = streetZ(g.index) - C.spacing * smooth(clamp01((t - 0.16) / 0.84));
      stride = Math.sin(t * Math.PI);
      arrived = t === 1;
    } else {
      const step = k * (g.sprint ? C.sprintSpeed : C.moveSpeed);
      g.x += THREE.MathUtils.clamp(g.lane * C.lane - g.x, -step, step);
      stride = Math.min(1, Math.abs(g.x - before) / Math.max(0.001, step));
    }
    g.duck = damp(g.duck, held() && Math.abs(g.lane * C.lane - g.x) < 0.45 ? 1 : 0, C.crouchSpeed, k);
    const side = g.hiding ? g.peek * 0.81 : 0;
    j.position.set(damp(j.position.x, g.x + side, 24, k), 0, g.z);
    j.rotation.y = damp(j.rotation.y, g.phase === "title" ? 0.43 : THREE.MathUtils.clamp(g.x / 8 - ((g.x - before) / k) * C.turnIntoMove, -0.7, 0.7), 8, k);

    g.walk(j, Math.sin(g.clock * 0.016) * 0.73 * stride);
    for (const hip of g.legs(j)) {
      hip.rotation.x -= g.duck * 1.38;
      hip.position.y = 1.1 - 0.9 * g.duck;
    }
    if (stride > 0.1 && g.clock >= g.nextStep) {
      g.play("step");
      g.nextStep = g.clock + 190;
    }
    return { stride, arrived };
  }

  function placeCamera(stride: number) {
    const j = g.world.joker.root.position;
    const narrow = g.camera.aspect < 0.85;
    const title = g.phase === "title";
    const offset = title ? (narrow ? 0.58 : 1.85) : Math.min(1.82, 1.2 * g.camera.aspect);
    // Frame both rows without panning each time an officer changes posts.
    const halfFov = Math.tan(THREE.MathUtils.degToRad(g.camera.fov / 2));
    const distance = title ? 3.35 : Math.max(3.45, 4.05 / (halfFov * Math.max(0.32, g.camera.aspect)) + C.flankZ + C.flankAdvance);
    const pulse = g.options.reducedMotion ? 0 : Math.sin(g.clock * 0.032) * stride * 0.045 + g.kick * 0.06;
    g.camera.position.set(
      THREE.MathUtils.clamp(j.x + offset, -5.55, 5.55),
      (title ? 2.68 : narrow ? 4.5 : 3.75) - g.duck * 0.35 + pulse,
      g.z + distance + stride * 1.3,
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
