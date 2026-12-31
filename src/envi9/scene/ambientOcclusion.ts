import * as THREE from "three";
import { DOOR_NORTH_Z, HALL_DOOR } from "./wings";

/** Hall floor plate: the `tiles` box, 18 x 80 m centred on z = -62. */
const FLOOR = { width: 18, length: 80, near: -22, far: -102 };
/** Hall side walls: 64 m long and 9.15 m high, starting at y = .025. */
const WALL = { near: -36.5, length: 64, base: .025, height: 9.15 };

function gray(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, width, height);
  // Shadows from several corners stack the way real occlusion does.
  ctx.globalCompositeOperation = "multiply";
  return { canvas, ctx };
}
const shade = (value: number) => { const c = Math.round(255 * value); return `rgb(${c},${c},${c})`; };

/** Darkens a strip from (x, y) over (dx, dy), easing from `dark` at the start to white. */
function edge(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, dx: number, dy: number, dark: number) {
  const startX = dx < 0 ? x + w : x, startY = dy < 0 ? y + h : y;
  const gradient = ctx.createLinearGradient(startX, startY, startX + dx, startY + dy);
  // Five stops of an ease-out curve: two would leave a visible line where the shading ends.
  for (let i = 0; i <= 5; i++) { const t = i / 5; gradient.addColorStop(t, shade(1 - (1 - dark) * (1 - t) ** 2.2)); }
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, w, h);
}

/** Darkens softly around a rectangle, and fully inside it. */
function around(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, blur: number, dark: number) {
  ctx.save();
  ctx.fillStyle = shade(dark);
  ctx.shadowColor = shade(dark); ctx.shadowBlur = blur;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function texture(canvas: HTMLCanvasElement) {
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.NoColorSpace;
  map.anisotropy = 2;
  return map;
}

/** Occlusion for the hall floor. The top of the box maps x to u and runs v from the near end (0) to the end wall (1). */
export function hallFloorOcclusion(pillars: number[], mobile: boolean) {
  const width = mobile ? 128 : 256, height = mobile ? 512 : 1024;
  const { canvas, ctx } = gray(width, height);
  const sx = width / FLOOR.width, sz = height / FLOOR.length;
  const px = (x: number) => (x + FLOOR.width / 2) * sx, pz = (z: number) => (z - FLOOR.far) * sz;
  // The skirting stands at x = ±8.05, so the shading starts there rather than at the edge of the plate.
  const wallTop = pz(-101.7), wallEnd = pz(WALL.near);
  for (const side of [-1, 1]) {
    const reach = 1.7 * sx, from = px(side * 8.05);
    edge(ctx, side < 0 ? 0 : from - reach, wallTop, side < 0 ? from + reach : width - from + reach, wallEnd - wallTop, -side * ((side < 0 ? from : width - from) + reach), 0, .32);
  }
  edge(ctx, 0, 0, width, pz(-99.4), 0, pz(-99.4), .3);
  for (const z of pillars) for (const side of [-1, 1]) around(ctx, px(side * 8 - .55), pz(z - .55), 1.1 * sx, 1.1 * sz, .75 * sx, .42);
  return texture(canvas);
}

/**
 * Occlusion for one side wall. The hall walls are unlit, so this darkens their whole colour and stays light.
 * The two walls' UVs run in opposite directions, so the east wall gets the mirrored drawing.
 */
export function hallWallOcclusion(side: number, pillars: number[], mobile: boolean) {
  const width = mobile ? 512 : 1024, height = mobile ? 64 : 128;
  const { canvas, ctx } = gray(width, height);
  const su = width / WALL.length, sv = height / WALL.height;
  const at = (z: number) => side < 0 ? (WALL.near - z) * su : (z - (WALL.near - WALL.length)) * su;
  const y = (h: number) => height - (h - WALL.base) * sv;
  edge(ctx, 0, 0, width, 1.7 * sv, 0, 1.7 * sv, .62);
  // The wainscot rail stands at 1.43 m; the wall above it catches its shadow. The bay at the doorway has none.
  const doorA = at(DOOR_NORTH_Z + HALL_DOOR.width / 2), doorB = at(DOOR_NORTH_Z - HALL_DOOR.width / 2);
  const [door0, door1] = doorA < doorB ? [doorA, doorB] : [doorB, doorA];
  for (const [a, b] of [[0, door0 - .9 * su], [door1 + .9 * su, width]]) edge(ctx, a, y(2.7), b - a, 1.25 * sv, 0, -1.25 * sv, .66);
  for (const z of pillars) around(ctx, at(z) - .34 * su, y(7.9), .68 * su, height, .95 * su, .66);
  around(ctx, door0 - .3 * su, y(HALL_DOOR.height + .5), door1 - door0 + .6 * su, height, .8 * su, .7);
  // Both ends meet other masonry.
  edge(ctx, 0, 0, 1.2 * su, height, 1.2 * su, 0, .7);
  edge(ctx, width - 1.2 * su, 0, 1.2 * su, height, -1.2 * su, 0, .7);
  return texture(canvas);
}

/** One wall, floor or ceiling of a wing room: darker toward its four edges. Sizes are in metres. */
function roomPanel(width: number, height: number) {
  const scale = 64 / Math.max(width, height);
  const w = Math.max(16, Math.round(width * scale)), h = Math.max(16, Math.round(height * scale));
  const { canvas, ctx } = gray(w, h);
  const rx = Math.min(1.5 * w / width, w / 2), ry = Math.min(1.5 * h / height, h / 2);
  edge(ctx, 0, 0, w, ry, 0, ry, .5);
  edge(ctx, 0, h - ry, w, ry, 0, -ry, .42);
  edge(ctx, 0, 0, rx, h, rx, 0, .45);
  edge(ctx, w - rx, 0, rx, h, -rx, 0, .45);
  return texture(canvas);
}

/**
 * Shading for the wing rooms. Walls are cut into pieces around doorways, so each piece gets a second UV set
 * measured across the whole wall; otherwise every cut would show a false dark edge.
 */
export function createRoomOcclusion() {
  const maps = new Map<string, THREE.Texture>();
  const materials = new Map<string, THREE.Material>();
  return {
    /** `piece` is this mesh's share of the whole surface, in 0-1 units of its own u and v directions. */
    apply(mesh: THREE.Mesh, width: number, height: number, piece = { u0: 0, u1: 1, v0: 0, v1: 1 }) {
      const base = mesh.material as THREE.Material;
      if (!(base instanceof THREE.MeshStandardMaterial)) return;
      const size = `${width.toFixed(1)}x${height.toFixed(1)}`;
      let map = maps.get(size);
      if (!map) { map = roomPanel(width, height); map.channel = 1; maps.set(size, map); }
      const key = `${base.uuid}/${size}`;
      let material = materials.get(key) as THREE.MeshStandardMaterial | undefined;
      if (!material) { material = base.clone(); material.aoMap = map; materials.set(key, material); }
      const position = mesh.geometry.attributes.position, uv = new Float32Array(position.count * 2);
      mesh.geometry.computeBoundingBox();
      const { min, max } = mesh.geometry.boundingBox!;
      for (let i = 0; i < position.count; i++) {
        uv[i * 2] = piece.u0 + (piece.u1 - piece.u0) * (position.getX(i) - min.x) / (max.x - min.x);
        uv[i * 2 + 1] = piece.v0 + (piece.v1 - piece.v0) * (position.getY(i) - min.y) / (max.y - min.y);
      }
      mesh.geometry.setAttribute("uv1", new THREE.BufferAttribute(uv, 2));
      mesh.material = material;
    },
    dispose() { maps.forEach(map => map.dispose()); materials.forEach(material => material.dispose()); },
  };
}
