import * as THREE from "three";
import { DOOR_NORTH_Z, DOOR_SOUTH_Z, HALL_DOOR, type WingId } from "./wings";
import {
  bookSpineTexture, drawerTexture, gothicWindowTexture, labelTexture, mahoganyTexture, plasterSurface,
  flameTexture, rotundaFloorTexture, rugTexture, rustIronSurface, seeded, shaftTexture, sponsorCardTexture,
  tallyTexture, wetTileSurface, type SurfaceSet,
} from "./asylumTextures";
import { sponsors } from "../data/sponsors";

/** Helpers and shared materials handed over by the scene that owns the exterior and the event hall. */
export type WingKit = {
  scene: THREE.Scene;
  mobile: boolean;
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  box: (x: number, y: number, z: number, w: number, h: number, d: number, material: THREE.Material, parent?: THREE.Object3D) => THREE.Mesh;
  cylinder: (x: number, y: number, z: number, radius: number, height: number, material: THREE.Material, parent?: THREE.Object3D) => THREE.Mesh;
  oldLantern: (x: number, y: number, z: number, wallSide?: number, broken?: boolean) => void;
  mountMural: (kind: "joker" | "harley" | "drip", x: number, y: number, z: number, width: number, height: number, rotation: number) => void;
  droppedMask: (index: number, x: number, z: number, angle: number, width: number, height: number) => void;
  stainMaterial: THREE.Material;
  mats: { iron: THREE.Material; brass: THREE.Material; corridorTrim: THREE.Material; stone: THREE.Material; lampMaterial: THREE.Material; deadLamp: THREE.Material };
};

export type RoomId = Exclude<WingId, "hall">;

/** Camera route into a wing. `path[0]` is the hall centerline at the wing's door; the last point is the viewing spot. */
export type WingRoute = { path: THREE.Vector3[]; look: THREE.Vector3 };

type LightPreset = { position: [number, number, number]; color: number; intensity: number; distance: number; mode: "steady" | "fire" | "buzz" };

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Camera routes. Every point keeps at least 1.2 m from walls and stays under door heads. */
export const WING_ROUTES: Record<RoomId, WingRoute> = {
  cells: { path: [v(0, 4, DOOR_SOUTH_Z), v(-6, 4, DOOR_SOUTH_Z), v(-10, 3.9, DOOR_SOUTH_Z), v(-12.8, 3.8, DOOR_SOUTH_Z)], look: v(-30, 3.1, DOOR_SOUTH_Z) },
  archive: { path: [v(0, 4, DOOR_NORTH_Z), v(-6, 4, DOOR_NORTH_Z), v(-11, 4, DOOR_NORTH_Z), v(-15.6, 4.3, DOOR_NORTH_Z), v(-17.2, 4.6, DOOR_NORTH_Z)], look: v(-35, 3.2, DOOR_NORTH_Z) },
  office: { path: [v(0, 4, DOOR_SOUTH_Z), v(6, 4, DOOR_SOUTH_Z), v(11, 4, DOOR_SOUTH_Z), v(16.6, 4.2, DOOR_SOUTH_Z), v(18.2, 4.6, -35.6)], look: v(27.5, 1.6, -43.5) },
  // Ends at the centre of the dome, where scrolling turns the view around the sponsor walls (see ROTUNDA_SPIN).
  // It looks just right of the east alcove, at the first sponsor bay, so the arrival view opens on a logo.
  rotunda: { path: [v(0, 4, DOOR_NORTH_Z), v(6, 4, DOOR_NORTH_Z), v(12, 3.9, DOOR_NORTH_Z), v(17.4, 3.9, DOOR_NORTH_Z), v(21.5, 3.9, DOOR_NORTH_Z), v(28.2, 3.9, DOOR_NORTH_Z)], look: v(37.6, 3.1, DOOR_NORTH_Z + 3.5) },
};

/** Scroll distance, in viewport heights, for one full turn of the rotunda view. */
export const ROTUNDA_SPIN = { viewportsPerTurn: 2.5 };

/** Lights moved into the wing being visited. One small pool serves every wing, so the shader light count never changes. */
const WING_LIGHTS: Record<RoomId, LightPreset[]> = {
  cells: [
    { position: [-14.5, 6.4, -41], color: 0xcfe8d0, intensity: 16, distance: 15, mode: "buzz" },
    { position: [-24.5, 6.4, -41], color: 0xb9e0c4, intensity: 14, distance: 14, mode: "buzz" },
    { position: [-22.4, 6.2, -45.6], color: 0xdff2ff, intensity: 8, distance: 7, mode: "steady" },
  ],
  archive: [
    { position: [-25, 5.4, -89], color: 0xd9e7b4, intensity: 22, distance: 18, mode: "steady" },
    { position: [-25, 7, -97.5], color: 0x9ab8d6, intensity: 14, distance: 16, mode: "steady" },
    { position: [-32, 6, -82], color: 0xcfdcb0, intensity: 8, distance: 10, mode: "buzz" },
  ],
  office: [
    { position: [29.6, 1.6, -41], color: 0xff8a3a, intensity: 22, distance: 14, mode: "fire" },
    { position: [23.2, 2.6, -40.2], color: 0xffc777, intensity: 10, distance: 9, mode: "steady" },
    { position: [22, 7.2, -41], color: 0xffb46a, intensity: 14, distance: 16, mode: "fire" },
  ],
  rotunda: [
    // Warm light over the dais, reaching the sponsor frames all round the drum.
    { position: [28.2, 4.2, -89], color: 0xffd8a0, intensity: 18, distance: 14, mode: "steady" },
    { position: [28.2, 13, -89], color: 0xa9c6dc, intensity: 22, distance: 22, mode: "steady" },
    { position: [22, 6.4, -89], color: 0xffb56b, intensity: 8, distance: 10, mode: "fire" },
  ],
};

type Door = { center: number; width: number; height: number };

export function buildWings(kit: WingKit) {
  const { scene, mobile, geometries, materials, box, cylinder, mats } = kit;
  const textures: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(texture: T) => { textures.push(texture); return texture; };
  const own = <T extends THREE.Material>(material: T) => { materials.push(material); return material; };
  const random = seeded(4049);
  /** Sponsor logo cards in the rotunda, for pointer picking. */
  const sponsorMeshes: THREE.Mesh[] = [];

  /* ---------------------------------------------------------------- materials */
  const plasterSet = plasterSurface(11, "#7f8a7c", mobile);
  const plasterGreenSet = plasterSurface(23, "#5f6e62", mobile);
  const tileSet = wetTileSurface(5, "#8d9384", "#1d2420", mobile);
  const darkTileSet = wetTileSurface(9, "#5f665a", "#151a17", mobile);
  const rustSet = rustIronSurface(3, mobile);
  [plasterSet, plasterGreenSet, tileSet, darkTileSet, rustSet].forEach(set => {
    track(set.map);
    if (set.bump) track(set.bump);
    if (set.rough) track(set.rough);
  });
  const surface = (set: SurfaceSet, extra: THREE.MeshStandardMaterialParameters = {}) =>
    own(new THREE.MeshStandardMaterial({
      map: set.map,
      ...(set.bump ? { bumpMap: set.bump, bumpScale: .06 } : {}),
      ...(set.rough ? { roughnessMap: set.rough, roughness: 1 } : { roughness: .88 }),
      metalness: .02,
      ...extra,
    }));
  const plaster = surface(plasterSet);
  const plasterGreen = surface(plasterGreenSet);
  const wetFloor = surface(tileSet, { metalness: .12, ...(tileSet.bump ? { bumpScale: .04 } : {}) });
  const darkFloor = surface(darkTileSet, { metalness: .12, ...(darkTileSet.bump ? { bumpScale: .04 } : {}) });
  const rustIron = surface(rustSet, { metalness: .7, ...(rustSet.bump ? { bumpScale: .02 } : {}) });
  const mahoganyMap = track(mahoganyTexture(8, mobile));
  const mahogany = own(new THREE.MeshStandardMaterial({ map: mahoganyMap, roughness: .48, metalness: .05 }));
  const spineMap = track(bookSpineTexture(13, mobile));
  const spines = own(new THREE.MeshStandardMaterial({ map: spineMap, roughness: .82 }));
  const drawerMap = track(drawerTexture(21, mobile));
  const drawers = own(new THREE.MeshStandardMaterial({ map: drawerMap, roughness: .55, metalness: .45 }));
  const cabinetSide = own(new THREE.MeshStandardMaterial({ color: 0x27302b, roughness: .6, metalness: .5 }));
  const ceilingDark = own(new THREE.MeshStandardMaterial({ color: 0x181d1a, roughness: .95 }));
  const concrete = own(new THREE.MeshStandardMaterial({
    map: plasterSet.map,
    color: 0x8b8f86,
    ...(plasterSet.bump ? { bumpMap: plasterSet.bump, bumpScale: .05 } : {}),
    roughness: .95,
  }));
  const mattress = own(new THREE.MeshStandardMaterial({ color: 0x6f6a58, roughness: .98 }));
  const paper = own(new THREE.MeshStandardMaterial({ color: 0xc6b58c, roughness: .9, side: THREE.DoubleSide }));
  const hazard = own(new THREE.MeshStandardMaterial({ color: 0xb59a2a, roughness: .7, emissive: 0x2a2205, emissiveIntensity: .4 }));
  // Fixture glass that the light animation brightens and dims along with the pool lights.
  const tubeGlow = own(new THREE.MeshStandardMaterial({ color: 0xcfe8d0, emissive: 0xbfe6c8, emissiveIntensity: 1.6, roughness: .3 }));
  const warmGlow = own(new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffa94d, emissiveIntensity: 1.4, roughness: .4 }));
  const flameMap = track(flameTexture());
  const fireGlow = own(new THREE.MeshBasicMaterial({ map: flameMap, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  const windowMap = track(gothicWindowTexture(mobile));
  const windowGlass = own(new THREE.MeshBasicMaterial({ map: windowMap, toneMapped: false }));
  const shaftMap = track(shaftTexture());
  const shaftMaterial = (color: number, opacity: number) => own(new THREE.MeshBasicMaterial({
    map: shaftMap, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false,
  }));
  const moonShaft = shaftMaterial(0x9fc3d8, mobile ? .1 : .14);
  const cellShaft = shaftMaterial(0xbfe6c8, mobile ? .07 : .1);

  /* ---------------------------------------------------------------- geometry helpers */
  const addGeometry = <T extends THREE.BufferGeometry>(geometry: T) => { geometries.push(geometry); return geometry; };

  /** Plane whose UVs repeat every `tile` metres, so one texture keeps its scale on any wall size. */
  const plane = (width: number, height: number, material: THREE.Material, tile = 3) => {
    const geometry = addGeometry(new THREE.PlaneGeometry(width, height));
    const uv = geometry.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * width / tile, uv.getY(i) * height / tile);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = !mobile;
    scene.add(mesh);
    return mesh;
  };

  /**
   * A wall plane facing into a room, with doorway gaps. axis "x": the wall lies at x = at and runs along z;
   * axis "z": it lies at z = at and runs along x. `facing` is the sign of the room-side normal on that axis.
   */
  const wall = (axis: "x" | "z", at: number, from: number, to: number, facing: 1 | -1, height: number, material: THREE.Material, doors: Door[] = []) => {
    const low = Math.min(from, to), high = Math.max(from, to);
    const piece = (a: number, b: number, y0: number, y1: number) => {
      if (b - a < 1e-3 || y1 - y0 < 1e-3) return;
      const mesh = plane(b - a, y1 - y0, material);
      const along = (a + b) / 2, y = (y0 + y1) / 2;
      if (axis === "x") { mesh.position.set(at, y, along); mesh.rotation.y = facing * Math.PI / 2; }
      else { mesh.position.set(along, y, at); mesh.rotation.y = facing === 1 ? 0 : Math.PI; }
    };
    let cursor = low;
    for (const door of [...doors].sort((a, b) => a.center - b.center)) {
      const a = door.center - door.width / 2, b = door.center + door.width / 2;
      piece(cursor, a, 0, height);
      piece(a, b, door.height, height);
      cursor = b;
    }
    piece(cursor, high, 0, height);
  };

  const floor = (x0: number, x1: number, z0: number, z1: number, material: THREE.Material, tile = 3, y = .125) => {
    const mesh = plane(Math.abs(x1 - x0), Math.abs(z1 - z0), material, tile);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    return mesh;
  };
  const ceiling = (x0: number, x1: number, z0: number, z1: number, height: number, material: THREE.Material) => {
    const mesh = plane(Math.abs(x1 - x0), Math.abs(z1 - z0), material, 4);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set((x0 + x1) / 2, height, (z0 + z1) / 2);
    return mesh;
  };
  /** Skirting board and dado rail along a wall, so wall/floor seams are never bare. */
  const trimRun = (axis: "x" | "z", at: number, from: number, to: number, facing: 1 | -1, material: THREE.Material, doors: Door[] = [], railY = 1.15) => {
    const low = Math.min(from, to), high = Math.max(from, to);
    const segments: [number, number][] = [];
    let cursor = low;
    for (const door of [...doors].sort((a, b) => a.center - b.center)) { segments.push([cursor, door.center - door.width / 2]); cursor = door.center + door.width / 2; }
    segments.push([cursor, high]);
    for (const [a, b] of segments) {
      if (b - a < .05) continue;
      const along = (a + b) / 2, length = b - a, inset = at + facing * .06;
      for (const [y, h, d] of [[.27, .3, .12], [railY, .09, .1]] as const) {
        if (axis === "x") box(inset, y, along, d, h, length, material);
        else box(along, y, inset, length, h, d, material);
      }
    }
  };
  /** Stone door surround with a pointed-arch moulding, built on the side of the wall that `facing` points to. */
  const doorFrame = (axis: "x" | "z", at: number, center: number, width: number, height: number, facing: 1 | -1, material = mats.stone, depth = .5) => {
    const offset = at + facing * .12;
    const place = (along: number, y: number, z: number) => axis === "x" ? v(offset + z * facing, y, along) : v(along, y, offset + z * facing);
    for (const side of [-1, 1]) {
      const p = place(center + side * (width / 2 + .17), height / 2, 0);
      if (axis === "x") box(p.x, p.y, p.z, depth, height, .34, material); else box(p.x, p.y, p.z, .34, height, depth, material);
    }
    const curve = new THREE.CatmullRomCurve3([
      place(center - width / 2 - .17, height, .05), place(center - width * .3, height + width * .2, .05),
      place(center, height + width * .34, .05), place(center + width * .3, height + width * .2, .05),
      place(center + width / 2 + .17, height, .05),
    ]);
    scene.add(new THREE.Mesh(addGeometry(new THREE.TubeGeometry(curve, 24, .13, 6, false)), material));
    const lintel = place(center, height + .08, 0);
    if (axis === "x") box(lintel.x, lintel.y, lintel.z, .44, .18, width + .7, material); else box(lintel.x, lintel.y, lintel.z, width + .7, .18, .44, material);
    const key = place(center, height + width * .34, .1);
    box(key.x, key.y, key.z, .34, .5, .34, material);
  };
  /** Brass room plaque. */
  const plaque = (text: string, position: THREE.Vector3, rotationY: number, width = 2.6) => {
    const map = track(labelTexture(text, "plaque", mobile));
    const material = own(new THREE.MeshStandardMaterial({ map, roughness: .4, metalness: .6, emissive: 0x2a1c08, emissiveIntensity: .5 }));
    const mesh = new THREE.Mesh(addGeometry(new THREE.PlaneGeometry(width, width / 4)), material);
    mesh.position.copy(position);
    mesh.rotation.y = rotationY;
    scene.add(mesh);
  };
  /** Stencilled wall or floor text. */
  const stencil = (text: string, position: THREE.Vector3, rotation: THREE.Euler, width: number) => {
    const map = track(labelTexture(text, "stencil", mobile));
    const material = own(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: .8, side: THREE.DoubleSide }));
    const mesh = new THREE.Mesh(addGeometry(new THREE.PlaneGeometry(width, width / 4)), material);
    mesh.position.copy(position);
    mesh.rotation.copy(rotation);
    mesh.renderOrder = 2;
    scene.add(mesh);
  };
  /** Additive light shaft: a soft frustum from `from` (bright end) to `to`. */
  const lightShaft = (from: THREE.Vector3, to: THREE.Vector3, radiusFrom: number, radiusTo: number, material: THREE.Material, sides = 24) => {
    const direction = from.clone().sub(to);
    const length = direction.length();
    const mesh = new THREE.Mesh(addGeometry(new THREE.CylinderGeometry(radiusFrom, radiusTo, length, sides, 1, true)), material);
    mesh.position.copy(from).add(to).multiplyScalar(.5);
    mesh.quaternion.setFromUnitVectors(v(0, 1, 0), direction.normalize());
    mesh.renderOrder = 4;
    scene.add(mesh);
  };
  const stains = (spots: [number, number, number, number][]) => {
    for (const [x, z, size, angle] of spots) {
      const mesh = new THREE.Mesh(addGeometry(new THREE.PlaneGeometry(size, size * .75)), kit.stainMaterial);
      mesh.rotation.set(-Math.PI / 2, 0, angle);
      mesh.position.set(x, .14, z);
      mesh.renderOrder = 2;
      scene.add(mesh);
    }
  };
  /** Horizontal pipe run along x or z. */
  const pipe = (axis: "x" | "z", from: number, to: number, y: number, across: number, radius: number) => {
    const length = Math.abs(to - from), mid = (from + to) / 2;
    const mesh = cylinder(axis === "x" ? mid : across, y, axis === "x" ? across : mid, radius, length, rustIron);
    mesh.rotation.set(axis === "z" ? Math.PI / 2 : 0, 0, axis === "x" ? Math.PI / 2 : 0);
    for (let s = Math.min(from, to) + 1.5; s < Math.max(from, to); s += 3) {
      const clampAt = axis === "x" ? v(s, y, across) : v(across, y, s);
      box(clampAt.x, clampAt.y + radius + .08, clampAt.z, axis === "x" ? .1 : .28, .22, axis === "x" ? .28 : .1, mats.iron);
    }
  };

  /* Instanced batches, filled while the rooms are built and committed once at the end. */
  const barMatrices: THREE.Matrix4[] = [];
  const bar = (x: number, z: number, height: number, y0 = .1) => barMatrices.push(new THREE.Matrix4().compose(v(x, y0 + height / 2, z), new THREE.Quaternion(), v(1, height, 1)));
  const rubbleMatrices: THREE.Matrix4[] = [];
  const rubbleAlong = (x0: number, z0: number, x1: number, z1: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const t = random();
      const scale = .35 + random() * .7;
      rubbleMatrices.push(new THREE.Matrix4().compose(
        v(x0 + (x1 - x0) * t + (random() - .5) * .5, .16 * scale, z0 + (z1 - z0) * t + (random() - .5) * .5),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(random() * 3, random() * 3, random() * 3)),
        v(scale, scale * (.5 + random() * .5), scale),
      ));
    }
  };
  const folderMatrices: THREE.Matrix4[] = [];
  const folder = (x: number, y: number, z: number, angle: number, tilt = 0) =>
    folderMatrices.push(new THREE.Matrix4().compose(v(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, angle, 0)), v(1, 1, 1)));
  /** Units whose +z and -z faces carry a front texture (cabinets, bookcases). */
  const unitBatches: { geometry: THREE.BoxGeometry; side: THREE.Material; front: THREE.Material; matrices: THREE.Matrix4[] }[] = [];
  const unitBatch = (w: number, h: number, d: number, side: THREE.Material, front: THREE.Material) => {
    const batch = { geometry: addGeometry(new THREE.BoxGeometry(w, h, d)), side, front, matrices: [] as THREE.Matrix4[] };
    unitBatches.push(batch);
    return (x: number, y: number, z: number, angle: number) =>
      batch.matrices.push(new THREE.Matrix4().compose(v(x, y, z), new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), angle), v(1, 1, 1)));
  };

  /* ---------------------------------------------------------------- hall doorways */
  // The hall walls stop at x = ±8.43; wings start behind them at ±8.94. Frames and plaques sit on the hall side.
  const hallDoors: [number, number, string][] = [[-1, DOOR_SOUTH_Z, "CELL BLOCK W"], [-1, DOOR_NORTH_Z, "RECORDS"], [1, DOOR_SOUTH_Z, "SUPERINTENDENT"], [1, DOOR_NORTH_Z, "SPONSORS"]];
  for (const [side, z, name] of hallDoors) {
    // Deep jambs close the reveal between the hall face (±8.43) and the wing side of the wall (±8.94).
    doorFrame("x", side * 8.6, z, HALL_DOOR.width, HALL_DOOR.height, side === -1 ? 1 : -1, mats.corridorTrim, .9);
    // Wing-side back of the hall wall above the doorway (each wing's own walls take over beyond ±2.4).
    wall("x", side * 8.94, z - 2.4, z + 2.4, side === -1 ? -1 : 1, 9.2, plaster, [{ center: z, width: HALL_DOOR.width, height: HALL_DOOR.height }]);
    plaque(name, v(side * 8.38, 8.75, z), side === -1 ? Math.PI / 2 : -Math.PI / 2, 2.4);
  }

  /* ---------------------------------------------------------------- CELL BLOCK (west, south door) */
  {
    const zc = DOOR_SOUTH_Z, height = 7;
    const corridorN = zc - 2.4, corridorS = zc + 2.4; // corridor z -43.4 .. -38.6
    const backN = corridorN - 4.4, backS = corridorS + 4.4; // cell back walls
    const west = -31, east = -8.94;
    const cellEdges = [-10.4, -15.2, -20, -24.8, -29.6];
    floor(west, east, backN, backS, darkFloor, 2.4);
    ceiling(west, east, backN, backS, height, ceilingDark);
    wall("z", backN, west, east, 1, height, plaster);
    wall("z", backS, west, east, -1, height, plaster);
    wall("x", west, backN, backS, 1, height, plasterGreen);
    wall("x", east, backN, corridorN, -1, height, plaster);
    wall("x", east, corridorS, backS, -1, height, plaster);
    trimRun("x", west, corridorN, corridorS, 1, mats.corridorTrim);
    // Solid masonry between the hall wall and the first cells, and beyond the last cells.
    for (const z of [corridorN - 2.2, corridorS + 2.2]) {
      box((east + cellEdges[0]) / 2, height / 2, z, Math.abs(cellEdges[0] - east), height, 4.4, concrete);
      box((west + cellEdges[4]) / 2, height / 2, z, Math.abs(west - cellEdges[4]), height, 4.4, concrete);
    }
    for (const [rowIndex, [front, back]] of ([[corridorN, backN], [corridorS, backS]] as const).entries()) {
      const toCorridor = front === corridorN ? 1 : -1; // direction from the back wall toward the corridor
      for (let cell = 0; cell < 4; cell++) {
        const x0 = cellEdges[cell], x1 = cellEdges[cell + 1], mid = (x0 + x1) / 2, depth = Math.abs(front - back);
        const zMid = (front + back) / 2;
        // Divider walls.
        box(x1, height / 2, zMid, .3, height, depth, concrete);
        if (cell === 0) box(x0, height / 2, zMid, .3, height, depth, concrete);
        // Bar front with a sliding door (left 1.3 m of each cell). Some doors hang half open.
        const doorOpen = (rowIndex + cell) % 3 === 1 ? 1.05 : 0;
        for (let x = x0 - .25; x > x1 + .2; x -= .3) {
          const inDoor = x > x0 - 1.6;
          bar(inDoor ? x - doorOpen : x, front + (inDoor ? -toCorridor * .12 : 0), 6.55);
        }
        for (const y of [.55, 3.3, 6.5]) box(mid, y, front, Math.abs(x1 - x0) - .3, .1, .12, rustIron);
        box(x0 - .85 - doorOpen, 3.3, front - toCorridor * .12, 1.35, .14, .14, rustIron);
        box(x0 - 1.45 - doorOpen, 3.3, front - toCorridor * .05, .22, .34, .2, rustIron); // lock plate
        box(x0 - 1.45 - doorOpen, 3.08, front + toCorridor * .03, .12, .14, .06, mats.brass); // padlock
        // Bolted steel cot against the back wall, a thin mattress and the wall's tally marks.
        const cotZ = back + toCorridor * .55;
        box(mid, .78, cotZ, 2.6, .1, 1, rustIron);
        box(mid, .88, cotZ, 2.45, .12, .9, mattress);
        for (const dx of [-1.2, 1.2]) box(mid + dx, .42, cotZ + toCorridor * .4, .08, .7, .08, rustIron);
        for (const dx of [-1.2, 0, 1.2]) box(mid + dx, .78, back + toCorridor * .04, .16, .16, .06, mats.iron);
        if ((cell + rowIndex) % 2 === 0) {
          const tally = new THREE.Mesh(addGeometry(new THREE.PlaneGeometry(2, 1)), own(new THREE.MeshBasicMaterial({ map: track(tallyTexture(cell * 7 + rowIndex, mobile)), transparent: true, depthWrite: false })));
          tally.position.set(x1 + .17, 2.6, zMid);
          tally.rotation.y = Math.PI / 2;
          scene.add(tally);
        }
        // Cage light in each cell; two dead fixtures for unease.
        const dead = (cell === 2 && rowIndex === 0) || (cell === 0 && rowIndex === 1);
        box(mid, height - .2, zMid, .7, .14, .36, dead ? mats.deadLamp : tubeGlow);
        for (const dx of [-.36, 0, .36]) box(mid + dx, height - .3, zMid, .03, .3, .42, mats.iron);
        if (!dead && cell % 2 === 1) lightShaft(v(mid, height - .3, zMid), v(mid, .15, zMid), .35, 1.7, cellShaft);
      }
    }
    // Hazard line and stencil on the corridor floor.
    for (const z of [corridorN + .5, corridorS - .5]) box((cellEdges[0] + cellEdges[4]) / 2, .14, z, Math.abs(cellEdges[4] - cellEdges[0]), .02, .14, hazard);
    stencil("STAY BEHIND THE LINE", v(-20, .16, zc), new THREE.Euler(-Math.PI / 2, 0, Math.PI / 2), 5.2);
    stencil("BLOCK W  ·  NO CONTACT", v(-30.95, 5.9, zc), new THREE.Euler(0, Math.PI / 2, 0), 4.2);
    // Fluorescent tubes down the corridor and pipes along the ceiling edges.
    for (const x of [-14.5, -24.5]) {
      box(x, height - .12, zc, 2.4, .12, .3, tubeGlow);
      box(x, height - .05, zc, 2.6, .06, .44, mats.iron);
    }
    pipe("x", -30.8, -9.2, height - .5, corridorN + .35, .1);
    pipe("x", -30.8, -9.2, height - .82, corridorN + .35, .06);
    kit.mountMural("joker", west + .06, 3.4, zc, 4.4, 3.3, Math.PI / 2);
    kit.droppedMask(0, -21.5, zc + .8, .5, 1.5, 1.7);
    stains([[-13, zc - .6, 2.6, .3], [-26, zc + .4, 3.1, -.5]]);
    rubbleAlong(-29.5, corridorN + .7, -11, corridorN + .7, 16);
    rubbleAlong(-29.5, corridorS - .7, -11, corridorS - .7, 14);
  }

  /* ---------------------------------------------------------------- RECORDS ARCHIVE (west, north door) */
  {
    const zc = DOOR_NORTH_Z;
    const vestibule = { x0: -14, x1: -8.94, z0: zc - 2.2, z1: zc + 2.2, h: 6.8 };
    floor(vestibule.x0, vestibule.x1, vestibule.z0, vestibule.z1, wetFloor, 2.2);
    ceiling(vestibule.x0, vestibule.x1, vestibule.z0, vestibule.z1, vestibule.h, ceilingDark);
    wall("z", vestibule.z0, vestibule.x0, vestibule.x1, 1, vestibule.h, plasterGreen);
    wall("z", vestibule.z1, vestibule.x0, vestibule.x1, -1, vestibule.h, plasterGreen);
    trimRun("z", vestibule.z0, vestibule.x0, vestibule.x1, 1, mats.corridorTrim);
    trimRun("z", vestibule.z1, vestibule.x0, vestibule.x1, -1, mats.corridorTrim);
    pipe("x", vestibule.x0, vestibule.x1, 6.2, vestibule.z0 + .3, .12);
    pipe("x", vestibule.x0, vestibule.x1, 5.85, vestibule.z0 + .3, .07);
    box(-11.4, 4.6, vestibule.z1 - .03, 1.2, .8, .06, mats.iron); // vent grate
    for (let i = 0; i < 6; i++) box(-11.4, 4.3 + i * .12, vestibule.z1 - .07, 1.1, .03, .04, rustIron);

    const room = { x0: -36, x1: -14, z0: -100, z1: -78, h: 10 };
    const doors = [{ center: zc, width: HALL_DOOR.width, height: HALL_DOOR.height }];
    floor(room.x0, room.x1, room.z0, room.z1, darkFloor, 2.8);
    ceiling(room.x0, room.x1, room.z0, room.z1, room.h, ceilingDark);
    wall("x", room.x1, room.z0, room.z1, -1, room.h, plaster, doors);
    wall("x", room.x0, room.z0, room.z1, 1, room.h, plaster);
    // Full-height gap for the window; the sill wall and the head are added below.
    wall("z", room.z0, room.x0, room.x1, 1, room.h, plaster, [{ center: -25, width: 3.4, height: room.h }]);
    wall("z", room.z1, room.x0, room.x1, -1, room.h, plaster);
    trimRun("x", room.x1, room.z0, room.z1, -1, mats.corridorTrim, doors);
    trimRun("x", room.x0, room.z0, room.z1, 1, mats.corridorTrim);
    trimRun("z", room.z1, room.x0, room.x1, -1, mats.corridorTrim);
    doorFrame("x", room.x1, zc, HALL_DOOR.width, HALL_DOOR.height, -1, mats.corridorTrim);
    plaque("RECORDS", v(room.x1 - .1, 9.05, zc), -Math.PI / 2, 2.4);
    // Ceiling ribs across the room.
    for (let x = room.x0 + 2.75; x < room.x1; x += 5.5) box(x, room.h - .25, (room.z0 + room.z1) / 2, .45, .5, room.z1 - room.z0, mats.corridorTrim);
    // Tall north window: a wall gap filled with leaded glass, stone reveals and a moonlight shaft.
    const window = plane(3.4, 6.8, windowGlass, 3.4);
    window.position.set(-25, 5.6, room.z0 - .2);
    for (const side of [-1, 1]) box(-25 + side * 1.85, 5.6, room.z0 - .1, .3, 7, .6, mats.stone);
    box(-25, 2.1, room.z0 + .1, 4, .25, .8, mats.stone);
    wall("z", room.z0, -26.7, -23.3, 1, 2.2, plaster);
    // The gap above the window: fill from 9.0 to the ceiling with plaster.
    { const top = plane(3.4, 1, plaster); top.position.set(-25, 9.5, room.z0); }
    lightShaft(v(-25, 6, room.z0 + .2), v(-25, .2, -90.5), 1.9, 3.2, moonShaft, 4);
    // Filing banks: rows along x with a central aisle (z -91..-87) and a cross aisle at x -25.
    const cabinet = unitBatch(1.3, 4.6, .9, cabinetSide, drawers);
    for (const z of [-80.9, -84.2, -93.8, -97.1]) {
      for (const [a, b] of [[-34.4, -27.2], [-22.8, -16]] as const) {
        for (let x = a + .65; x < b; x += 1.32) cabinet(x, 2.42, z, 0);
      }
    }
    // Long reading table with scattered case folders, some fallen to the floor.
    box(-25, 1.55, zc, 6.4, .14, 1.7, mahogany);
    for (const dx of [-2.9, 2.9]) for (const dz of [-.7, .7]) box(-25 + dx, .8, zc + dz, .14, 1.45, .14, mahogany);
    for (let i = 0; i < 16; i++) folder(-27.8 + random() * 5.6, 1.64 + (i % 3) * .022, zc + (random() - .5) * 1.3, random() * 3);
    for (let i = 0; i < 14; i++) folder(-30 + random() * 11, .14, zc + (random() - .5) * 3.4, random() * 3);
    // Green-shaded pendant lamps either side of the table, clear of the aisle view.
    for (const [x, lampZ] of [[-26.6, zc - 1.25], [-23.4, zc + 1.25]] as const) {
      cylinder(x, 8.1, lampZ, .02, 3.8, mats.iron);
      const shade = new THREE.Mesh(addGeometry(new THREE.ConeGeometry(.55, .4, 16, 1, true)), own(new THREE.MeshStandardMaterial({ color: 0x1f4a2c, roughness: .5, metalness: .3, side: THREE.DoubleSide })));
      shade.position.set(x, 6.1, lampZ);
      scene.add(shade);
      box(x, 5.92, lampZ, .18, .18, .18, warmGlow);
      lightShaft(v(x, 5.9, lampZ), v(x, 1.6, lampZ), .45, 1.3, cellShaft);
    }
    kit.mountMural("drip", room.x0 + .06, 5, zc, 3.6, 4.4, Math.PI / 2);
    stains([[-19, -82.5, 2.4, .2], [-31, -88, 3, 1.1]]);
    rubbleAlong(-35.4, -79, -35.4, -99, 12);
  }

  /* ---------------------------------------------------------------- SUPERINTENDENT'S OFFICE (east, south door) */
  {
    const zc = DOOR_SOUTH_Z;
    const ante = { x0: 8.94, x1: 15, z0: zc - 2.2, z1: zc + 2.2, h: 6.8 };
    floor(ante.x0, ante.x1, ante.z0, ante.z1, wetFloor, 2.2);
    ceiling(ante.x0, ante.x1, ante.z0, ante.z1, ante.h, ceilingDark);
    for (const [z, facing] of [[ante.z0, 1], [ante.z1, -1]] as const) {
      wall("z", z, ante.x0, ante.x1, facing, ante.h, plasterGreen);
      box((ante.x0 + ante.x1) / 2, .75, z + facing * .05, ante.x1 - ante.x0, 1.5, .1, mahogany); // wainscot
      box((ante.x0 + ante.x1) / 2, 1.52, z + facing * .1, ante.x1 - ante.x0, .08, .16, mats.brass);
      // Portrait frames, the varnish long gone dark.
      for (const x of [10.8, 13.4]) {
        box(x, 3.7, z + facing * .06, 1.5, 1.9, .1, mats.brass);
        box(x, 3.7, z + facing * .1, 1.3, 1.7, .04, own(new THREE.MeshStandardMaterial({ color: 0x231a12, roughness: .35, metalness: .1 })));
      }
      // Velvet drape along the top.
      box((ante.x0 + ante.x1) / 2, 6.35, z + facing * .1, ante.x1 - ante.x0, .7, .12, own(new THREE.MeshStandardMaterial({ color: 0x4a0e18, roughness: .95 })));
    }

    const room = { x0: 15, x1: 31, z0: -49, z1: -33, h: 8.5 };
    const doors = [{ center: zc, width: HALL_DOOR.width, height: HALL_DOOR.height }];
    floor(room.x0, room.x1, room.z0, room.z1, mahogany, 1.6);
    ceiling(room.x0, room.x1, room.z0, room.z1, room.h, mahogany);
    wall("x", room.x0, room.z0, room.z1, 1, room.h, plasterGreen, doors);
    wall("x", room.x1, room.z0, room.z1, -1, room.h, plasterGreen);
    wall("z", room.z0, room.x0, room.x1, 1, room.h, plasterGreen, [{ center: 23, width: 3.6, height: room.h }]);
    wall("z", room.z1, room.x0, room.x1, -1, room.h, plasterGreen);
    doorFrame("x", room.x0, zc, HALL_DOOR.width, HALL_DOOR.height, 1, mats.corridorTrim);
    // Panelled wainscot all round.
    for (const [axis, at, facing, a, b] of [["x", room.x1, -1, room.z0, room.z1], ["z", room.z0, 1, room.x0, room.x1], ["z", room.z1, -1, room.x0, room.x1]] as const) {
      const mid = (a + b) / 2, length = b - a;
      if (axis === "x") { box(at + facing * .06, .9, mid, .12, 1.8, length, mahogany); box(at + facing * .12, 1.84, mid, .16, .1, length, mats.brass); }
      else { box(mid, .9, at + facing * .06, length, 1.8, .12, mahogany); box(mid, 1.84, at + facing * .12, length, .1, .16, mats.brass); }
    }
    // Coffered ceiling beams.
    for (let x = room.x0 + 4; x < room.x1; x += 4) box(x, room.h - .2, (room.z0 + room.z1) / 2, .35, .4, room.z1 - room.z0, mahogany);
    // Recessed bay window on the north wall.
    const bay = plane(3.6, 5, windowGlass, 3.6);
    bay.position.set(23, 4.6, room.z0 - 1.1);
    for (const side of [-1, 1]) box(23 + side * 1.95, 4.6, room.z0 - .55, .3, 5.4, 1.1, mats.stone);
    box(23, 1.95, room.z0 - .55, 4.2, .3, 1.1, mats.stone);
    box(23, 7.25, room.z0 - .55, 4.2, .3, 1.1, mats.stone);
    { const below = plane(3.6, 2.1, plasterGreen); below.position.set(23, 1.05, room.z0); const above = plane(3.6, 1.1, plasterGreen); above.position.set(23, 7.95, room.z0); }
    lightShaft(v(23, 5, room.z0 - .9), v(22, .2, -42.5), 1.6, 2.6, moonShaft, 4);
    // Gothic fireplace on the east wall.
    const fx = room.x1 - .45;
    // Surround: two piers and a lintel leave a 2.8 x 2.5 m opening; a sooty back plate and a hearth slab.
    for (const side of [-1, 1]) box(fx, 1.7, zc + side * 1.75, .9, 3.4, .7, mats.stone);
    box(fx, 2.95, zc, .9, .9, 2.8, mats.stone);
    box(fx + .38, 1.25, zc, .1, 2.5, 2.8, own(new THREE.MeshStandardMaterial({ color: 0x080605, roughness: 1 })));
    box(fx - .2, .17, zc, 1.5, .1, 4.4, mats.stone);
    box(fx - .55, 3.5, zc, 1.3, .22, 4.8, mahogany); // mantel
    // Square tapering chimney hood: rotate the 4-sided cylinder in the geometry so its faces align with the axes, then flatten it against the wall.
    const hoodGeometry = addGeometry(new THREE.CylinderGeometry(.9, 2.2, 3.6, 4, 1));
    hoodGeometry.rotateY(Math.PI / 4);
    const hood = new THREE.Mesh(hoodGeometry, mats.stone);
    hood.position.set(fx + .1, 5.4, zc); hood.scale.set(.45, 1, 1);
    scene.add(hood);
    for (let i = 0; i < 5; i++) {
      const flame = new THREE.Mesh(addGeometry(new THREE.PlaneGeometry(.5 + random() * .4, .9 + random() * .6)), fireGlow);
      flame.position.set(fx + .1, .8, zc - .8 + i * .4);
      flame.rotation.y = Math.PI / 2 + (random() - .5) * .8;
      scene.add(flame);
    }
    for (const dz of [-.5, .3]) { const log = cylinder(fx + .05, .35, zc + dz, .14, 1.6, mahogany); log.rotation.x = Math.PI / 2; log.rotation.y = .3; }
    // Framed portrait on the east wall beside the fireplace (the chimney hood covers the wall above the mantel).
    box(room.x1 - .08, 4.4, -36.2, .1, 2.7, 3.5, mats.brass);
    kit.mountMural("harley", room.x1 - .16, 4.4, -36.2, 3.2, 2.4, -Math.PI / 2);
    // Desk, chair, lamp and papers. The desk faces the door.
    box(23.4, 1.55, zc, 1.8, .12, 3.8, mahogany);
    for (const dz of [-1.35, 1.35]) box(23.4, .78, zc + dz, 1.6, 1.45, 1, mahogany);
    box(23.9, .9, zc, .1, 1.2, 1.7, mahogany); // modesty panel
    box(25, .95, zc, .8, .12, .9, mahogany); // chair
    box(25.4, 2, zc, .12, 2.1, .9, own(new THREE.MeshStandardMaterial({ color: 0x3a0b10, roughness: .9 })));
    for (const dz of [-.35, .35]) for (const dx of [-.3, .3]) box(25 + dx, .45, zc + dz, .08, .8, .08, mahogany);
    cylinder(23.4, 1.65, zc + 1.2, .16, .05, mats.brass);
    cylinder(23.4, 1.95, zc + 1.2, .03, .6, mats.brass);
    box(23.3, 2.3, zc + 1.2, .5, .18, .32, own(new THREE.MeshStandardMaterial({ color: 0x1d5a35, emissive: 0x2f7a46, emissiveIntensity: .7, roughness: .3 })));
    box(23.3, 2.2, zc + 1.2, .4, .04, .22, warmGlow);
    for (let i = 0; i < 6; i++) {
      const sheet = new THREE.Mesh(addGeometry(new THREE.PlaneGeometry(.42, .58)), paper);
      sheet.rotation.set(-Math.PI / 2, 0, random() * 1.2 - .6);
      sheet.position.set(23 + random() * .7, 1.63 + i * .003, zc - 1.2 + random() * 1.8);
      scene.add(sheet);
    }
    const rugMap = track(rugTexture(31, mobile));
    const rug = plane(6.5, 4.8, own(new THREE.MeshStandardMaterial({ map: rugMap, roughness: 1 })), 6.5);
    rug.rotation.x = -Math.PI / 2; rug.rotation.z = Math.PI / 2;
    rug.position.set(22.6, .14, zc);
    // Bookcases along the south wall.
    const bookcase = unitBatch(1.4, 5.2, .55, mahogany, spines);
    for (let x = room.x0 + 1.2; x < room.x1 - .8; x += 1.42) bookcase(x, 2.72, room.z1 - .35, 0);
    // Iron chandelier with candles.
    const ring = new THREE.Mesh(addGeometry(new THREE.TorusGeometry(1.1, .06, 6, 28)), mats.iron);
    ring.rotation.x = Math.PI / 2; ring.position.set(22, 6.9, zc); scene.add(ring);
    cylinder(22, 7.7, zc, .03, 1.6, mats.iron);
    for (let i = 0; i < 6; i++) {
      const angle = i / 6 * Math.PI * 2;
      cylinder(22 + Math.cos(angle) * 1.1, 7.05, zc + Math.sin(angle) * 1.1, .06, .3, i === 4 ? mats.deadLamp : kit.mats.lampMaterial);
    }
    stains([[18, -36, 2.2, .4]]);
  }

  /* ---------------------------------------------------------------- SPONSORS ROTUNDA (east, north door) */
  {
    const zc = DOOR_NORTH_Z, cx = 28.2, radius = 9.6, height = 9.4, galleryY = 5, lowDoor = 4.6;
    const corridor = { x0: 8.94, x1: cx - radius + .2, z0: zc - 2.2, z1: zc + 2.2, h: 6.8 };
    floor(corridor.x0, corridor.x1, corridor.z0, corridor.z1, wetFloor, 2.2);
    ceiling(corridor.x0, corridor.x1, corridor.z0, corridor.z1, corridor.h, ceilingDark);
    for (const [z, facing] of [[corridor.z0, 1], [corridor.z1, -1]] as const) {
      wall("z", z, corridor.x0, corridor.x1, facing, corridor.h, plaster);
      trimRun("z", z, corridor.x0, corridor.x1, facing, mats.corridorTrim);
      // Barred inspection alcove in each wall.
      box(13.6, 3.2, z + facing * .03, 1.6, 2.2, .04, own(new THREE.MeshStandardMaterial({ color: 0x050706, roughness: 1 })));
      for (let x = 12.9; x <= 14.31; x += .2) bar(x, z + facing * .1, 2.2, 2.1);
    }
    // Ceiling-hung lanterns on short chains; the far one is dead.
    kit.oldLantern(11.2, 5, zc - .9, 0, false);
    kit.oldLantern(16.4, 5, zc + .9, 0, true);
    for (const [x, z] of [[11.2, zc - .9], [16.4, zc + .9]] as const) cylinder(x, 6.3, z, .025, 1, mats.iron);
    // Corridor end wall above the low rotunda door.
    wall("x", corridor.x1, corridor.z0, corridor.z1, -1, corridor.h, plaster, [{ center: zc, width: HALL_DOOR.width, height: lowDoor }]);
    stains([[12, zc + .9, 2.2, .3], [15.5, zc - .7, 1.8, 1.2]]);

    // Floor, drum wall with three openings (west door, north annex, east alcove) and a ribbed dome.
    const floorMap = track(rotundaFloorTexture(mobile));
    const roundFloor = new THREE.Mesh(addGeometry(new THREE.CircleGeometry(radius, mobile ? 40 : 64)), own(new THREE.MeshStandardMaterial({ map: floorMap, roughness: .45, metalness: .08 })));
    roundFloor.rotation.x = -Math.PI / 2; roundFloor.position.set(cx, .125, zc); roundFloor.receiveShadow = !mobile; scene.add(roundFloor);
    // three.js cylinders measure theta from +z toward +x, so west (-x) is 3π/2, north (-z) is π and east (+x) is π/2.
    const gaps = [{ theta: Math.PI * 1.5, width: HALL_DOOR.width, height: lowDoor }, { theta: Math.PI, width: 3.6, height: lowDoor }, { theta: Math.PI / 2, width: 3, height: lowDoor }]
      .map(gap => ({ ...gap, half: Math.asin(gap.width / 2 / radius) }))
      .sort((a, b) => a.theta - b.theta);
    const drumMaterial = own(new THREE.MeshStandardMaterial({
      map: plasterSet.map,
      ...(plasterSet.bump ? { bumpMap: plasterSet.bump, bumpScale: .05 } : {}),
      ...(plasterSet.rough ? { roughnessMap: plasterSet.rough } : { roughness: .9 }),
      side: THREE.BackSide,
    }));
    const drum = (thetaStart: number, thetaLength: number, y0: number, y1: number) => {
      const mesh = new THREE.Mesh(addGeometry(new THREE.CylinderGeometry(radius, radius, y1 - y0, Math.max(4, Math.round(48 * thetaLength / (Math.PI * 2))), 1, true, thetaStart, thetaLength)), drumMaterial);
      mesh.position.set(cx, (y0 + y1) / 2, zc);
      scene.add(mesh);
    };
    for (let i = 0; i < gaps.length; i++) {
      const gap = gaps[i], next = gaps[(i + 1) % gaps.length];
      const start = gap.theta + gap.half;
      const end = next.theta - next.half + (i === gaps.length - 1 ? Math.PI * 2 : 0);
      drum(start, end - start, 0, height);
      drum(gap.theta - gap.half, gap.half * 2, gap.height, height);
    }
    const domeMesh = new THREE.Mesh(addGeometry(new THREE.SphereGeometry(radius, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2)), own(new THREE.MeshStandardMaterial({ color: 0x3a423b, roughness: .95, side: THREE.BackSide })));
    domeMesh.position.set(cx, height, zc); scene.add(domeMesh);
    for (let rib = 0; rib < 12; rib++) {
      const angle = rib / 12 * Math.PI * 2;
      const points = Array.from({ length: 9 }, (_, k) => {
        const polar = k / 8 * (Math.PI / 2 - .14);
        return v(cx + Math.cos(angle) * Math.cos(polar) * (radius - .15), height + Math.sin(polar) * (radius - .15), zc + Math.sin(angle) * Math.cos(polar) * (radius - .15));
      });
      scene.add(new THREE.Mesh(addGeometry(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 20, .13, 6, false)), mats.corridorTrim));
    }
    const ring = new THREE.Mesh(addGeometry(new THREE.TorusGeometry(radius - .1, .2, 6, 64)), mats.corridorTrim);
    ring.rotation.x = Math.PI / 2; ring.position.set(cx, height, zc); scene.add(ring);
    // Oculus: moonlight from the top of the dome down onto the dais.
    const oculus = new THREE.Mesh(addGeometry(new THREE.CircleGeometry(1.3, 32)), own(new THREE.MeshBasicMaterial({ color: 0xb9d3e0, toneMapped: false })));
    oculus.rotation.x = Math.PI / 2; oculus.position.set(cx, height + radius - .35, zc); scene.add(oculus);
    lightShaft(v(cx, height + radius - .4, zc), v(cx, .3, zc), 1.2, 3, moonShaft);

    // One paper card per sponsor for the wall frames.
    const sponsorCards = sponsors.map(sponsor => track(sponsorCardTexture(sponsor.name, sponsor.logo, mobile)));
    const wallCards = sponsorCards.map(map => own(new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: .42, roughness: .7 })));
    const cardPlane = (w: number, h: number) => addGeometry(new THREE.PlaneGeometry(w, h));

    // Lower tier: panelled wainscot with a framed sponsor card in every bay. Upper gallery keeps its shelves.
    const upperCase = unitBatch(1.75, height - galleryY - 1, .6, mahogany, spines);
    const step = 2 * Math.asin(.9 / (radius - .35));
    const wallCard = cardPlane(1.44, .9);
    const bays: number[] = [];
    for (let theta = 0; theta < Math.PI * 2 - step / 2; theta += step) {
      const x = cx + Math.sin(theta) * (radius - .35), z = zc + Math.cos(theta) * (radius - .35);
      const blocked = gaps.some(gap => Math.abs(Math.atan2(Math.sin(theta - gap.theta), Math.cos(theta - gap.theta))) < gap.half + step * .5);
      // Units face the center: their local +z must point inward, i.e. rotate by theta + π.
      if (!blocked) bays.push(theta);
      upperCase(x, galleryY + .25 + (height - galleryY - 1) / 2, z, theta + Math.PI);
    }
    // Sponsors run in list order from the east wall (the arrival view) towards the right, the way scrolling turns the camera.
    const rightOfEast = (theta: number) => ((Math.PI / 2 - theta) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    [...bays].sort((a, b) => rightOfEast(a) - rightOfEast(b)).forEach((theta, rank) => {
      const at = (inset: number, y: number) => v(cx + Math.sin(theta) * (radius - inset), y, zc + Math.cos(theta) * (radius - inset));
      const turn = theta + Math.PI;
      const wainscot = box(0, 0, 0, 1.72, 1.5, .16, mahogany); wainscot.position.copy(at(.25, .87)); wainscot.rotation.y = turn;
      const frame = box(0, 0, 0, 1.6, 1.06, .08, mahogany); frame.position.copy(at(.25, 2.55)); frame.rotation.y = turn;
      const rail = box(0, 0, 0, 1.72, .08, .2, mats.brass); rail.position.copy(at(.25, 1.66)); rail.rotation.y = turn;
      const card = new THREE.Mesh(wallCard, wallCards[rank % wallCards.length]);
      card.position.copy(at(.3, 2.55)); card.rotation.y = turn; scene.add(card);
      // Hover and click targets: the scene reads the sponsor (and its url) from this index.
      card.userData.sponsorIndex = rank % wallCards.length;
      sponsorMeshes.push(card);
    });
    const gallery = new THREE.Mesh(addGeometry(new THREE.RingGeometry(radius - 1.6, radius - .05, 64)), own(new THREE.MeshStandardMaterial({ map: mahoganyMap, roughness: .6, side: THREE.DoubleSide })));
    gallery.rotation.x = -Math.PI / 2; gallery.position.set(cx, galleryY, zc); scene.add(gallery);
    const edge = new THREE.Mesh(addGeometry(new THREE.CylinderGeometry(radius - 1.6, radius - 1.6, .3, 64, 1, true)), mahogany);
    edge.position.set(cx, galleryY - .15, zc); scene.add(edge);
    const rail = new THREE.Mesh(addGeometry(new THREE.TorusGeometry(radius - 1.6, .05, 6, 72)), mats.brass);
    rail.rotation.x = Math.PI / 2; rail.position.set(cx, galleryY + 1.05, zc); scene.add(rail);
    for (let i = 0; i < 64; i++) {
      const angle = i / 64 * Math.PI * 2;
      bar(cx + Math.sin(angle) * (radius - 1.6), zc + Math.cos(angle) * (radius - 1.6), 1, galleryY + .02);
    }
    // Stone dais at the centre, where the visitor stands and turns.
    for (const [y, top, bottom, h] of [[.3, 3.3, 3.4, .36], [.55, 2.7, 2.8, .2]] as const) {
      const disc = new THREE.Mesh(addGeometry(new THREE.CylinderGeometry(top, bottom, h, 48)), mats.stone);
      disc.position.set(cx, y, zc);
      disc.receiveShadow = true;
      scene.add(disc);
    }
    // North annex (storage) and east alcove (study nook).
    const annex = { x0: cx - 2.4, x1: cx + 2.4, z0: zc - radius - 5.4, z1: zc - radius + .3, h: lowDoor };
    floor(annex.x0, annex.x1, annex.z0, annex.z1, darkFloor, 2);
    ceiling(annex.x0, annex.x1, annex.z0, annex.z1, annex.h, ceilingDark);
    wall("z", annex.z0, annex.x0, annex.x1, 1, annex.h, plasterGreen);
    wall("x", annex.x0, annex.z0, annex.z1, 1, annex.h, plasterGreen);
    wall("x", annex.x1, annex.z0, annex.z1, -1, annex.h, plasterGreen);
    const annexCase = unitBatch(1.3, 3.6, .8, cabinetSide, drawers);
    for (const x of [annex.x0 + .8, annex.x0 + 2.15, annex.x1 - .8]) annexCase(x, 1.92, annex.z0 + .5, 0);
    for (let i = 0; i < 8; i++) folder(annex.x0 + 1 + random() * 3, .14, annex.z0 + 1.6 + random() * 2, random() * 3);
    const alcove = { x0: cx + radius - .3, x1: cx + radius + 3, z0: zc - 1.6, z1: zc + 1.6, h: lowDoor };
    floor(alcove.x0, alcove.x1, alcove.z0, alcove.z1, mahogany, 1.6);
    ceiling(alcove.x0, alcove.x1, alcove.z0, alcove.z1, alcove.h, mahogany);
    wall("x", alcove.x1, alcove.z0, alcove.z1, -1, alcove.h, plasterGreen);
    wall("z", alcove.z0, alcove.x0, alcove.x1, 1, alcove.h, plasterGreen);
    wall("z", alcove.z1, alcove.x0, alcove.x1, -1, alcove.h, plasterGreen);
    box(alcove.x1 - .6, 1.25, zc, .9, .1, 1.8, mahogany);
    box(alcove.x1 - .6, .62, zc, .8, 1.15, .1, mahogany);
    box(alcove.x1 - .45, 1.6, zc - .5, .2, .5, .2, warmGlow);
    plaque("SPONSORS", v(corridor.x1 - .1, 5.3, zc), -Math.PI / 2, 2.4);
    rubbleAlong(cx - 6, zc + 7, cx + 6, zc + 6.5, 10);
  }

  /* ---------------------------------------------------------------- commit instanced batches */
  const instanced: THREE.InstancedMesh[] = [];
  const commit = (geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], matrices: THREE.Matrix4[], castShadow = false) => {
    if (!matrices.length) return;
    const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = !mobile;
    mesh.computeBoundingSphere();
    scene.add(mesh);
    instanced.push(mesh);
  };
  // Bars use plain dark iron: a texture would stretch with each bar's height scale.
  commit(addGeometry(new THREE.CylinderGeometry(.045, .045, 1, 6)), mats.iron, barMatrices, !mobile);
  commit(addGeometry(new THREE.IcosahedronGeometry(.16, 0)), mats.corridorTrim, rubbleMatrices);
  commit(addGeometry(new THREE.BoxGeometry(.34, .02, .44)), paper, folderMatrices);
  // BoxGeometry face order: +x, -x, +y, -y, +z, -z. Fronts (±z) carry the drawer or spine texture.
  for (const batch of unitBatches) commit(batch.geometry, [batch.side, batch.side, batch.side, batch.side, batch.front, batch.front], batch.matrices, !mobile);

  /* ---------------------------------------------------------------- shared wing light pool */
  const pool = Array.from({ length: mobile ? 2 : 3 }, () => {
    const light = new THREE.PointLight(0xffffff, 0, 10, 2);
    scene.add(light);
    return light;
  });
  let active: RoomId | null = null;
  let presets: LightPreset[] = [];

  /** Moves the pooled lights into a wing (or switches them off for the hall). */
  const setActive = (id: WingId) => {
    if (id === "hall" || id === active) return;
    active = id;
    presets = WING_LIGHTS[id].slice(0, pool.length);
    pool.forEach((light, index) => {
      const preset = presets[index];
      light.intensity = preset ? preset.intensity : 0;
      if (!preset) return;
      light.position.set(...preset.position);
      light.color.setHex(preset.color);
      light.distance = preset.distance;
    });
  };

  /** Flicker: fire breathes, fluorescent tubes buzz with occasional drop-outs. Call each frame while inside a wing. */
  const animate = (time: number) => {
    const t = time / 1000;
    presets.forEach((preset, index) => {
      const light = pool[index];
      if (preset.mode === "fire") light.intensity = preset.intensity * (.8 + .12 * Math.sin(t * 9.1 + index) + .08 * Math.sin(t * 23.7 + index * 2));
      else if (preset.mode === "buzz") {
        const dropout = Math.sin(t * 1.3 + index * 4) * Math.sin(t * 7.1 + index) > .9;
        light.intensity = preset.intensity * (dropout ? .18 : .95 + .05 * Math.sin(t * 120));
      }
    });
    tubeGlow.emissiveIntensity = Math.sin(t * 1.3) * Math.sin(t * 7.1) > .9 ? .3 : 1.6;
    fireGlow.opacity = .7 + .25 * Math.sin(t * 11) * Math.sin(t * 4.3);
  };

  return {
    setActive,
    animate,
    sponsorMeshes,
    dispose: () => {
      textures.forEach(texture => texture.dispose());
      instanced.forEach(mesh => mesh.dispose());
      pool.forEach(light => light.dispose());
    },
  };
}
