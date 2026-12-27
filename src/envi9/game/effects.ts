import * as THREE from "three";
import { SHOTGUN } from "./config";
import { clamp01, type Game } from "./state";

/** Pooled flashes and lines: the muzzle flash and its light, tracers, and the Jester's arc. */
export function createEffects(g: Game, muzzleLit: boolean) {
  const { scene } = g;
  /* ---------------------------------------------------------------- effects (pooled) */
  const flashTexture = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    g.translate(64, 64);
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, 64);
    glow.addColorStop(0, "rgba(255,240,170,1)");
    glow.addColorStop(0.35, "rgba(255,200,80,.8)");
    glow.addColorStop(1, "rgba(255,120,0,0)");
    g.fillStyle = glow;
    g.fillRect(-64, -64, 128, 128);
    g.fillStyle = "#fff6c8";
    g.strokeStyle = "#0d0d0d";
    g.lineWidth = 5;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 20 : 48,
        a = (i / 16) * Math.PI * 2;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const flashMaterial = new THREE.SpriteMaterial({ map: flashTexture, transparent: true, depthWrite: false, toneMapped: false });
  const muzzleFlash = new THREE.Sprite(flashMaterial);
  muzzleFlash.scale.setScalar(0.7);
  muzzleFlash.visible = false;
  scene.add(muzzleFlash);
  const muzzleLight = muzzleLit ? new THREE.PointLight(0xffc860, 0, 7, 2) : null;
  // Always in the scene, whatever gun is out: a light joining or leaving would recompile every material.
  if (muzzleLight) scene.add(muzzleLight);
  const tracerGeometry = new THREE.BufferGeometry();
  // One segment per line of fire: the pistol uses one, a shotgun blast one per goon it hits (plus the aim line).
  const TRACERS = SHOTGUN.maxKills + 1;
  tracerGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TRACERS * 6), 3));
  const tracerMaterial = new THREE.LineBasicMaterial({ color: 0x1ddd33, transparent: true, toneMapped: false });
  const tracer = new THREE.LineSegments(tracerGeometry, tracerMaterial);
  tracer.frustumCulled = false;
  tracer.visible = false;
  scene.add(tracer);
  // First confirmed hit of each Jester burst can arc to two other visible targets.
  // The arc is tested segment by segment, so it cannot travel through a locker.
  const arcShape = new THREE.BufferGeometry();
  const arcPoints = new THREE.BufferAttribute(new Float32Array(12 * 6 * 3), 3);
  arcShape.setAttribute("position", arcPoints);
  const arcMaterial = new THREE.MeshBasicMaterial({
    color: 0xb9ff54,
    toneMapped: false,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const arc = new THREE.Mesh(arcShape, arcMaterial);
  arc.visible = false;
  arc.frustumCulled = false;
  scene.add(arc);
  let flashUntil = 0,
    tracerUntil = 0,
    arcUntil = 0,
    flashSize = 0.7;

  /** Draws one tracer segment per line of fire from the muzzle; unused segments collapse to a point. */
  const drawTracers = (from: THREE.Vector3, ends: THREE.Vector3[]) => {
    const positions = tracerGeometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < TRACERS; i++) {
      const end = ends[i] ?? from;
      positions.setXYZ(i * 2, from.x, from.y, from.z);
      positions.setXYZ(i * 2 + 1, end.x, end.y, end.z);
    }
    positions.needsUpdate = true;
    tracer.visible = true;
    tracerMaterial.opacity = 1;
    tracerUntil = g.clock + 90;
  };
  /** The flash at a gun's muzzle; returns where that is. */
  const fire = (muzzle: THREE.Object3D, size: number) => {
    const at = muzzle.getWorldPosition(new THREE.Vector3());
    flashSize = size;
    muzzleFlash.position.copy(at);
    muzzleFlash.material.rotation = Math.random() * Math.PI;
    muzzleFlash.visible = true;
    flashUntil = g.clock + 55;
    if (muzzleLight) {
      muzzleLight.position.copy(at);
      muzzleLight.intensity = size > 1 ? 40 : 22;
    }
    return at;
  };
  /** A jagged arc through every point in turn. */
  const drawArc = (points: THREE.Vector3[]) => {
    let count = 0;
    for (let n = 1; n < points.length; n++) {
      const from = points[n - 1];
      let last = from;
      for (let i = 1; i <= 6; i++) {
        const end = from.clone().lerp(points[n], i / 6);
        if (i !== 6) end.y += i % 2 ? 0.2 : -0.15;
        // Draw a narrow ribbon. WebGL lines are limited to one pixel on most phones.
        for (const [p, dy] of [[last, -1], [last, 1], [end, -1], [end, -1], [last, 1], [end, 1]] as const)
          arcPoints.setXYZ(count++, p.x, p.y + dy * 0.035, p.z);
        last = end;
      }
    }
    arcShape.setDrawRange(0, count);
    arcPoints.needsUpdate = true;
    arcUntil = g.clock + 320;
  };
  return {
    /** The starburst sprite's material, shared with the police bolts' sparks. */
    flashMaterial,
    drawTracers,
    fire,
    drawArc,
    update(dt: number) {
      const { clock } = g;
      muzzleFlash.visible = clock < flashUntil;
      if (muzzleFlash.visible) muzzleFlash.scale.setScalar(((0.55 + ((flashUntil - clock) / 55) * 0.3) * flashSize) / 0.7);
      if (muzzleLight) muzzleLight.intensity *= Math.exp(-dt / 30);
      arc.visible = clock < arcUntil;
      if (arc.visible) arcMaterial.opacity = clamp01((arcUntil - clock) / 240);
      if (tracer.visible) {
        tracerMaterial.opacity = clamp01((tracerUntil - clock) / 90);
        tracer.visible = clock < tracerUntil;
      }
    },
    reset() {
      arcUntil = flashUntil = tracerUntil = 0;
    },
    dispose() {
      for (const item of [flashTexture, flashMaterial, arcShape, arcMaterial, tracerGeometry, tracerMaterial]) item.dispose();
    },
  };
}
export type Effects = ReturnType<typeof createEffects>;
