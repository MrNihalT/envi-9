import * as T from "three";
import type { Level } from "./level";
import type { Workshop } from "./meshWorkshop";
import { hangsAcross, tileBlocked, type Passage } from "./nav";
import { CELL, tileOf } from "./space";

/** How far a level ray gets before a wall, a closed door or its full length. */
export function rayLength(level: Level, x: number, z: number, yaw: number, most: number, way: Passage) {
  const dx = -Math.sin(yaw), dz = -Math.cos(yaw);
  let tx = tileOf(x), tz = tileOf(z);
  const sx = Math.sign(dx), sz = Math.sign(dz);
  let ax = dx ? ((tx + sx * .5) * CELL - x) / dx : Infinity, az = dz ? ((tz + sz * .5) * CELL - z) / dz : Infinity;
  const gx = dx ? CELL / Math.abs(dx) : Infinity, gz = dz ? CELL / Math.abs(dz) : Infinity;
  for (let i = 0; i < 24; i++) {
    const next = Math.min(ax, az);
    if (next >= most) return most;
    if (ax < az) { tx += sx; ax += gx; } else { tz += sz; az += gz; }
    if (tileBlocked(level, tx, tz, way)) return next;
    if (way.shut?.has(tz * level.width + tx)) {
      // The door stands in the middle of its tile.
      const cx = tx * CELL, cz = tz * CELL;
      const d = hangsAcross(level, tz * level.width + tx) ? (cz - z) / dz : (cx - x) / dx;
      if (d > 0) return Math.min(most, d);
    }
  }
  return most;
}

const RAYS = 13;
/** A visible sheet of light: it falls from a torch or camera and lies on exactly the floor that its owner can see. */
export function createBeam(shop: Workshop, parent: T.Object3D) {
  const count = RAYS * 2 + 1;
  const position = new Float32Array(count * 3), color = new Float32Array(count * 3), index: number[] = [];
  // Vertex 0 is the lamp; then an inner and an outer ring on the floor.
  for (let i = 0; i < RAYS - 1; i++) {
    const inner = 1 + i, outer = 1 + RAYS + i;
    index.push(inner, inner + 1, outer, inner + 1, outer + 1, outer);
    if (i % 3 === 0) index.push(0, inner, inner + 3 > RAYS ? RAYS : inner + 3);
  }
  const geometry = shop.geometry(new T.BufferGeometry());
  geometry.setAttribute("position", new T.BufferAttribute(position, 3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute("color", new T.BufferAttribute(color, 3).setUsage(T.DynamicDrawUsage));
  geometry.setIndex(index);
  const material = shop.material(new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  parent.add(mesh);
  const tint = new T.Color();
  return {
    mesh,
    draw(level: Level, way: Passage, lamp: { x: number; y: number; z: number; yaw: number }, half: number, range: number, hue: number, strength: number) {
      tint.set(hue).multiplyScalar(strength);
      position.set([lamp.x, lamp.y, lamp.z]);
      color.set([tint.r * .3, tint.g * .3, tint.b * .3]);
      for (let i = 0; i < RAYS; i++) {
        const side = i / (RAYS - 1) * 2 - 1, yaw = lamp.yaw + side * half;
        const reach = rayLength(level, lamp.x, lamp.z, yaw, range, way) - .04, near = Math.min(reach, 1.1);
        const edge = 1 - side ** 6 * .9;
        for (const [ring, d] of [[1, near], [1 + RAYS, reach]]) {
          const at = (ring + i) * 3;
          position[at] = lamp.x - Math.sin(yaw) * d; position[at + 1] = .035; position[at + 2] = lamp.z - Math.cos(yaw) * d;
          const fade = edge * (ring === 1 ? .55 : .8 * (1 - d / range) + .1);
          color[at] = tint.r * fade; color[at + 1] = tint.g * fade; color[at + 2] = tint.b * fade;
        }
      }
      geometry.attributes.position.needsUpdate = true; geometry.attributes.color.needsUpdate = true;
    },
  };
}
