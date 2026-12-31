import * as THREE from "three";
import { seeded } from "./asylumTextures";

/** Relief limits in metres, measured from the wall plane at x = ±8.43 and the floor's old top at y = .12. */
const WALL_RELIEF = { low: -.02, high: .046 };
export const FLOOR_RELIEF = { grout: .112, low: .127, high: .136 };

/**
 * Stones traced from asylum-aged-stone.webp as [left, top, right, bottom] percentages, so the raised blocks sit
 * under the painted ones. Brightness is not used as height: the stains would turn into bumps.
 */
const STONES: [number, number, number, number][] = [
  [0, 1.5, 18, 4.6], [0, 5, 18.8, 12], [19, 10, 45, 20], [23, 0, 45, 9], [46, 0, 65, 6.2], [47, 8.6, 65, 20.3],
  [66, 1, 74, 5], [67, 6.6, 80, 10], [81, 1, 97.5, 12.4], [66, 14.2, 72.4, 20.4], [73, 13, 94.5, 21], [96, 14.5, 100, 20],
  [0, 14.6, 15, 20.5], [3, 22.5, 10, 31], [11.2, 22, 29.4, 31], [30, 22, 53.4, 30], [57.5, 21.6, 89.6, 31], [90.6, 22, 100, 28],
  [0, 32.4, 24, 42], [30, 31, 47, 40.5], [48, 31, 53.4, 34.4], [48, 35, 53, 40], [54, 32, 75.8, 41], [77.5, 32.4, 94, 42], [95.5, 33, 100, 40],
  [0, 43, 5.5, 49.6], [6, 44, 9.5, 49.5], [10, 43.4, 34.4, 50], [35.6, 41, 64.3, 54.8], [65, 43, 76, 48], [65, 48.6, 76, 54.5],
  [77, 43, 86, 54], [87, 43, 99.5, 49], [87, 49.5, 99, 54], [0, 50.5, 19, 60], [20, 50.5, 30, 55], [30.6, 50.5, 34, 54],
  [20, 55.5, 44, 63], [45, 55.5, 56.4, 59.4], [45, 60, 56.4, 70], [58, 55, 90, 69.4], [90.8, 55, 98, 64], [5, 63.6, 44.4, 71],
  [0, 65, 4.5, 77], [91.4, 65.5, 100, 76], [5.6, 72, 12.4, 77], [13, 72, 37.8, 85], [38.7, 71, 74.3, 84], [75.2, 70.5, 91, 76.6],
  [0, 78.5, 12.3, 84.5], [75.2, 78, 81, 85], [82, 78, 100, 85], [0, 86, 20, 97], [21, 86, 31, 90], [21.6, 90.5, 30.4, 95.5],
  [31.6, 85.4, 64.4, 96], [65, 86, 80, 95], [80.6, 86, 99, 95], [0, 97.8, 18, 100], [35, 97, 75, 100], [75.6, 96, 87.4, 100], [88, 96, 97, 100],
];

/** Grayscale height picture of the same stones: mortar low, faces high and slightly uneven. Used as the fine bump map. */
export function stoneHeightTexture(size = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const random = seeded(2207), s = size / 100;
  ctx.fillStyle = "#4a4a4a"; ctx.fillRect(0, 0, size, size);
  for (const [x0, y0, x1, y1] of STONES) {
    const inset = Math.min(.8, (y1 - y0) * .16), face = 168 + random() * 50;
    for (let step = 0; step < 4; step++) {
      const c = Math.round(74 + (face - 74) * (step + 1) / 4), d = inset * step / 3;
      ctx.fillStyle = `rgb(${c},${c},${c})`;
      ctx.beginPath(); ctx.roundRect((x0 + d) * s, (y0 + d) * s, (x1 - x0 - 2 * d) * s, (y1 - y0 - 2 * d) * s, inset * 1.4 * s); ctx.fill();
    }
    // Tooling marks and chips, kept inside the stone.
    for (let i = (x1 - x0) * (y1 - y0) * .5; i > 0; i--) {
      ctx.fillStyle = random() < .6 ? "rgba(60,60,60,.22)" : "rgba(240,240,240,.16)";
      const w = .3 + random() * 1.6, h = .2 + random() * .7;
      ctx.fillRect((x0 + inset + random() * Math.max(0, x1 - x0 - 2 * inset - w)) * s, (y0 + inset + random() * Math.max(0, y1 - y0 - 2 * inset - h)) * s, w * s, h * s);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7, 1);
  texture.anisotropy = 4;
  return texture;
}

export type WallPiece = { near: number; far: number; y0: number; y1: number };
/** Something mounted on a wall. The stones behind it stay flat, so nothing pokes through. */
export type FlatZone = { side: number; z: number; y: number; width: number; height: number };

const WALL = { near: -36.5, length: 64, base: .025, height: 9.15, repeats: 7 };

/** Collects vertices for one mesh. */
function builder() {
  const position: number[] = [], normal: number[] = [], uv: number[] = [], index: number[] = [];
  return {
    position, normal, uv, index,
    build() {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      geometry.setIndex(index);
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      return geometry;
    },
  };
}

/**
 * One side wall in world coordinates: flat mortar slightly behind the old wall plane, and every stone raised in
 * front of it. A stone is a small grid whose rim meets the mortar, so there are no cracks between neighbours.
 */
export function hallWallRelief(side: number, pieces: WallPiece[], flat: FlatZone[]) {
  const mesh = builder();
  const zones = flat.filter(zone => zone.side === side);
  const u = (z: number) => side === -1 ? (WALL.near - z) / WALL.length : (z - (WALL.near - WALL.length)) / WALL.length;
  const v = (y: number) => (y - WALL.base) / WALL.height;
  const smooth = (value: number) => THREE.MathUtils.smoothstep(value, 0, 1);
  /** 1 on open wall, falling to 0 at the piece's edges and behind anything mounted. */
  const freedom = (z: number, y: number, piece: WallPiece) => {
    let free = smooth(Math.min(piece.near - z, z - piece.far, y - piece.y0, piece.y1 - y) / .16);
    for (const zone of zones) {
      const gap = Math.max(Math.abs(z - zone.z) - zone.width / 2, Math.abs(y - zone.y) - zone.height / 2);
      free = Math.min(free, smooth(gap / .22));
    }
    return free;
  };
  const vertex = (z: number, y: number, out: number) => {
    mesh.position.push(side * (8.43 - out), y, z);
    mesh.uv.push(u(z), v(y));
    return mesh.position.length / 3 - 1;
  };
  /** Rows run upward and columns toward -z; the winding turns with the side so that faces point into the hall. */
  const quad = (a: number, b: number, c: number, d: number) => {
    if (side === 1) mesh.index.push(a, b, c, a, c, d); else mesh.index.push(a, c, b, a, d, c);
  };
  const random = seeded(side === -1 ? 311 : 733);
  const tile = WALL.length / WALL.repeats;
  for (const piece of pieces) {
    const corners = [vertex(piece.near, piece.y0, WALL_RELIEF.low), vertex(piece.far, piece.y0, WALL_RELIEF.low), vertex(piece.far, piece.y1, WALL_RELIEF.low), vertex(piece.near, piece.y1, WALL_RELIEF.low)];
    quad(corners[1], corners[0], corners[3], corners[2]);
  }
  for (let repeat = 0; repeat < WALL.repeats; repeat++) for (const [x0, y0, x1, y1] of STONES) {
    const lift = .55 + random() * .45, tiltX = (random() - .5) * .3, tiltY = (random() - .5) * .3;
    const at = (percent: number) => side === -1 ? WALL.near - (repeat + percent / 100) * tile : WALL.near - WALL.length + (repeat + percent / 100) * tile;
    const zs = [at(x0), at(x1)].sort((a, b) => b - a), top = WALL.base + WALL.height * (1 - y0 / 100), bottom = WALL.base + WALL.height * (1 - y1 / 100);
    for (const piece of pieces) {
      const near = Math.min(zs[0], piece.near), far = Math.max(zs[1], piece.far), low = Math.max(bottom, piece.y0), high = Math.min(top, piece.y1);
      if (near - far < .12 || high - low < .1) continue;
      const width = near - far, height = high - low, bevel = Math.min(.075, width * .25, height * .25);
      const inner = (length: number) => Math.max(2, Math.min(7, Math.round(length / .38)));
      const cut = (length: number) => { const n = inner(length); return [0, bevel, ...Array.from({ length: n - 1 }, (_, i) => bevel + (length - 2 * bevel) * (i + 1) / n), length - bevel, length]; };
      const across = cut(width), upward = cut(height), grid: number[][] = [];
      upward.forEach((dy, row) => {
        grid.push(across.map((dz, column) => {
          const z = near - dz, y = low + dy;
          const rim = row === 0 || column === 0 || row === upward.length - 1 || column === across.length - 1;
          if (rim) return vertex(z, y, WALL_RELIEF.low);
          const uneven = lift + tiltX * (dz / width - .5) + tiltY * (dy / height - .5) + (random() - .5) * .22;
          const free = freedom(z, y, piece);
          const raised = THREE.MathUtils.clamp(uneven, .3, 1) * WALL_RELIEF.high;
          // Behind a frame the stone settles just in front of the mortar, still clear of anything mounted.
          return vertex(z, y, THREE.MathUtils.lerp(WALL_RELIEF.low + .006, raised, free));
        }));
      });
      for (let row = 0; row < upward.length - 1; row++) for (let column = 0; column < across.length - 1; column++) {
        quad(grid[row][column + 1], grid[row][column], grid[row + 1][column], grid[row + 1][column + 1]);
      }
    }
  }
  return mesh.build();
}

/**
 * The tiled floor as real tiles, on the layout of interiorTexture(true): 8 x 8 tiles per repeat, 3 x 12 repeats.
 * Every tile gets its own height and a slight tilt; rows of vertices follow the grout lines exactly.
 */
export function hallFloorRelief() {
  const { width, length, near } = { width: 18, length: 80, near: -22 };
  const columns = 24, rows = 96, mesh = builder(), random = seeded(977);
  // Fractions of a tile: rim, face, face, rim (2 of the 64 painted pixels are grout on each side).
  const cuts = [.03, .07, .93, .97];
  const xs = [0], zs = [0];
  for (let i = 0; i < columns; i++) for (const cut of cuts) xs.push((i + cut) / columns);
  for (let i = 0; i < rows; i++) for (const cut of cuts) zs.push((i + cut) / rows);
  xs.push(1); zs.push(1);
  const tiles = Array.from({ length: columns * rows }, () => ({ lift: random(), tiltX: (random() - .5) * .8, tiltZ: (random() - .5) * .8 }));
  zs.forEach((v, j) => xs.forEach((u, i) => {
    // Index 0 is the outer edge, then four lines per tile; the middle two are the face.
    const column = (i - 1) % 4, row = (j - 1) % 4;
    const onTile = i > 0 && j > 0 && u < 1 && v < 1 && column >= 1 && column <= 2 && row >= 1 && row <= 2;
    let y = FLOOR_RELIEF.grout;
    if (onTile) {
      const tile = tiles[Math.floor((j - 1) / 4) * columns + Math.floor((i - 1) / 4)];
      const level = tile.lift + (column === 1 ? -.5 : .5) * tile.tiltX + (row === 1 ? -.5 : .5) * tile.tiltZ;
      y = THREE.MathUtils.lerp(FLOOR_RELIEF.low, FLOOR_RELIEF.high, THREE.MathUtils.clamp(level, 0, 1));
    }
    mesh.position.push(-width / 2 + width * u, y, near - length * v);
    mesh.uv.push(u, v);
  }));
  const stride = xs.length;
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < stride - 1; i++) {
    const a = j * stride + i;
    mesh.index.push(a, a + 1, a + stride + 1, a, a + stride + 1, a + stride);
  }
  return mesh.build();
}

/** A one-pixel white light map: constant light that ambient occlusion can still darken. */
export function whitePixel() {
  const texture = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  texture.needsUpdate = true;
  return texture;
}
