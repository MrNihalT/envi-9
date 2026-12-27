import * as T from "three";
import type { Level } from "./level";
import { sightClear } from "./nav";
import { CELL, tileOf } from "./space";
import type { Patch, SurfaceName, Surfaces } from "./surfaces";

type V3 = readonly [number, number, number];
export type Lamp = { x: number; y: number; z: number; color: number; power: number; reach: number; region: number; flicker: number };
export type Look = { tile?: SurfaceName | Patch; glow?: number; steady?: boolean; turn?: number; skip?: string };
export const CEILING = 3.65;

/**
 * Collects the still geometry of one room. Every vertex carries its colour, and later the light that reaches it, so
 * the whole room draws in one call and its lamps, corners and contact shadows cost nothing while playing.
 */
export class RoomBuilder {
  private position: number[] = [];
  private normal: number[] = [];
  private uv: number[] = [];
  private color: number[] = [];
  /** Glowing surfaces: how strongly, and whether they keep shining without power. */
  private glow: number[] = [];
  private index: number[] = [];
  private tint = new T.Color();
  private frame = { x: 0, z: 0, sin: 0, cos: 1 };
  constructor(private surfaces: Surfaces) {}

  /** Following shapes are placed in a frame standing at (x, z), turned about the vertical. */
  stand(x = 0, z = 0, turn = 0) { this.frame = { x, z, sin: Math.sin(turn), cos: Math.cos(turn) }; }

  /** A flat patch from corner `o`, spanned by `u` and `v`, cut at the given fractions so light can vary across it. */
  face(o: V3, u: V3, v: V3, color: number, look: Look = {}, cutsU: readonly number[] = [0, 1], cutsV: readonly number[] = [0, 1]) {
    const nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
    const n = Math.hypot(nx, ny, nz) || 1;
    const patch = typeof look.tile === "object" ? look.tile : this.surfaces.tiles[look.tile ?? "plain"];
    const { x: fx, z: fz, sin, cos } = this.frame;
    const first = this.position.length / 3;
    this.tint.setHex(color);
    for (const b of cutsV) for (const a of cutsU) {
      const x = o[0] + u[0] * a + v[0] * b, y = o[1] + u[1] * a + v[1] * b, z = o[2] + u[2] * a + v[2] * b;
      this.position.push(fx + x * cos + z * sin, y, fz - x * sin + z * cos);
      this.normal.push((nx * cos + nz * sin) / n, ny / n, (-nx * sin + nz * cos) / n);
      this.uv.push(patch[0] + (patch[2] - patch[0]) * a, patch[1] + (patch[3] - patch[1]) * b);
      this.color.push(this.tint.r, this.tint.g, this.tint.b);
      this.glow.push(look.glow ? (look.steady ? -look.glow : look.glow) : 0);
    }
    const w = cutsU.length;
    for (let j = 0; j < cutsV.length - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = first + j * w + i;
      this.index.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
    }
  }
  /** A box by its centre and size. `skip` leaves out hidden faces: any of l r t b f k (left, right, top, bottom, front +z, back). */
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, look: Look = {}) {
    const saved = this.frame;
    if (look.turn) {
      const { x: fx, z: fz, sin, cos } = saved, a = look.turn;
      this.frame = { x: fx + x * cos + z * sin, z: fz - x * sin + z * cos, sin: sin * Math.cos(a) + cos * Math.sin(a), cos: cos * Math.cos(a) - sin * Math.sin(a) };
      x = 0; z = 0;
    }
    const skip = look.skip ?? "b";
    const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2, k = z - d / 2, f = z + d / 2;
    if (!skip.includes("f")) this.face([l, b, f], [w, 0, 0], [0, h, 0], color, look);
    if (!skip.includes("k")) this.face([r, b, k], [-w, 0, 0], [0, h, 0], color, look);
    if (!skip.includes("r")) this.face([r, b, f], [0, 0, -d], [0, h, 0], color, look);
    if (!skip.includes("l")) this.face([l, b, k], [0, 0, d], [0, h, 0], color, look);
    if (!skip.includes("t")) this.face([l, t, f], [w, 0, 0], [0, 0, -d], color, look);
    if (!skip.includes("b")) this.face([l, b, k], [w, 0, 0], [0, 0, d], color, look);
    this.frame = saved;
  }
  /** An upright round body (tanks, pipes, drums), or a lying one along x. */
  drum(x: number, y: number, z: number, radius: number, length: number, color: number, look: Look & { lying?: boolean; sides?: number } = {}) {
    const sides = look.sides ?? 10, patch = this.surfaces.tiles[typeof look.tile === "string" ? look.tile : "plain"];
    const ring = Array.from({ length: sides }, (_, i) => [Math.cos(i / sides * Math.PI * 2) * radius, Math.sin(i / sides * Math.PI * 2) * radius]);
    const put = (a: number, b: number, along: number): V3 => look.lying ? [x + along, y + a, z + b] : [x + a, y + along, z - b];
    for (let i = 0; i < sides; i++) {
      const [a0, b0] = ring[i], [a1, b1] = ring[(i + 1) % sides];
      const low = put(a0, b0, -length / 2), next = put(a1, b1, -length / 2), high = put(a0, b0, length / 2);
      const u: V3 = [next[0] - low[0], next[1] - low[1], next[2] - low[2]], v: V3 = [high[0] - low[0], high[1] - low[1], high[2] - low[2]];
      this.face(low, u, v, color, { ...look, tile: [patch[0] + (patch[2] - patch[0]) * i / sides, patch[1], patch[0] + (patch[2] - patch[0]) * (i + 1) / sides, patch[3]] });
    }
    for (const end of [-1, 1]) for (let i = 1; i < sides - 1; i++) {
      const c = put(...ring[0] as [number, number], end * length / 2), p = put(...ring[i] as [number, number], end * length / 2), q = put(...ring[i + 1] as [number, number], end * length / 2);
      this.triangle(c, end > 0 ? p : q, end > 0 ? q : p, color);
    }
  }
  private triangle(a: V3, b: V3, c: V3, color: number) {
    const u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v: V3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const before = this.index.length;
    this.face(a, u, v, color);
    // Keep the half of the patch that lies inside the triangle.
    this.index.length = before + 3;
  }
  get empty() { return this.index.length === 0; }

  /** Works out corner shading, contact shadows and lamp light, then hands over the geometry. */
  bake(level: Level, lamps: Lamp[], shade: number) {
    const { position, normal, color, glow } = this;
    const count = position.length / 3;
    const bake = new Float32Array(count * 4);
    const lampColors = lamps.map(lamp => new T.Color(lamp.color));
    for (let i = 0; i < count; i++) {
      const x = position[i * 3], y = position[i * 3 + 1], z = position[i * 3 + 2];
      const nx = normal[i * 3], ny = normal[i * 3 + 1], nz = normal[i * 3 + 2];
      const shine = glow[i];
      if (shine) {
        bake[i * 4] = bake[i * 4 + 1] = bake[i * 4 + 2] = Math.abs(shine);
        bake[i * 4 + 3] = shine < 0 ? -1 : 0;
        continue;
      }
      // Step off the surface, so the point is judged by what surrounds it.
      const px = x + nx * .12, pz = z + nz * .12;
      let ao = this.corner(level, px, pz, y, ny);
      if (Math.abs(ny) < .5) ao *= .62 + .38 * Math.min(1, y / .55);
      if (y > CEILING - .7) ao *= .72 + .28 * Math.min(1, (CEILING - y) / .7 + (ny < -.5 ? .4 : 0));
      for (let k = 0; k < 3; k++) color[i * 3 + k] *= ao;
      let r = 0, g = 0, b = 0, flicker = 0;
      const region = level.regionAt[tileOf(pz) * level.width + tileOf(px)];
      for (let k = 0; k < lamps.length; k++) {
        const lamp = lamps[k], dx = lamp.x - x, dy = lamp.y - y, dz = lamp.z - z;
        const d = Math.hypot(dx, dy, dz);
        if (d > lamp.reach) continue;
        if (region !== lamp.region && (region < 0 || !sightClear(level, { x: px, z: pz }, lamp, true))) continue;
        const facing = Math.max(0, (dx * nx + dy * ny + dz * nz) / (d || 1)) * .82 + .18;
        const fade = 1 - (d / lamp.reach) ** 2;
        const light = lamp.power * facing * fade * fade / (1 + d * d * .16);
        r += lampColors[k].r * light; g += lampColors[k].g * light; b += lampColors[k].b * light;
        if (lamp.flicker) flicker = Math.max(flicker, lamp.flicker * Math.min(1, light));
      }
      bake.set([r * shade, g * shade, b * shade, Math.min(.98, flicker)], i * 4);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(position, 3));
    geometry.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(this.uv, 2));
    geometry.setAttribute("color", new T.Float32BufferAttribute(color, 3));
    geometry.setAttribute("bake", new T.BufferAttribute(bake, 4));
    geometry.setIndex(this.index);
    geometry.computeBoundingSphere();
    return geometry;
  }
  /** Darkens points close to walls, and floors close to furniture. */
  private corner(level: Level, x: number, z: number, y: number, ny: number) {
    const tx = tileOf(x), tz = tileOf(z), { width, walls, near } = level;
    let wall = .8, thing = .5;
    for (let j = tz - 1; j <= tz + 1; j++) for (let i = tx - 1; i <= tx + 1; i++) {
      const id = j * width + i;
      if (walls[id] !== 0) {
        const dx = Math.max(0, Math.abs(x - i * CELL) - CELL / 2), dz = Math.max(0, Math.abs(z - j * CELL) - CELL / 2);
        wall = Math.min(wall, Math.hypot(dx, dz));
      }
      if (ny > .5 && y < .1) for (const solid of near[id] ?? []) {
        const dx = Math.max(0, Math.abs(x - solid.x) - solid.w / 2), dz = Math.max(0, Math.abs(z - solid.z) - solid.d / 2);
        thing = Math.min(thing, Math.hypot(dx, dz));
      }
    }
    // Wall surfaces always sit .12 from their own wall, so that distance counts as open.
    const open = Math.abs(ny) > .5 ? Math.min(1, wall / .8) : Math.min(1, wall / .12);
    return (.56 + .44 * open ** .7) * (.58 + .42 * Math.min(1, thing / .5));
  }
}

/** Lambert shading plus the baked light, one shader program for every room. */
export function roomMaterial(map: T.Texture) {
  const uniforms = { uPower: { value: 1 }, uAmbient: { value: 1 }, uTime: { value: 0 }, uFlicker: { value: 1 } };
  const material = new T.MeshLambertMaterial({ map, vertexColors: true });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 bake;\nvarying vec3 vBake;\nuniform float uPower;\nuniform float uTime;\nuniform float uFlicker;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
float bakeTick = fract( sin( floor( uTime * 13.0 ) * 12.9898 ) * 43758.5453 );
float bakeDip = step( 0.74, bakeTick ) * step( 0.55, fract( uTime * 0.13 ) ) * uFlicker;
vBake = bake.a < 0.0 ? bake.rgb : bake.rgb * uPower * ( 1.0 - bake.a * bakeDip * 0.8 );`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBake;\nuniform float uAmbient;")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += diffuseColor.rgb * vBake;")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse *= uAmbient;\nreflectedLight.directDiffuse *= mix( 1.0, uAmbient, 0.35 );");
  };
  material.customProgramCacheKey = () => "envi9-lockdown-room";
  return { material, uniforms };
}
