import * as THREE from "three";
import { DOOR_NORTH_Z, HALL_DOOR, type WingId } from "./wings";
import {
  bookSpineTexture, drawerTexture, gothicWindowTexture, labelTexture, mahoganyTexture, plasterSurface,
  flameTexture, rotundaFloorTexture, rustIronSurface, seeded, shaftTexture, sponsorCardTexture,
  wetTileSurface, type SurfaceSet,
} from "./asylumTextures";
import { sponsors, sponsorLogosVisible } from "../data/sponsors";
import { buildArchiveExhibit } from "./archiveExhibit";
import { createRoomOcclusion } from "./ambientOcclusion";
import { FEATURES } from "./features";
import type { Beams } from "./lightBeams";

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
  /** The soft beam material, when that feature is on. */
  beams?: Beams | null;
};

export type RoomId = Exclude<WingId, "hall">;

/** Camera route into a wing. `path[0]` is the hall centerline at the wing's door; the last point is the viewing spot. */
export type WingRoute = { path: THREE.Vector3[]; look: THREE.Vector3 };

type LightPreset = { position: [number, number, number]; color: number; intensity: number; distance: number; mode: "steady" | "fire" | "buzz" };

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Camera routes. Every point keeps at least 1.2 m from walls and stays under door heads. */
export const WING_ROUTES: Record<RoomId, WingRoute> = {
  archive: { path: [v(0, 4, DOOR_NORTH_Z), v(-6, 4, DOOR_NORTH_Z), v(-11, 4, DOOR_NORTH_Z), v(-15.6, 4.3, DOOR_NORTH_Z), v(-17.2, 4.6, DOOR_NORTH_Z)], look: v(-35, 3.2, DOOR_NORTH_Z) },
  // Ends at the centre of the dome, where scrolling turns the view around the sponsor walls (see ROTUNDA_SPIN).
  // It looks just right of the east alcove, at the first sponsor bay, so the arrival view opens on a logo.
  rotunda: { path: [v(0, 4, DOOR_NORTH_Z), v(6, 4, DOOR_NORTH_Z), v(12, 3.9, DOOR_NORTH_Z), v(17.4, 3.9, DOOR_NORTH_Z), v(21.5, 3.9, DOOR_NORTH_Z), v(28.2, 3.9, DOOR_NORTH_Z)], look: v(37.6, 3.1, DOOR_NORTH_Z + 3.5) },
};

/** Scroll distance, in viewport heights, for one full turn of the rotunda view. */
export const ROTUNDA_SPIN = { viewportsPerTurn: 2.5 };

/** Lights moved into the wing being visited. One small pool serves every wing, so the shader light count never changes. */
const WING_LIGHTS: Record<RoomId, LightPreset[]> = {
  // Warm pool from the two pendant lamps over the table, cool moonlight from the north window, and a low
  // warm wash from the footlights onto the curtains (phones get the first two).
  archive: [
    { position: [-26.2, 5.6, -89], color: 0xf0c98e, intensity: 10, distance: 15, mode: "steady" },
    { position: [-25, 7, -97.5], color: 0x86a9c4, intensity: 6, distance: 16, mode: "steady" },
    { position: [-31.6, 2, -89], color: 0xffb877, intensity: 3, distance: 7.5, mode: "steady" },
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
  let archiveExhibit: ReturnType<typeof buildArchiveExhibit> | undefined;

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
  const paper = own(new THREE.MeshStandardMaterial({ color: 0xc6b58c, roughness: .9, side: THREE.DoubleSide }));
  const warmGlow = own(new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffa94d, emissiveIntensity: 1.4, roughness: .4 }));
  if (FEATURES.emissiveLights) warmGlow.emissiveIntensity = 2.3;
  // The pendant lamps get their own copy, because their brightness follows the light each one stands for.
  const pendantGlow = FEATURES.emissiveLights ? own(warmGlow.clone()) : warmGlow;
  const pendantBase = pendantGlow.emissiveIntensity;
  const flameMap = track(flameTexture());
  const fireGlow = own(new THREE.MeshBasicMaterial({ map: flameMap, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  const windowMap = track(gothicWindowTexture(mobile));
  const windowGlass = own(new THREE.MeshBasicMaterial({ map: windowMap, toneMapped: false }));
  const shaftMap = track(shaftTexture());
  const shaftMaterial = (color: number, opacity: number) => kit.beams ? kit.beams.material(color, opacity * 2) : own(new THREE.MeshBasicMaterial({
    map: shaftMap, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false,
  }));
  const moonShaft = shaftMaterial(0x9fc3d8, mobile ? .1 : .14);
  const cellShaft = shaftMaterial(0xbfe6c8, mobile ? .07 : .1);

  /* ---------------------------------------------------------------- geometry helpers */
  const addGeometry = <T extends THREE.BufferGeometry>(geometry: T) => { geometries.push(geometry); return geometry; };

  const occlusion = FEATURES.ambientOcclusion && !mobile ? createRoomOcclusion() : null;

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
  const wall = (axis: "x" | "z", at: number, from: number, to: number, facing: 1 | -1, height: number, material: THREE.Material, doors: Door[] = [], occluded = true) => {
    const low = Math.min(from, to), high = Math.max(from, to);
    const piece = (a: number, b: number, y0: number, y1: number) => {
      if (b - a < 1e-3 || y1 - y0 < 1e-3) return;
      const mesh = plane(b - a, y1 - y0, material);
      // Local +x runs along the wall for a +z or -x facing wall, and against it for the other two.
      const share = [(a - low) / (high - low), (b - low) / (high - low)];
      const forward = axis === "x" ? facing === -1 : facing === 1;
      if (occluded) occlusion?.apply(mesh, high - low, height, { u0: forward ? share[0] : 1 - share[1], u1: forward ? share[1] : 1 - share[0], v0: y0 / height, v1: y1 / height });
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
    occlusion?.apply(mesh, Math.abs(x1 - x0), Math.abs(z1 - z0));
    return mesh;
  };
  const ceiling = (x0: number, x1: number, z0: number, z1: number, height: number, material: THREE.Material) => {
    const mesh = plane(Math.abs(x1 - x0), Math.abs(z1 - z0), material, 4);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set((x0 + x1) / 2, height, (z0 + z1) / 2);
    occlusion?.apply(mesh, Math.abs(x1 - x0), Math.abs(z1 - z0));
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
    folderMatrices.push(new THREE.Matrix4().compose(v(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, angle, 0)), v(1, 1 + (folderMatrices.length * 7 % 4) * .4, 1)));
  /** Manila, buff, faded green and faded red folder stock, picked by index. */
  const folderTints = [0xffffff, 0xe9dcc0, 0xc8d3b5, 0xe7c3ae, 0xf4ead2].map(hex => new THREE.Color(hex));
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
  const hallDoors: [number, number, string][] = [[-1, DOOR_NORTH_Z, "RECORDS"], [1, DOOR_NORTH_Z, "SPONSORS"]];
  for (const [side, z, name] of hallDoors) {
    // Deep jambs close the reveal between the hall face (±8.43) and the wing side of the wall (±8.94).
    doorFrame("x", side * 8.6, z, HALL_DOOR.width, HALL_DOOR.height, side === -1 ? 1 : -1, mats.corridorTrim, .9);
    // Wing-side back of the hall wall above the doorway (each wing's own walls take over beyond ±2.4).
    wall("x", side * 8.94, z - 2.4, z + 2.4, side === -1 ? -1 : 1, 9.2, plaster, [{ center: z, width: HALL_DOOR.width, height: HALL_DOOR.height }], false);
    plaque(name, v(side * 8.38, 8.75, z), side === -1 ? Math.PI / 2 : -Math.PI / 2, 2.4);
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
    wall("x", room.x0, room.z0, room.z1, 1, room.h, mats.stone);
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
    wall("z", room.z0, -26.7, -23.3, 1, 2.2, plaster, [], false);
    // The gap above the window: fill from 9.0 to the ceiling with plaster.
    { const top = plane(3.4, 1, plaster); top.position.set(-25, 9.5, room.z0); }
    lightShaft(v(-25, 6, room.z0 + .2), v(-25, .2, -90.5), 1.9, 3.2, moonShaft, kit.beams ? 32 : 4);
    // Keep storage on the perimeter. The two inner banks obscured the memory wall.
    const cabinet = unitBatch(1.3, 4.6, .9, cabinetSide, drawers);
    for (const z of [-80.9, -97.1]) {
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
    for (const [x, lampZ] of [[-26.6, zc - 5.8], [-26.6, zc + 5.8]] as const) {
      cylinder(x, 8.65, lampZ, .02, 2.5, mats.iron);
      const shade = new THREE.Mesh(addGeometry(new THREE.ConeGeometry(.55, .4, 16, 1, true)), own(new THREE.MeshStandardMaterial({ color: 0x1f4a2c, roughness: .5, metalness: .3, side: THREE.DoubleSide })));
      shade.position.set(x, 7.2, lampZ);
      scene.add(shade);
      box(x, 7.02, lampZ, .18, .18, .18, pendantGlow);
      lightShaft(v(x, 7, lampZ), v(x, 1.6, lampZ), .45, 1.3, cellShaft);
    }
    // Stone pilasters frame the projection wall, just like the hall doorways.
    for (const side of [-1, 1]) {
      const z = zc + side * 8.5;
      box(-35.35, 4.65, z, 1.05, 9.3, .85, mats.stone);
      box(-35.2, .45, z, 1.35, .9, 1.2, mats.corridorTrim);
      box(-35.2, 8.85, z, 1.35, .5, 1.2, mats.corridorTrim);
      kit.oldLantern(-34.75, 4.4, z, Math.PI / 2, false);
    }
    box(-35.4, 9.45, zc, 1.15, .45, 20.8, mats.corridorTrim);
    // The memory exhibition is assembled only on first entry to this room.
    stains([[-19, -82.5, 2.4, .2], [-31, -88, 3, 1.1]]);
    rubbleAlong(-35.4, -79, -35.4, -99, 12);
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
    const sponsorCards = sponsors.map(sponsor => track(sponsorCardTexture(sponsor.name, sponsorLogosVisible ? sponsor.logo : "", mobile)));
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
  const commit = (geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], matrices: THREE.Matrix4[], castShadow = false, tints?: THREE.Color[]) => {
    if (!matrices.length) return;
    const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
    if (tints) matrices.forEach((_, index) => mesh.setColorAt(index, tints[index * 3 % tints.length]));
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
  commit(addGeometry(new THREE.BoxGeometry(.34, .02, .44)), paper, folderMatrices, false, folderTints);
  // BoxGeometry face order: +x, -x, +y, -y, +z, -z. Fronts (±z) carry the drawer or spine texture.
  for (const batch of unitBatches) commit(batch.geometry, [batch.side, batch.side, batch.side, batch.side, batch.front, batch.front], batch.matrices, !mobile);

  /* ---------------------------------------------------------------- shared wing light pool */
  const pool = Array.from({ length: mobile ? 2 : 3 }, () => {
    const light = new THREE.PointLight(0xffffff, 0, 10, 2);
    scene.add(light);
    return light;
  });
  let active: RoomId | null = null;
  let visible = false;
  let presets: LightPreset[] = [];

  /** Builds the archive cinema (inactive) if it does not exist yet. Safe to call repeatedly. */
  const prepare = () => {
    if (!archiveExhibit) archiveExhibit = buildArchiveExhibit(scene, mobile);
  };

  /** Moves the pooled lights into a wing (or switches them off for the hall). */
  const setActive = (id: WingId) => {
    if (id === "hall") {
      active = null; presets = []; pool.forEach(light => { light.intensity = 0; });
      archiveExhibit?.setActive(false);
      return;
    }
    if (id === active) return;
    if (id === "archive") prepare();
    active = id;
    archiveExhibit?.setActive(visible && id === "archive");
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
    if (active === "archive") archiveExhibit?.update(time);
    const t = time / 1000;
    presets.forEach((preset, index) => {
      const light = pool[index];
      if (preset.mode === "fire") light.intensity = preset.intensity * (.8 + .12 * Math.sin(t * 9.1 + index) + .08 * Math.sin(t * 23.7 + index * 2));
      else if (preset.mode === "buzz") {
        const dropout = Math.sin(t * 1.3 + index * 4) * Math.sin(t * 7.1 + index) > .9;
        light.intensity = preset.intensity * (dropout ? .18 : .95 + .05 * Math.sin(t * 120));
      }
    });
    // The first archive light is the pool under the pendant lamps: they dim and flare with it.
    if (FEATURES.emissiveLights && active === "archive" && presets[0]) pendantGlow.emissiveIntensity = pendantBase * pool[0].intensity / presets[0].intensity;
    fireGlow.opacity = .7 + .25 * Math.sin(t * 11) * Math.sin(t * 4.3);
  };

  return {
    setActive,
    prepare,
    glowMaterials: [...new Set([warmGlow, pendantGlow])],
    setVisible: (value: boolean) => {
      visible = value;
      archiveExhibit?.setActive(visible && active === "archive");
    },
    animate,
    sponsorMeshes,
    /** The hidden Joker card in the archive, once the room has been built. */
    secretCard: () => archiveExhibit?.secretCard,
    dispose: () => {
      archiveExhibit?.dispose();
      occlusion?.dispose();
      textures.forEach(texture => texture.dispose());
      instanced.forEach(mesh => mesh.dispose());
      pool.forEach(light => light.dispose());
    },
  };
}
