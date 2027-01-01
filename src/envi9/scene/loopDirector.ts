import type * as THREE from "three";

export type LoopPhase = "front" | "hall" | "exit" | "courtyard" | "return";

/** Where the visitor is on the endless walk. Plain values, no React state. */
export const loop = {
  phase: "front" as LoopPhase,
  /** 0..1, the back door walk (scroll-driven, reversible) */
  exit: 0,
  /** 0..1, walk through the courtyard */
  courtyard: 0,
  /** 0..1, the far door walk (time-driven, one way) */
  passage: 0,
  /** Opening angles as 0..1 */
  backDoor: 0,
  farDoor: 0,
};

/** What the tests and the console can reach in each 3D world. Dev builds only. */
export type LoopProbe = { camera: THREE.PerspectiveCamera; renderer: THREE.WebGLRenderer; frame: () => void };
const probes: { loop: typeof loop; hall?: LoopProbe; yard?: LoopProbe; log: { name: string; at: number }[] } = { loop, log: [] };
if (import.meta.env.DEV && typeof window !== "undefined") Object.assign(window, { __loop: probes });

export function exposeLoop(world: "hall" | "yard", probe: LoopProbe | undefined) {
  if (import.meta.env.DEV) probes[world] = probe;
}
