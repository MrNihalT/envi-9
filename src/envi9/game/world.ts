import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CARS, FIGURES, PALETTE, GAME_CONFIG, WAVES, streetZ, type CarSpec, type CarStyle, type EnemyKind } from "./config";
import type { Quality } from "./quality";
import * as paint from "./textures";
import { createCharacterShop, type FaceRig } from "./characters";
import { createPaintKit } from "./painterly/kit";
import { createFuser, type Piece } from "./fuse";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/**
 * The game's stage: a Gotham backstreet built from procedural geometry. Cars and the street use physically
 * based materials that reflect a small baked neon environment; characters keep toon shading so they read as
 * comic figures. Everything gets an ink outline (an inverted hull of constant thickness).
 *
 * Static parts are merged after construction: each street block is one opaque and one transparent draw, and each
 * enemy is one skinned draw (see fuse.ts).
 * Everything created here is tracked so dispose() can release it.
 */

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export type EnemyRig = {
  kind: EnemyKind;
  root: THREE.Group;
  /** Moves between hidden and exposed poses. */
  body: THREE.Group;
  /** Turns and tilts on its own, so the head can lag and look around. */
  head: THREE.Group;
  hitbox: THREE.Mesh;
  /** A second, leg-height hitbox: a first shot there wounds instead of dropping them (engine.ts). */
  legbox: THREE.Mesh;
  /** Hitbox size for perfect-shot checks. */
  box: { width: number; height: number; centerY: number };
  alert: THREE.Sprite;
  armL?: THREE.Object3D;
  armR?: THREE.Object3D;
  /** The officer's sidearm group in the right hand (police only); a gun model replaces the built-in one. */
  gun?: THREE.Group;
  /** Bends at the waist: leads the rise, crouches to duck, whips back when hit. */
  spine: THREE.Group;
  /** Brows, upper lids and mouth for expressions. */
  face: FaceRig;
  flash: THREE.MeshBasicMaterial[];
  /** The hit flash's shell; hidden (and not drawn) unless a flash is showing. */
  glow: THREE.Mesh;
};

/**
 * Street scenery the player can shoot to pieces for fun: hanging banners, shop shutters and the neon marquee. Each
 * has an invisible hit box that is not a collider (it never blocks enemies or cover), and a hinge that the street
 * animates: banners sway and then tear loose, shutters jolt and then crash down into the kerb, the neon shorts out.
 */
export type Decor = {
  kind: "banner" | "shutter" | "neon";
  hinge: THREE.Group;
  proxy: THREE.Mesh;
  capacity: number;
  hp: number;
  /** Sway angle and speed (radians, radians per second). */
  swing: number;
  swingV: number;
  /** Milliseconds since it broke; -1 while intact. */
  fallT: number;
  /** Where the banner's top sits above the ground, for its fall. */
  drop: number;
};
const DECOR_HITS = { banner: 2, shutter: 4, neon: 3 } as const;

/** Where the gun models' grips sit in the shoulder joint's frame: in the Joker's right hand. */
export const GUN_GRIP = { y: -0.03, z: -0.88 };

export type JokerRig = {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  shoulder: THREE.Group;
  /** The toy revolver, which slides back on recoil. */
  gun: THREE.Group;
  leftArm: THREE.Group;
  muzzle: THREE.Object3D;
  /** The shotgun (hidden until selected) and its muzzle. */
  shotgun: THREE.Group;
  burst: THREE.Group;
  burstMuzzle: THREE.Object3D;
  shotgunMuzzle: THREE.Object3D;
  sniper: THREE.Group;
  sniperMuzzle: THREE.Object3D;
  launcher: THREE.Group;
  launcherMuzzle: THREE.Object3D;
  flag: THREE.Mesh;
  /** Coat tails, hinged at the waist. */
  tails: THREE.Group;
};

export type CarRig = { spec: CarSpec; group: THREE.Group; solids: THREE.Mesh[] };



/** Car side profiles. Heights stay close to the old boxes so cover and spawn heights are unchanged. */
const STYLES: Record<CarStyle, { nose: number; hood: number; belt: number; tail: number; roof: number; cabRear: number; roofRear: number; roofFront: number; cabFront: number; seams: number[] }> = {
  sedan: { nose: .98, hood: 1.13, belt: 1.24, tail: 1.18, roof: 1.92, cabRear: -.31, roofRear: -.19, roofFront: .07, cabFront: .21, seams: [.4, .62] },
  hatch: { nose: .98, hood: 1.12, belt: 1.24, tail: 1.22, roof: 1.92, cabRear: -.45, roofRear: -.41, roofFront: .05, cabFront: .2, seams: [.33, .58] },
  coupe: { nose: .92, hood: 1.08, belt: 1.2, tail: 1.16, roof: 1.88, cabRear: -.3, roofRear: -.11, roofFront: .03, cabFront: .17, seams: [.52] },
  van: { nose: 1.02, hood: 1.2, belt: 1.26, tail: 1.26, roof: 1.96, cabRear: -.49, roofRear: -.48, roofFront: .2, cabFront: .3, seams: [.3, .6] },
};

export function buildWorld(scene: THREE.Scene, renderer: THREE.WebGLRenderer, quality: Quality) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const keepG = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.add(g);
    return g;
  };
  const keepM = <T extends THREE.Material>(m: T) => {
    materials.add(m);
    return m;
  };
  const keepT = <T extends THREE.Texture>(t: T) => {
    textures.add(t);
    return t;
  };
  const seg = quality.segments;
  const anisotropy = Math.min(quality.tier === "high" ? 8 : 4, renderer.capabilities.getMaxAnisotropy());

  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  /** Wraps a canvas: colour maps are sRGB, data maps (roughness, masks) stay linear. */
  const tex = (canvas: HTMLCanvasElement, options: { color?: boolean; repeat?: [number, number]; wrap?: boolean } = {}) => {
    const t = keepT(new THREE.CanvasTexture(canvas));
    t.colorSpace = options.color === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    t.anisotropy = anisotropy;
    if (options.wrap !== false) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (options.repeat) t.repeat.set(...options.repeat);
    return t;
  };

  /* ---------------------------------------------------------------- materials */
  const ramp = keepT(
    new THREE.DataTexture(
      new Uint8Array([58, 58, 58, 255, 118, 118, 118, 255, 188, 188, 188, 255, 255, 255, 255, 255]),
      4,
      1,
      THREE.RGBAFormat,
    ),
  );
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  const toonCache = new Map<string, THREE.MeshToonMaterial>();
  const toon = (color: number, emissive = 0, map?: THREE.Texture) => {
    const key = `${color}-${emissive}-${map?.id ?? ""}`;
    let material = toonCache.get(key);
    if (!material) {
      material = keepM(
        new THREE.MeshToonMaterial({ color, gradientMap: ramp, emissive, emissiveIntensity: emissive ? 0.9 : 0, ...(map ? { map } : {}) }),
      );
      toonCache.set(key, material);
    }
    return material;
  };
  const pbr = (params: THREE.MeshStandardMaterialParameters) => keepM(new THREE.MeshStandardMaterial(params));
  const inkMaterial = keepM(new THREE.MeshBasicMaterial({ color: PALETTE.ink, side: THREE.BackSide }));
  const inkThickness = quality.tier === "low" ? 0.032 : 0.038;

  // Shared primitive geometry, scaled per part. Bounding sizes are used to keep outlines an even thickness.
  const box = keepG(new THREE.BoxGeometry(1, 1, 1));
  const ball = keepG(new THREE.SphereGeometry(0.5, seg, Math.round(seg * 0.7)));
  const can = keepG(new THREE.CylinderGeometry(0.5, 0.5, 1, seg));
  const cone = keepG(new THREE.ConeGeometry(0.5, 1, Math.max(8, seg - 6)));
  const plane = keepG(new THREE.PlaneGeometry(1, 1));
  const rounded = keepG(new RoundedBoxGeometry(1, 1, 1, 2, 0.25));
  const sizeOf = (g: THREE.BufferGeometry) => {
    if (!g.boundingBox) g.computeBoundingBox();
    return g.boundingBox!.getSize(new THREE.Vector3());
  };

  /** Adds an inverted-hull outline whose thickness is the same on every axis, whatever the part's scale. */
  const outline = (mesh: THREE.Mesh, thickness = inkThickness) => {
    const size = sizeOf(mesh.geometry).multiply(mesh.scale);
    const ink = new THREE.Mesh(mesh.geometry, inkMaterial);
    ink.scale.set(
      1 + (2 * thickness) / Math.max(size.x, 1e-3),
      1 + (2 * thickness) / Math.max(size.y, 1e-3),
      1 + (2 * thickness) / Math.max(size.z, 1e-3),
    );
    ink.raycast = () => {};
    mesh.add(ink);
    return mesh;
  };
  /** A part with an optional ink outline. */
  const part = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    color: number | THREE.Material,
    position: THREE.Vector3,
    scale: THREE.Vector3,
    rotation = new THREE.Euler(),
    ink: boolean | number = true,
  ) => {
    const material = typeof color === "number" ? toon(color) : color;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    mesh.scale.copy(scale);
    mesh.rotation.copy(rotation);
    parent.add(mesh);
    // Bolts, bulbs and stripes: left out once the block is far down the street.
    mesh.userData.small = sizeOf(geometry).multiply(scale).length() < 0.42;
    if (ink) outline(mesh, typeof ink === "number" ? ink : inkThickness);
    return mesh;
  };
  /** Re-centres a geometry on its bounding box (so outlines scale about the middle); returns the old centre. */
  const centre = (g: THREE.BufferGeometry) => {
    g.computeBoundingBox();
    const c = g.boundingBox!.getCenter(new THREE.Vector3());
    g.translate(-c.x, -c.y, -c.z);
    g.computeBoundingBox();
    return c;
  };

  /**
   * Bakes every mesh that belongs directly to `group` (not to a nested group) into one mesh per material,
   * in the group's local space. Nested groups are baked the same way, so animated joints still move.
   * Meshes flagged `userData.keep` (hitboxes, colliders, the pop-out flag) are left alone.
   */
  const bake = (group: THREE.Object3D, shadows: { cast: boolean; receive: boolean }) => {
    group.updateMatrixWorld(true);
    const inverse = new THREE.Matrix4().copy(group.matrixWorld).invert();
    const buckets = new Map<string, { material: THREE.Material; small: boolean; list: THREE.BufferGeometry[] }>();
    const nested: THREE.Object3D[] = [];
    const remove: THREE.Object3D[] = [];
    const visit = (object: THREE.Object3D, top: boolean) => {
      for (const child of object.children) {
        if ((child as THREE.Group).isGroup || child.userData.keep || !(child as THREE.Mesh).isMesh) {
          if (top) nested.push(child);
          continue;
        }
        const mesh = child as THREE.Mesh;
        const source = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        // Vertex colours only survive into materials that use them (the characters' shared tinted paint).
        const keepColor = !!(mesh.material as THREE.Material & { vertexColors?: boolean }).vertexColors;
        for (const name of Object.keys(source.attributes))
          if (name !== "position" && name !== "normal" && name !== "uv" && !(keepColor && name === "color")) source.deleteAttribute(name);
        if (!source.attributes.uv)
          source.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(source.attributes.position.count * 2), 2));
        source.clearGroups();
        source.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld));
        const material = mesh.material as THREE.Material;
        const small = !!mesh.userData.small, key = material.uuid + small;
        if (!buckets.has(key)) buckets.set(key, { material, small, list: [] });
        buckets.get(key)!.list.push(source);
        if (top) remove.push(mesh);
        visit(mesh, false);
      }
    };
    visit(group, true);
    remove.forEach((mesh) => group.remove(mesh));
    for (const { material, small, list } of buckets.values()) {
      const merged = keepG(mergeGeometries(list, false)!);
      list.forEach((g) => g.dispose());
      const mesh = new THREE.Mesh(merged, material);
      mesh.userData.small = small;
      const transparent = (material as THREE.Material).transparent;
      mesh.castShadow = shadows.cast && material !== inkMaterial && !material.userData.noShadow && !transparent;
      mesh.receiveShadow = shadows.receive && !transparent;
      if (transparent) mesh.renderOrder = 1;
      group.add(mesh);
    }
    nested.forEach((child) => {
      if ((child as THREE.Group).isGroup) bake(child, shadows);
    });
  };

  /** Characters' shadow tint and rim: shadows lean violet and rims pick up the signs' lavender. */
  const CAST_LIGHT = { shade: 0xc4b4ff, rim: 0xc99cff };
  const fuser = createFuser({ tier: quality.tier, anisotropy, figure: { map: quality.tier === "low" ? 256 : 512, ...CAST_LIGHT } });
  /** Takes the plain meshes under `root` out of the scene, ready to fuse in its local space. */
  const harvest = (root: THREE.Object3D, part = -1): Piece[] => {
    root.updateMatrixWorld(true);
    const inverse = root.matrixWorld.clone().invert();
    const found: Piece[] = [];
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || mesh.userData.keep || (mesh.material as THREE.MeshBasicMaterial).fog === false) return;
      found.push({ mesh, matrix: inverse.clone().multiply(mesh.matrixWorld), part });
    });
    found.forEach(({ mesh }) => mesh.removeFromParent());
    return found;
  };
  /** Adds the fused opaque and transparent meshes for `pieces` to `root`. */
  const fuseInto = (root: THREE.Object3D, pieces: Piece[]) => {
    const kindOf = ({ mesh }: Piece) => {
      const material = mesh.material as THREE.Material;
      return material.transparent ? "clear" : material.alphaTest ? "cutout" : "solid";
    };
    return (["solid", "cutout", "clear"] as const).flatMap((kind) => {
      const some = pieces.filter((piece) => kindOf(piece) === kind);
      if (!some.length) return [];
      const batch = fuser.fuseStreet(some, kind);
      batch.mesh.receiveShadow = quality.shadows && kind !== "clear";
      root.add(batch.mesh);
      return [batch];
    });
  };

  /* ---------------------------------------------------------------- textures */
  const blobTexture = tex(paint.radial(128, 0.85, 0), { wrap: false });
  const glowTexture = tex(paint.radial(128, 1, 0), { wrap: false });
  const streakTexture = tex(paint.streak(random), { wrap: false });
  const flagTexture = tex(paint.label("BANG!", "#f5f5f5", "#e3102b"), { wrap: false });
  const alertTexture = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f5f5f5";
    g.strokeStyle = "#0d0d0d";
    g.lineWidth = 9;
    g.beginPath();
    g.arc(64, 64, 52, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#e3102b";
    g.font = "400 90px Bangers, Impact, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("!", 64, 70);
    return tex(c, { wrap: false });
  })();
  const blobMaterial = keepM(
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      map: blobTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  const glowMaterial = (color: number | string, opacity: number) =>
    keepM(
      new THREE.MeshBasicMaterial({
        color,
        map: glowTexture,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    );

  /** A soft contact shadow lying on the street. */
  const blob = (parent: THREE.Object3D, x: number, z: number, w: number, d: number, y = 0.02) => {
    const mesh = new THREE.Mesh(plane, blobMaterial);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.scale.set(w, d, 1);
    parent.add(mesh);
    return mesh;
  };

  /* ---------------------------------------------------------------- sky, fog, environment, lights */
  const skyTexture = tex(paint.sky(), { wrap: false });
  scene.background = skyTexture;
  scene.fog = new THREE.Fog(0x372043, 12, 38);

  // A tiny baked "neon night" for reflections: violet sky, green and purple signs, a warm street lamp.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0d0716);
  const envDisposables: { dispose(): void }[] = [];
  const envPanel = (color: number, power: number, position: THREE.Vector3, w: number, h: number) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
    const geometry = new THREE.PlaneGeometry(w, h);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    mesh.lookAt(0, 1.5, 0);
    envScene.add(mesh);
    envDisposables.push(material, geometry);
  };
  envPanel(0x3a1d5c, 1.2, v(0, 14, -10), 60, 14);
  envPanel(0x1ddd33, 6, v(-6, 5, -14), 5, 1.6);
  envPanel(0xbe80ff, 5, v(6, 4, -14), 4, 1.3);
  envPanel(0xffd2a0, 9, v(5, 6.5, -6), 1.4, 0.8);
  envPanel(0xd9c8ff, 4, v(-8, 16, 10), 3, 3);
  envPanel(0x2a1740, 1.4, v(0, 3, 14), 40, 6);
  envPanel(0x150b22, 1, v(0, -4, 0), 60, 60);
  const envTarget = pmrem.fromScene(envScene, 0.035);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.9;
  envDisposables.forEach((d) => d.dispose());
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xb196cf, 0x35213e, 1.32);
  scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xd3c4ff, 1.7);
  moon.position.set(-6, 14, 8);
  moon.target.position.set(0, 0, -6);
  scene.add(moon, moon.target);
  if (quality.shadows) {
    moon.castShadow = true;
    moon.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    Object.assign(moon.shadow.camera, { left: -16, right: 16, top: 14, bottom: -12, near: 1, far: 50 });
    moon.shadow.bias = -0.0006;
    moon.shadow.normalBias = 0.03;
    moon.shadow.radius = 3;
    moon.shadow.camera.updateProjectionMatrix();
  }
  // A cool backlight from the far side: rims the goons and car roofs so they separate from the buildings.
  const backlight = new THREE.DirectionalLight(0x9b7bff, 1.3);
  backlight.position.set(3, 7, -20);
  scene.add(backlight);
  const neonLight = new THREE.PointLight(PALETTE.neon, 16, 16, 1.6);
  neonLight.position.set(-4.5, 4.6, -14.6);
  scene.add(neonLight);
  const lampLight = new THREE.PointLight(0xffc98f, 34, 17, 1.5);
  lampLight.position.set(3.3, 5.3, -13.6);
  scene.add(lampLight);
  // Purple rim on the Joker so he reads against the dark street.
  const rim = new THREE.PointLight(PALETTE.purple, 16, 10, 1.4);
  rim.position.set(-2, 3.5, 5.5);
  scene.add(rim);

  /* ---------------------------------------------------------------- street */
  const staticRoot = new THREE.Group();
  staticRoot.name = "backdrop";
  scene.add(staticRoot);
  const S = quality.textureSize;
  const asphaltMaps = paint.asphalt(S, random);
  const asphalt = pbr({
    map: tex(asphaltMaps.color, { repeat: [6, 11] }),
    roughnessMap: tex(asphaltMaps.rough, { color: false, repeat: [6, 11] }),
    roughness: 1,
    metalness: 0,
    envMapIntensity: 1.1,
  });
  const ground = new THREE.Mesh(keepG(new THREE.PlaneGeometry(60, 110)), asphalt);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = quality.shadows;
  ground.position.z = 25;
  ground.name = "ground";
  scene.add(ground);
  // A few glossy puddles on top of the wet asphalt.
  const puddle = pbr({
    color: 0x120c1a,
    roughness: 0.04,
    metalness: 0.2,
    envMapIntensity: 1.6,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const disc = keepG(new THREE.CircleGeometry(1, 24));
  for (const [x, z, w, d] of [
    [-5.6, -6.6, 2.8, 0.7],
    [6.2, -7.4, 2.2, 0.55],
    [-0.4, -13, 4, 0.9],
    [9.5, -5.2, 1.6, 0.5],
  ]) {
    const mesh = new THREE.Mesh(disc, puddle);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(w / 2, d / 2, 1);
    mesh.position.set(x, 0.006, z);
    staticRoot.add(mesh);
  }
  // Worn lane paint, kerbs and pavements.
  const lanePaint = pbr({
    color: 0xbdb39a,
    roughness: 0.7,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    map: tex(paint.concrete(64, random, "#d8cfb6").color),
  });
  for (let x = -14; x <= 14; x += 3.2)
    part(staticRoot, plane, lanePaint, v(x, 0.01, -5.6), v(1.6, 0.16, 1), new THREE.Euler(-Math.PI / 2, 0, 0), false);
  const pavementMaps = paint.concrete(S / 2, random);
  const pavement = (w: number, d: number) =>
    pbr({
      map: tex(pavementMaps.color, { repeat: [w / 3, d / 3] }),
      roughnessMap: tex(pavementMaps.rough, { color: false, repeat: [w / 3, d / 3] }),
      roughness: 1,
    });
  part(staticRoot, box, pavement(40, 3.6), v(0, 0.09, -15.3), v(40, 0.18, 3.6), new THREE.Euler(), false);
  part(staticRoot, box, pavement(40, 7), v(14, 0.09, 6.5), v(10, 0.18, 7), new THREE.Euler(), false);
  const kerb = pbr({ color: 0x5a5262, roughness: 0.85 });
  part(staticRoot, box, kerb, v(0, 0.1, -13.45), v(40, 0.2, 0.22), new THREE.Euler(), false);
  part(staticRoot, box, kerb, v(14, 0.1, 3.05), v(10, 0.2, 0.22), new THREE.Euler(), false);
  const ironCover = pbr({
    map: tex(paint.manhole(random), { wrap: false }),
    roughness: 0.55,
    metalness: 0.7,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    transparent: false,
  });
  const cover = new THREE.Mesh(disc, ironCover);
  cover.rotation.x = -Math.PI / 2;
  cover.scale.setScalar(0.62);
  cover.position.set(3.4, 0.008, -1.6);
  staticRoot.add(cover);
  part(
    staticRoot,
    box,
    pbr({ color: 0x0c0a10, roughness: 0.6, metalness: 0.6 }),
    v(-6.2, 0.01, 2.85),
    v(1.1, 0.02, 0.34),
    new THREE.Euler(),
    false,
  );

  /* ---------------------------------------------------------------- buildings */
  const facadeStyles: paint.FacadeStyle[] = [
    { base: 0x4d2622, mortar: 0x241517, kind: "brick", lit: ["#ffcf7a", "#be80ff"] },
    { base: 0x3a3044, mortar: 0x1d1823, kind: "brick", lit: ["#1ddd33", "#ffcf7a"] },
    { base: 0x34303a, mortar: 0x1b181f, kind: "panel", lit: ["#ab5dee", "#f5f5f5", "#ffcf7a"] },
  ];
  const facades = facadeStyles.map((style) => paint.facade(S / 2, random, style));
  const buildings: [number, number, number][] = [
    [-14, 6.5, 11],
    [-8, 5.5, 14],
    [-2.6, 4.2, 9],
    [4.4, 7, 15],
    [10.8, 5.6, 12],
    [16, 6, 10],
  ];
  buildings.forEach(([x, width, height], index) => {
    const maps = facades[index % facades.length];
    const repeat: [number, number] = [width / 6, height / 12];
    const facadeMaterial = pbr({
      map: tex(maps.color, { repeat }),
      emissiveMap: tex(maps.glow, { repeat }),
      emissive: 0xffffff,
      emissiveIntensity: 1.25,
      roughness: 0.88,
      metalness: 0,
      envMapIntensity: 0.4,
    });
    part(staticRoot, box, facadeMaterial, v(x, height / 2, -19), v(width - 0.25, height, 4), new THREE.Euler(), 0.06);
    part(staticRoot, box, toon(0x1a1424), v(x, height + 0.15, -17.2), v(width, 0.3, 0.5), new THREE.Euler(), 0.05);
    part(staticRoot, box, toon(0x241c2e), v(x, height + 0.4, -19), v(width - 0.1, 0.8, 3.9), new THREE.Euler(), false);
    if (index % 2) {
      part(staticRoot, can, toon(0x2a2133), v(x + width * 0.2, height + 1.4, -19.5), v(1.2, 1.6, 1.2));
      part(staticRoot, cone, toon(0x1a1424), v(x + width * 0.2, height + 2.45, -19.5), v(1.35, 0.5, 1.35));
    }
  });
  // Doors and a shop shutter at street level.
  const doorMaterial = pbr({ map: tex(paint.door(random), { wrap: false }), roughness: 0.55, metalness: 0.55 });
  for (const x of [-12.2, -6.4, 7.3, 13.6]) {
    part(staticRoot, box, toon(0x15111b), v(x, 1.15, -16.96), v(1.25, 2.4, 0.1), new THREE.Euler(), 0.03);
    part(staticRoot, plane, doorMaterial, v(x, 1.1, -16.9), v(1.05, 2.2, 1), new THREE.Euler(), false);
    part(staticRoot, box, pbr({ color: 0x15111b, roughness: 0.6 }), v(x, 2.4, -16.85), v(1.6, 0.12, 0.45), new THREE.Euler(), 0.02);
  }
  const shutterMaterial = pbr({ map: tex(paint.shutter(random), { wrap: false }), roughness: 0.5, metalness: 0.6 });
  part(staticRoot, plane, shutterMaterial, v(2.6, 1.3, -16.9), v(3, 2.6, 1), new THREE.Euler(), false);
  // The alley between two blocks: darker, with a distant green glow.
  part(staticRoot, box, toon(0x0a0710), v(-5.1, 4, -23.5), v(1.6, 8, 0.3), new THREE.Euler(), false);
  const alleyGlow = glowMaterial(PALETTE.toxic, 0.45);
  part(staticRoot, plane, alleyGlow, v(-5.1, 2.6, -23.2), v(2.4, 6, 1), new THREE.Euler(), false);
  // Distant skyline and a moon.
  const skylineMaterial = keepM(
    new THREE.MeshBasicMaterial({ map: tex(paint.skyline(random), { wrap: false }), transparent: true, fog: false }),
  );
  part(staticRoot, plane, skylineMaterial, v(0, 9, -34), v(90, 22, 1), new THREE.Euler(), false);
  const moonMaterial = keepM(
    new THREE.MeshBasicMaterial({ color: 0xf2ebff, map: glowTexture, transparent: true, fog: false, toneMapped: false, depthWrite: false }),
  );
  part(staticRoot, plane, moonMaterial, v(-15, 21, -36), v(6, 6, 1), new THREE.Euler(), false);
  part(staticRoot, plane, glowMaterial(0xb89cff, 0.25), v(-15, 21, -36.1), v(18, 18, 1), new THREE.Euler(), false);
  // Fire escapes: platforms, rails and ladders.
  const iron = pbr({ color: 0x141019, roughness: 0.6, metalness: 0.7 });
  for (const [x, levels] of [
    [-8, 3],
    [4.4, 4],
    [10.8, 2],
  ] as const) {
    for (let level = 1; level <= levels; level++) {
      const y = level * 2.6;
      part(staticRoot, box, iron, v(x, y, -16.5), v(2.6, 0.08, 0.95), new THREE.Euler(), 0.02);
      part(staticRoot, box, iron, v(x, y + 0.55, -16.05), v(2.6, 0.05, 0.05), new THREE.Euler(), false);
      for (const dx of [-1.25, 0, 1.25])
        part(staticRoot, box, iron, v(x + dx, y + 0.27, -16.05), v(0.04, 0.55, 0.04), new THREE.Euler(), false);
      part(staticRoot, box, iron, v(x + 0.9, y - 1.3, -16.3), v(0.06, 2.7, 0.06), new THREE.Euler(0, 0, 0.35), false);
      part(staticRoot, box, iron, v(x + 0.6, y - 1.3, -16.3), v(0.06, 2.7, 0.06), new THREE.Euler(0, 0, 0.35), false);
    }
  }
  // Pipes and a sagging cable.
  const pipe = pbr({ color: 0x2b2236, roughness: 0.45, metalness: 0.65 });
  part(staticRoot, can, pipe, v(-11.2, 5, -16.85), v(0.22, 10, 0.22), new THREE.Euler(), 0.025);
  part(staticRoot, can, pipe, v(7.6, 4, -16.85), v(0.18, 8, 0.18), new THREE.Euler(), 0.025);
  part(staticRoot, can, pipe, v(-1.5, 3.4, -16.85), v(0.12, 6.8, 0.12), new THREE.Euler(), 0.02);
  part(staticRoot, can, toon(0x0d0d0d), v(0, 7.5, -12), v(0.04, 22, 0.04), new THREE.Euler(0, 0, Math.PI / 2 - 0.04), false);

  /* ---------------------------------------------------------------- neon signs */
  const signs: [string, string, number, THREE.Vector3, number][] = [
    ["HA·HA·HA", "#1ddd33", PALETTE.neon, v(-4.6, 5.2, -16.6), 3.4],
    ["OPEN 24H", "#be80ff", PALETTE.lightPurple, v(2.6, 3.4, -16.6), 2.4],
  ];
  for (const [text, css, color, position, width] of signs) {
    const material = keepM(new THREE.MeshBasicMaterial({ map: tex(paint.neon(text, css), { wrap: false }), toneMapped: false }));
    part(
      staticRoot,
      box,
      iron,
      v(position.x, position.y, position.z - 0.06),
      v(width + 0.14, width * 0.31 + 0.14, 0.08),
      new THREE.Euler(),
      0.025,
    );
    part(staticRoot, plane, material, position, v(width, width * 0.31, 1), new THREE.Euler(), false);
    const halo = glowMaterial(color, 0.4);
    part(staticRoot, plane, halo, v(position.x, position.y, position.z + 0.05), v(width * 1.9, width * 0.9, 1), new THREE.Euler(), false);
    // Its reflection smeared across the wet road towards the camera.
    const reflection = keepM(
      new THREE.MeshBasicMaterial({
        color,
        map: streakTexture,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    part(staticRoot, plane, reflection, v(position.x, 0.015, -9.6), v(width * 0.55, 7.4, 1), new THREE.Euler(-Math.PI / 2, 0, 0), false);
  }

  /* ---------------------------------------------------------------- street lamps */
  const lampMetal = pbr({ color: 0x17121f, roughness: 0.5, metalness: 0.7 });
  const steadyBulb = keepM(new THREE.MeshBasicMaterial({ color: 0xffe2b8, toneMapped: false }));
  const steadyPool = glowMaterial(0xffc98f, 0.3);
  const lampCone = keepM(
    new THREE.MeshBasicMaterial({
      color: 0xffc98f,
      transparent: true,
      opacity: 0.05,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  );
  const lampReflection = keepM(
    new THREE.MeshBasicMaterial({
      color: 0xffc98f,
      map: streakTexture,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
  );
  const lamps: { x: number; z: number }[] = [
    { x: 4.2, z: -13.9 },
    { x: -9.5, z: -13.9 },
  ];
  lamps.forEach(({ x, z }) => {
    part(staticRoot, can, lampMetal, v(x, 2.9, z), v(0.14, 5.8, 0.14), new THREE.Euler(), 0.025);
    part(staticRoot, can, lampMetal, v(x, 0.25, z), v(0.3, 0.5, 0.3), new THREE.Euler(), 0.025);
    part(staticRoot, box, lampMetal, v(x - 0.5, 5.8, z), v(1.1, 0.1, 0.1), new THREE.Euler(), 0.02);
    part(staticRoot, cone, lampMetal, v(x - 0.95, 5.75, z), v(0.62, 0.3, 0.62), new THREE.Euler(), 0.02);
    part(staticRoot, ball, steadyBulb, v(x - 0.95, 5.6, z), v(0.3, 0.18, 0.3), new THREE.Euler(), false);
    part(staticRoot, plane, steadyPool, v(x - 0.95, 0.02, z + 0.2), v(5, 3.6, 1), new THREE.Euler(-Math.PI / 2, 0, 0), false);
    if (quality.tier !== "low")
      part(
        staticRoot,
        keepG(new THREE.ConeGeometry(1, 1, 18, 1, true)),
        lampCone,
        v(x - 0.95, 2.8, z),
        v(2, 5.6, 2),
        new THREE.Euler(),
        false,
      );
    part(staticRoot, plane, lampReflection, v(x - 0.95, 0.015, -9.4), v(1.1, 7.6, 1), new THREE.Euler(-Math.PI / 2, 0, 0), false);
  });

  /* ---------------------------------------------------------------- props on the far pavement */
  const dumpsterPaint = pbr({ color: 0x2c4a39, roughness: 0.55, metalness: 0.45 });
  part(staticRoot, box, dumpsterPaint, v(-11.6, 0.78, -15.9), v(2.2, 1.2, 1.3), new THREE.Euler(), 0.03);
  part(
    staticRoot,
    box,
    pbr({ color: 0x1d3328, roughness: 0.5, metalness: 0.4 }),
    v(-11.6, 1.45, -16.05),
    v(2.3, 0.1, 1.45),
    new THREE.Euler(-0.12, 0, 0),
    0.025,
  );
  const bagMaterial = pbr({ color: 0x0d0c10, roughness: 0.22, metalness: 0.1 });
  for (const [x, z, s] of [
    [-10.1, -15.4, 0.7],
    [-9.5, -15.9, 0.6],
    [-10.4, -16.2, 0.55],
    [-13, -15.2, 0.62],
  ])
    part(staticRoot, ball, bagMaterial, v(x, 0.18 + s * 0.32, z), v(s, s * 0.75, s * 0.9), new THREE.Euler(0, random() * 3, 0), 0.025);
  const hydrant = pbr({ color: 0xb5121f, roughness: 0.45, metalness: 0.3 });
  part(staticRoot, can, hydrant, v(6.4, 0.55, -14.1), v(0.32, 0.7, 0.32), new THREE.Euler(), 0.025);
  part(staticRoot, ball, hydrant, v(6.4, 0.92, -14.1), v(0.34, 0.28, 0.34), new THREE.Euler(), 0.02);
  part(staticRoot, can, hydrant, v(6.4, 0.62, -14.1), v(0.14, 0.5, 0.14), new THREE.Euler(0, 0, Math.PI / 2), 0.02);
  const crate = pbr({ map: tex(paint.concrete(64, random, "#6a4a2e").color, { wrap: false }), roughness: 0.85 });
  part(staticRoot, box, crate, v(12.6, 0.6, -15.6), v(0.9, 0.84, 0.9), new THREE.Euler(0, 0.3, 0), 0.03);
  part(staticRoot, box, crate, v(12.7, 1.42, -15.7), v(0.8, 0.78, 0.8), new THREE.Euler(0, -0.2, 0), 0.03);
  // An oil drum with embers: glow only, no extra light.
  part(
    staticRoot,
    can,
    pbr({ color: 0x3a2c22, roughness: 0.65, metalness: 0.5 }),
    v(-1.4, 0.66, -15.8),
    v(0.7, 1, 0.7),
    new THREE.Euler(),
    0.03,
  );
  const embers = keepM(new THREE.MeshBasicMaterial({ color: 0xff8a2a, toneMapped: false }));
  part(staticRoot, disc, embers, v(-1.4, 1.17, -15.8), v(0.32, 0.32, 1), new THREE.Euler(-Math.PI / 2, 0, 0), false);
  const fireGlow = glowMaterial(0xff7a1a, 0.5);
  part(staticRoot, plane, fireGlow, v(-1.4, 1.7, -15.6), v(2.2, 2.2, 1), new THREE.Euler(), false);

  /* ---------------------------------------------------------------- cars */
  const glass = pbr({ color: 0x0a0d1a, roughness: 0.04, metalness: 0.9, envMapIntensity: 1.6 });
  const rubber = pbr({ color: 0x121114, roughness: 0.92, metalness: 0 });
  const chrome = pbr({ color: 0xc9c6d4, roughness: 0.16, metalness: 1, envMapIntensity: 1.4 });
  const plastic = pbr({ color: 0x1a181e, roughness: 0.7, metalness: 0 });
  const hubMaterial = pbr({ map: tex(paint.hubcap(), { wrap: false }), roughness: 0.3, metalness: 0.85, transparent: false });
  const headlight = pbr({ color: 0xfff3c4, emissive: 0xffe08a, emissiveIntensity: 0.7, roughness: 0.2 });
  const taillight = pbr({ color: 0xb80d22, emissive: 0x8a0010, emissiveIntensity: 0.8, roughness: 0.25 });
  const amber = pbr({ color: 0xff9a2a, emissive: 0x7a3a00, emissiveIntensity: 0.6, roughness: 0.3 });
  const shadowOnly = keepM(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  const colliderMaterial = keepM(new THREE.MeshBasicMaterial({ visible: false }));
  const tyreGeometry = keepG(new THREE.CylinderGeometry(0.38, 0.38, 0.3, seg + 4));
  const extrudeOptions = (depth: number, bevel: number): THREE.ExtrudeGeometryOptions => ({
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: quality.tier === "low" ? 1 : 2,
    curveSegments: quality.tier === "low" ? 6 : 12,
  });

  const makeCar = (spec: CarSpec): CarRig => {
    const style = STYLES[spec.style];
    const L = spec.length,
      half = L / 2;
    const group = new THREE.Group();
    scene.add(group);
    const b = 0.34,
      wy = 0.38,
      ra = 0.47;
    const xr = -0.3 * L,
      xf = 0.3 * L;
    const delta = Math.asin((wy - b) / ra);
    const chord = Math.sqrt(ra * ra - (wy - b) ** 2);
    // Side profile with wheel arches, extruded across the car's width.
    const body = new THREE.Shape();
    body.moveTo(-half + 0.1, b);
    body.lineTo(xr - chord, b);
    body.absarc(xr, wy, ra, Math.PI + delta, -delta, true);
    body.lineTo(xf - chord, b);
    body.absarc(xf, wy, ra, Math.PI + delta, -delta, true);
    body.lineTo(half - 0.1, b);
    body.lineTo(half, b + 0.14);
    body.lineTo(half, style.nose - 0.1);
    body.quadraticCurveTo(half, style.nose + 0.04, half - 0.22, style.nose + 0.07);
    body.lineTo(style.cabFront * L + 0.3, style.hood);
    body.lineTo(style.cabFront * L, style.belt);
    body.lineTo(style.cabRear * L, style.belt);
    body.lineTo(-half + 0.24, style.tail);
    body.quadraticCurveTo(-half, style.tail, -half, style.tail - 0.16);
    body.lineTo(-half, b + 0.14);
    body.lineTo(-half + 0.1, b);
    const bodyGeometry = keepG(new THREE.ExtrudeGeometry(body, extrudeOptions(1.78, 0.06)));
    bodyGeometry.translate(0, 0, -0.89);
    const cabin = new THREE.Shape();
    cabin.moveTo(style.cabRear * L + 0.04, style.belt - 0.03);
    cabin.lineTo(style.cabFront * L - 0.04, style.belt - 0.03);
    cabin.lineTo(style.roofFront * L, style.roof - 0.07);
    cabin.lineTo(style.roofRear * L, style.roof - 0.07);
    cabin.lineTo(style.cabRear * L + 0.04, style.belt - 0.03);
    const cabinGeometry = keepG(new THREE.ExtrudeGeometry(cabin, extrudeOptions(1.56, 0.04)));
    cabinGeometry.translate(0, 0, -0.78);

    // Paint maps: u runs rear to front along the body, v runs up from the ground (1.3 units).
    const paintMaps = paint.carPaint(
      random,
      {
        color: spec.color,
        gloss: spec.gloss,
        wear: spec.wear,
        rust: spec.rust,
        seams: style.seams,
        belt: style.belt,
        tag: spec.tag,
        primerDoor: spec.style === "van",
        stripe: spec.tag ? PALETTE.neon : undefined,
      },
      [0.2, 0.8],
    );
    const paintMap = tex(paintMaps.color, { repeat: [1 / L, 1 / 1.3] });
    paintMap.offset.set(0.5, 0);
    const roughMap = tex(paintMaps.rough, { color: false, repeat: [1 / L, 1 / 1.3] });
    roughMap.offset.set(0.5, 0);
    const bodyPaint = pbr({
      map: paintMap,
      roughnessMap: roughMap,
      roughness: 1,
      metalness: spec.metal,
      envMapIntensity: 0.55 + spec.gloss * 0.9,
    });
    const trimPaint = pbr({
      color: spec.trim,
      roughness: 0.25 + (1 - spec.gloss) * 0.6,
      metalness: spec.metal,
      envMapIntensity: 0.5 + spec.gloss * 0.7,
    });

    const bodyOffset = centre(bodyGeometry);
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyPaint);
    bodyMesh.position.copy(bodyOffset);
    group.add(outline(bodyMesh, 0.045));
    const cabinOffset = centre(cabinGeometry);
    const cabinMesh = new THREE.Mesh(cabinGeometry, glass);
    cabinMesh.position.copy(cabinOffset);
    group.add(outline(cabinMesh, 0.04));
    // Roof panel and window pillars on the camera side.
    const roofLength = (style.roofFront - style.roofRear) * L + 0.1;
    part(
      group,
      rounded,
      trimPaint,
      v(((style.roofFront + style.roofRear) / 2) * L, style.roof - 0.04, 0),
      v(roofLength, 0.1, 1.66),
      new THREE.Euler(),
      0.03,
    );
    const pillar = (x0: number, y0: number, x1: number, y1: number) => {
      const dx = x1 - x0,
        dy = y1 - y0;
      for (const z of [0.8, -0.8])
        part(
          group,
          box,
          trimPaint,
          v((x0 + x1) / 2, (y0 + y1) / 2, z),
          v(Math.hypot(dx, dy) + 0.04, 0.11, 0.05),
          new THREE.Euler(0, 0, Math.atan2(dy, dx)),
          false,
        );
    };
    pillar(style.cabFront * L - 0.04, style.belt, style.roofFront * L, style.roof - 0.07);
    pillar(style.cabRear * L + 0.04, style.belt, style.roofRear * L, style.roof - 0.07);
    const bx = ((style.roofRear + style.roofFront) / 2) * L;
    pillar(bx - 0.02, style.belt, bx + 0.02, style.roof - 0.07);
    if (spec.style === "van")
      pillar(style.roofRear * L + 0.45 * L * 0.4, style.belt, style.roofRear * L + 0.45 * L * 0.4, style.roof - 0.07);
    // Wheels: tyre, hubcap, and a dark wheel-well behind each.
    for (const x of [xr, xf]) {
      part(group, tyreGeometry, rubber, v(x, wy, 0.76), v(1, 1, 1), new THREE.Euler(Math.PI / 2, 0, 0), 0.03);
      const hub = new THREE.Mesh(disc, hubMaterial);
      hub.position.set(x, wy, 0.915);
      hub.scale.setScalar(0.25);
      group.add(hub);
      part(group, plane, plastic, v(x, wy + 0.1, 0.5), v(ra * 2.05, ra * 1.5, 1), new THREE.Euler(), false);
    }
    // Bumpers, lights, mirror.
    const bumper = spec.chrome ? chrome : plastic;
    part(group, rounded, bumper, v(half + 0.04, 0.5, 0), v(0.16, 0.18, 1.92), new THREE.Euler(), 0.025);
    part(group, rounded, bumper, v(-half - 0.04, 0.5, 0), v(0.16, 0.18, 1.92), new THREE.Euler(), 0.025);
    for (const z of [0.6, -0.6]) {
      part(group, box, headlight, v(half + 0.005, style.nose - 0.2, z), v(0.06, 0.16, 0.34), new THREE.Euler(), false);
      part(group, box, taillight, v(-half - 0.005, style.tail - 0.22, z), v(0.06, 0.16, 0.3), new THREE.Euler(), false);
    }
    part(group, box, amber, v(half - 0.25, style.nose - 0.18, 0.9), v(0.16, 0.07, 0.03), new THREE.Euler(), false);
    part(group, box, trimPaint, v(style.cabFront * L - 0.12, style.belt + 0.1, 0.98), v(0.16, 0.12, 0.14), new THREE.Euler(), 0.02);
    blob(group, 0, -0.05, L * 1.2, 2.7, 0.012);
    bake(group, { cast: true, receive: quality.shadows });
    // Raycast cover: the same body and cabin outlines, extruded without bevels or fine curves (a few dozen
    // triangles each), so the per-frame aim checks stay cheap. Not drawn.
    const solids = [
      [body, 1.9],
      [cabin, 1.64],
    ].map(([shape, depth]) => {
      const geometry = keepG(
        new THREE.ExtrudeGeometry(shape as THREE.Shape, { depth: depth as number, bevelEnabled: false, curveSegments: 3 }),
      );
      geometry.translate(0, 0, -(depth as number) / 2);
      const collider = new THREE.Mesh(geometry, colliderMaterial);
      collider.userData.keep = true;
      group.add(collider);
      return collider;
    });
    return { spec, group, solids };
  };
  const cars: CarRig[] = CARS.map(makeCar);

  // Six adjoining blocks. All geometry is built once. Only nearby blocks are submitted.
  const walls = facades.map((m) =>
    pbr({ map: tex(m.color), emissiveMap: tex(m.glow), emissive: 0xffffff, emissiveIntensity: 1.35, roughness: 0.88 }),
  );
  const flat = new THREE.Euler(-Math.PI / 2, 0, 0);
  const stripe = toon(0xf6b96a);
  const cement = pbr({ map: tex(paint.concrete(256, random, "#83768b").color) });
  const beacon = new THREE.PointLight(0xee3366, 0, 15, 1.5);
  scene.add(beacon);
  // One extra draw per damaged prop. Reuse the actual baked surface so marks
  // follow sloped car roofs and reinforcing strips without floating in space.
  const wearMaterials = new Map<string, THREE.MeshBasicMaterial>();
  function damageLayer(group: THREE.Group, kind: string, x: number, d: number, width: number, height = kind === "car" ? 1.56 : 1.36) {
    const positions: number[] = [],
      uv: number[] = [];
    const a = v(0, 0, 0),
      b = v(0, 0, 0),
      c = v(0, 0, 0),
      normal = v(0, 0, 0),
      edge = v(0, 0, 0);
    group.updateMatrixWorld(true);
    group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || obj.material === inkMaterial || obj.material.transparent || !obj.material.visible) return;
      // bake() has already expanded the triangle indices.
      const attr = obj.geometry.attributes.position;
      for (let n = 0; n < attr.count; n += 3) {
        a.fromBufferAttribute(attr, n).applyMatrix4(obj.matrixWorld);
        b.fromBufferAttribute(attr, n + 1).applyMatrix4(obj.matrixWorld);
        c.fromBufferAttribute(attr, n + 2).applyMatrix4(obj.matrixWorld);
        normal.subVectors(b, a).cross(edge.subVectors(c, a)).normalize();
        if (normal.y < 0.4 && normal.z < 0.4) continue;
        const top = normal.y > normal.z;
        for (const p of [a, b, c]) {
          positions.push(p.x, p.y, p.z);
          uv.push(0.5 + (p.x - x) / width, top ? 0.5 - (p.z - d) / (kind === "car" ? 1.45 : 1.14) : p.y / height);
        }
      }
    });
    const shape = keepG(new THREE.BufferGeometry());
    shape.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    shape.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    const layer: THREE.Mesh<THREE.BufferGeometry, THREE.Material> = new THREE.Mesh(shape, iron);
    layer.renderOrder = 2;
    layer.visible = false;
    group.add(layer);
    const update = (hits: number) => {
      layer.visible = hits > 0;
      if (!hits) return;
      const key = kind + hits;
      let material = wearMaterials.get(key);
      if (!material) {
        material = keepM(
          new THREE.MeshBasicMaterial({
            map: tex(paint.coverDamage(kind, hits, quality.tier === "low" ? 256 : 512), { wrap: false }),
            transparent: true,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2,
            toneMapped: false,
          }),
        );
        wearMaterials.set(key, material);
      }
      layer.material = material;
    };
    return { layer, update };
  }
  /* -------------------------------------------------- bullet holes and shop interiors */
  const holeTexture = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const rim = g.createRadialGradient(32, 32, 4, 32, 32, 30);
    rim.addColorStop(0, "rgba(10,8,12,1)");
    rim.addColorStop(0.32, "rgba(18,14,20,0.95)");
    rim.addColorStop(0.42, "rgba(220,205,190,0.55)");
    rim.addColorStop(0.62, "rgba(40,32,40,0.35)");
    rim.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rim;
    g.fillRect(0, 0, 64, 64);
    g.strokeStyle = "rgba(15,10,18,0.7)";
    g.lineWidth = 1.4;
    for (let n = 0; n < 6; n++) {
      const a = (n / 6) * Math.PI * 2 + random() * 0.6;
      g.beginPath();
      g.moveTo(32 + Math.cos(a) * 9, 32 + Math.sin(a) * 9);
      g.lineTo(32 + Math.cos(a) * (18 + random() * 10), 32 + Math.sin(a) * (18 + random() * 10));
      g.stroke();
    }
    return tex(c, { wrap: false });
  })();
  const holeMaterial = keepM(
    new THREE.MeshBasicMaterial({ map: holeTexture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  const holes = Array.from({ length: 48 }, () => {
    const hole = new THREE.Mesh(plane, holeMaterial);
    hole.scale.setScalar(0.17);
    hole.visible = false;
    hole.raycast = () => {};
    hole.userData.keep = true;
    hole.renderOrder = 2;
    return hole;
  });
  let nextHole = 0;
  const facing = new THREE.Quaternion(), parentTurn = new THREE.Quaternion(), forward = new THREE.Vector3(0, 0, 1);
  /** Leaves a bullet hole on a piece of scenery, facing out along the hit surface's normal. */
  const scar = (decor: Decor, point: THREE.Vector3, normal: THREE.Vector3) => {
    const hole = holes[nextHole++ % holes.length];
    const parent = decor.hinge;
    parent.add(hole);
    parent.updateWorldMatrix(true, false);
    hole.position.copy(parent.worldToLocal(point.clone().addScaledVector(normal, 0.012)));
    facing.setFromUnitVectors(forward, normal);
    hole.quaternion.copy(parent.getWorldQuaternion(parentTurn).invert().multiply(facing));
    hole.rotateZ(random() * Math.PI * 2);
    hole.scale.setScalar(0.13 + random() * 0.08);
    hole.visible = true;
  };
  /** A warm, cluttered shop seen behind a shutter once it comes down. */
  const interiorMaterial = keepM(
    new THREE.MeshBasicMaterial({
      map: (() => {
        const c = document.createElement("canvas");
        c.width = 256;
        c.height = 192;
        const g = c.getContext("2d")!;
        const light = g.createLinearGradient(0, 0, 0, 192);
        light.addColorStop(0, "#f3c47a");
        light.addColorStop(0.55, "#8a4a2a");
        light.addColorStop(1, "#24120e");
        g.fillStyle = light;
        g.fillRect(0, 0, 256, 192);
        const goods = ["#d7263d", "#9fe34a", "#f6b96a", "#6b3fa0", "#f4f1de"];
        for (const y of [44, 88, 132]) {
          g.fillStyle = "#2a160f";
          g.fillRect(8, y, 240, 7);
          for (let x = 14; x < 240; x += 9 + random() * 10) {
            const h = 10 + random() * 22;
            g.fillStyle = goods[Math.floor(random() * goods.length)];
            g.fillRect(x, y - h, 6 + random() * 6, h);
          }
        }
        g.fillStyle = "#1a0d0a";
        g.fillRect(0, 150, 256, 42);
        g.fillStyle = "rgba(255,230,170,0.5)";
        g.fillRect(96, 6, 64, 5);
        return tex(c, { wrap: false });
      })(),
      toneMapped: false,
    }),
  );

  const blocks = WAVES.map(({ sign, color }, i) => {
    const block = new THREE.Group();
    block.name = "street";
    const z = streetZ(0) - i * GAME_CONFIG.spacing;
    block.position.z = z;
    scene.add(block);
    const colliders: THREE.Mesh[] = [];
    /** Everything drawn in this block, breakable parts numbered: cover n is part 2n standing and 2n + 1 wrecked. */
    const pieces: Piece[] = [];
    const decor: Decor[] = [];
    /** A shootable piece of scenery: an outer group placed and turned in the street, and a hinge inside it. */
    const addDecor = (kind: Decor["kind"], position: THREE.Vector3, rotation: THREE.Euler, drop = 0) => {
      const mount = new THREE.Group();
      mount.position.copy(position);
      mount.rotation.copy(rotation);
      const hinge = new THREE.Group();
      mount.add(hinge);
      block.add(mount);
      const proxy = new THREE.Mesh(box, colliderMaterial);
      proxy.userData.keep = true;
      hinge.add(proxy);
      const item: Decor = { kind, hinge, proxy, capacity: DECOR_HITS[kind], hp: DECOR_HITS[kind], swing: 0, swingV: 0, fallT: -1, drop };
      decor.push(item);
      return item;
    };

    const solid = (x: number, y: number, d: number, w: number, h: number, depth: number, parent = block) => {
      const proxy = part(parent, box, colliderMaterial, v(x, y, d), v(w, h, depth), undefined, false);
      proxy.userData.keep = true;
      colliders.push(proxy);
    };
    const width = [8, 6.9, 8.5, 10, 7.4, 8][i];
    const spill = glowMaterial(color, 0.35);
    const pennant = keepM(
      new THREE.MeshStandardMaterial({
        map: tex(paint.pennant(i, color, random), { wrap: false }),
        alphaTest: 0.5,
        roughness: 1,
        side: THREE.DoubleSide,
      }),
    );
    const lamp = keepM(new THREE.MeshBasicMaterial({ color: 0xffda91, toneMapped: false }));
    const lamps = glowMaterial(0xf6b96a, 0.6);
    const cable = keepG(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([v(-width, 7, -6), v(-3, 6.4, -5), v(0, 6.05, -4.8), v(4, 6.85, -5.2), v(width, 7.6, -6)]),
        24,
        0.024,
        4,
        false,
      ),
    );
    part(block, cable, iron, v(0, 0, 0), v(1, 1, 1), undefined, false);
    if (i === 0 || i === 2 || i === 5) {
      for (let m = -6; m <= 6; m++) {
        const p = v(m, 5.98 + m * m * 0.034 + m * 0.052, -4.8 - m * m * 0.02);
        part(block, ball, lamp, p, v(0.095, 0.155, 0.095), undefined, false);
        part(block, plane, lamps, p, v(0.8, 0.8, 1), undefined, false);
      }
    }
    const reflection = keepM(
      new THREE.MeshBasicMaterial({
        color,
        map: streakTexture,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    for (const side of [-1, 1]) {
      const x = side * width;
      // The hanging banner hinges at its top edge so it can sway when hit and tear loose.
      const banner = addDecor("banner", v(side * 4.82, 4.01 + 1.61, -8.78), new THREE.Euler(0, -side * 0.21, side * 0.05), 4.01 + 1.61);
      part(banner.hinge, plane, pennant, v(0, -1.61, 0), v(1.45, 3.22, 1), undefined, false);
      banner.proxy.position.set(0, -1.61, 0);
      banner.proxy.scale.set(1.45, 3.22, 0.12);
      for (let m = 0; m < 10; m++) {
        const p = v(side * (width - 1.2 - random()), 0.033, 1 - random() * 10);
        part(
          block,
          plane,
          m % 3 ? cement : lanePaint,
          p,
          v(0.12 + random() * 0.19, 0.16, 1),
          new THREE.Euler(-Math.PI / 2, 0, random() * 3),
          false,
        );
      }
      if (i === 1 || i === 4 || i === 5) {
        for (const n of [0, 1, 2]) {
          const p = v(side * (width - 1.5), 0.58, -4 - n);
          part(block, can, n === 1 ? hydrant : iron, p, v(0.76, 1.16, 0.76));
          for (const y of [0.21, 0.91]) part(block, can, pipe, v(p.x, y, p.z), v(0.8, 0.065, 0.8), undefined, false);
        }
      }
      const along = new THREE.Euler(0, (-side * Math.PI) / 2, 0);
      part(block, box, cement, v(x, 0.09, -4), v(2, 0.18, 12), undefined, false);
      // A recessed, lit side passage between the shop and the next block.
      const mouth = GAME_CONFIG.alleyZ;
      part(block, box, iron, v(x + side * 2.4, 1.9, mouth - 1.15), v(5, 3.8, 0.18), undefined, false);
      part(block, box, iron, v(x + side * 4.8, 1.9, mouth), v(0.3, 3.8, 2.5), undefined, false);
      part(block, box, cement, v(x + side * 2.3, 0.04, mouth), v(5, 0.08, 2.4), undefined, false);
      part(block, box, pipe, v(x + side * 2.2, 3.8, mouth), v(4.6, 0.35, 2.5));
      part(block, box, lamp, v(x, 3.55, mouth), v(0.15, 0.13, 1.5), undefined, false);
      part(block, plane, spill, v(x - side * 0.25, 1.65, mouth), v(4, 4, 1), along, false);
      part(block, plane, lamps, v(x - side * 1.35, 0.04, mouth), v(4, 2, 1), flat, false);
      for (let n = 0; n < 2; n++) {
        const h = 10 + ((i + n + side + 2) % 4) * 1.6;
        const d = n ? -5.85 : -1;
        part(block, box, walls[(i + n + side + 2) % 3], v(x + side * 2, h / 2, d), v(4, h, n ? 3.7 : 6), undefined, false);
        if (n) {
          // A lit shop sits behind each shutter; the shutter hinges at its foot so it can crash down into the kerb.
          part(block, plane, interiorMaterial, v(x - side * 0.02, 1.68, d), v(4, 3, 1), along, false);
          const shutter = addDecor("shutter", v(x - side * 0.05, 0.18, d), along);
          part(shutter.hinge, plane, shutterMaterial, v(0, 1.5, 0), v(4, 3, 1), undefined, false);
          shutter.proxy.position.set(0, 1.5, 0.02);
          shutter.proxy.scale.set(4, 3, 0.08);
        } else part(block, plane, doorMaterial, v(x - side * 0.05, 1.68, d), v(1.7, 3, 1), along, false);
        part(block, can, pipe, v(x - side * 0.2, 4, d - (n ? 1.74 : 2.7)), v(0.15, 8, 0.15), undefined, false);
        for (const y of [3.4, 6.8, h]) part(block, box, iron, v(x, y, d), v(0.9, 0.14, 6), undefined, false);
        if (i === 2 || i === 0) {
          for (let k = 0; k < 8; k++)
            part(
              block,
              box,
              k % 2 ? stripe : 0x932141,
              v(x - side * 0.94, 3, d - 1.75 + k * 0.5),
              v(2, 0.1, 0.49),
              new THREE.Euler(0, 0, side * 0.28),
              false,
            );
        }
        if (i === 1 || i === 4) {
          part(block, can, pipe, v(x - side * 0.5, 5, d), v(0.55, 6, 0.55), new THREE.Euler(Math.PI / 2, 0, 0), false);
          for (let k = 0; k < 6; k++) part(block, box, iron, v(x - side * 0.55, 3.8 + k * 0.4, d), v(0.7, 0.06, 1), undefined, false);
        }
      }
      part(block, plane, reflection, v(side * 3.6, 0.025, -5), v(2.4, 9, 1), flat, false);
      part(block, plane, spill, v(side * 5, 2.4, -9), v(6, 6, 1), undefined, false);
      for (let k = 0; k < 4; k++) part(block, plane, lanePaint, v(side * 2.15, 0.012, -k * 3), v(0.095, 1.45, 1), flat, false);
      part(block, disc, puddle, v(side * 3, 0.008, -4), v(1.45, 0.51, 1), flat, false);
    }
    part(block, plane, ironCover, v(-1, 0.018, -4.8), v(1.05, 1.05, 1), flat, false);
    const marquee = keepM(
      new THREE.MeshBasicMaterial({ map: tex(paint.neon(sign, "#" + color.toString(16)), { wrap: false }), toneMapped: false }),
    );
    for (const side of [-1, 1]) part(block, box, iron, v(side * 5.7, 4.2, -9), v(0.16, 3.6, 0.16));
    part(block, box, iron, v(0, 5.7, -9), v(11.6, 0.18, 0.22));
    part(block, box, iron, v(0, 5.7, -8.8), v(4.65, 1.42, 0.24));
    const neon = addDecor("neon", v(0, 5.7, -8.66), new THREE.Euler());
    part(neon.hinge, plane, marquee, v(0, 0, 0), v(4.5, 1.32, 1), undefined, false);
    neon.proxy.scale.set(4.5, 1.32, 0.2);
    part(block, plane, spill, v(0, 5.7, -8.6), v(8, 4, 1), undefined, false);
    part(block, plane, reflection, v(0, 0.026, -6), v(2, 5, 1), flat, false);

    // Keep each post separate from the street batch so breaking it removes its collision too.
    const posts = [-1, 0, 1, -2, 2].map((lane) => {
      const group = new THREE.Group(),
        wreck = new THREE.Group();
      group.name = wreck.name = "cover";
      scene.add(group, wreck);
      const start = colliders.length;
      const flank = Math.abs(lane) === 2;
      const x = flank ? Math.sign(lane) * GAME_CONFIG.flankX : lane * GAME_CONFIG.postX;
      const d = flank ? GAME_CONFIG.flankZ : GAME_CONFIG.postZ;
      const width = flank ? 1.5 : 1.4,
        height = flank ? 2.84 : 3.3;
      const style = flank ? 2 : (lane + 1 + i) % 3;
      const kind = ["crate", "barrier", "dumpster"][style];
      if (flank) {
        part(group, box, pipe, v(x, 1.39, d), v(1.48, 2.78, 0.84));
        part(group, box, iron, v(x, 2.81, d), v(1.57, 0.12, 0.93));
        part(group, box, iron, v(x, 0.18, d), v(1.58, 0.36, 0.94));
        part(group, box, dumpsterPaint, v(x, 1.55, d + 0.43), v(1.31, 2.24, 0.04), undefined, false);
        for (let n = -2; n <= 2; n++) {
          part(group, box, stripe, v(x + n * 0.23, 1.71, d + 0.47), v(0.12, 0.34, 0.04), new THREE.Euler(0, 0, -0.55), false);
          part(group, box, iron, v(x, 0.92 + n * 0.113, d + 0.47), v(0.98, 0.057, 0.04), undefined, false);
        }
      } else if (style === 0) {
        for (const row of [0, 1]) {
          const y = 0.81 + row * 1.62;
          part(group, box, crate, v(x, y, d), v(1.4, 1.6, 0.82));
          for (const side of [-1, 1]) {
            part(group, box, iron, v(x, y + side * 0.71, d + 0.42), v(1.4, 0.1, 0.05), undefined, false);
            part(group, box, crate, v(x, y, d + 0.425), v(1.79, 0.14, 0.06), new THREE.Euler(0, 0, side * 0.81));
          }
        }
      } else if (style === 1) {
        part(group, box, cement, v(x, 1.65, d), v(1.4, 3.3, 0.82));
        part(group, box, iron, v(x, 1.92, d + 0.42), v(1.29, 2.5, 0.05), undefined, false);
        part(group, plane, pennant, v(x, 1.94, d + 0.47), v(1.13, 2.32, 1), undefined, false);
        part(group, box, lamp, v(x, 3.15, d + 0.47), v(1.2, 0.065, 0.1), undefined, false);
        part(group, box, pipe, v(x, 0.22, d), v(1.57, 0.44, 0.96));
      } else {
        const paint = dumpsterPaint;
        part(group, box, paint, v(x, 1.63, d), v(1.4, 3.26, 0.82));
        part(group, box, iron, v(x, 3.3, d), v(1.54, 0.12, 0.95));
        part(group, box, iron, v(x, 0.14, d), v(1.5, 0.28, 0.94));
        part(group, box, cement, v(x, 1.68, d + 0.414), v(1.18, 2.64, 0.03), undefined, false);
        part(group, box, paint, v(x, 1.68, d + 0.436), v(1.13, 2.59, 0.025), undefined, false);
        for (let k = 0; k < 6; k++) part(group, box, iron, v(x, 2.75 - k * 0.112, d + 0.46), v(0.83, 0.058, 0.04), undefined, false);
        for (let k = -2; k <= 2; k++)
          part(group, box, stripe, v(x + 0.2 * k, 0.68, d + 0.46), v(0.089, 0.24, 0.03), new THREE.Euler(0, 0, -0.45), false);
        part(group, box, stripe, v(x + 0.37, 1.48, d + 0.47), v(0.074, 0.28, 0.06), undefined, false);
      }
      blob(group, x, d, 2.2, 1.6);
      solid(x, height / 2, d, width, height, flank ? 0.91 : 0.86, group);
      bake(group, { cast: false, receive: quality.shadows });
      const wear = damageLayer(group, kind, x, d, width, height);
      for (let n = -2; n <= 2; n++) {
        part(
          wreck,
          box,
          n % 2 ? iron : [crate, cement, dumpsterPaint][style],
          v(x + n * 0.35, 0.115, d + 0.28 * Math.sin(n * 2)),
          v(0.47, 0.21, 0.63),
          new THREE.Euler(0.18, n, n * 0.12),
          false,
        );
      }
      bake(wreck, { cast: false, receive: quality.shadows });
      const capacity = GAME_CONFIG.policeCoverHp;
      return { lane, group, wreck, hp: capacity, capacity, wear, solids: colliders.slice(start) };
    });
    // Keep breakable models out of the static batch. A wreck leaves no live collision proxy.
    const cover = Array.from({ length: 3 }, (_, slot) => {
      const group = new THREE.Group(),
        wreck = new THREE.Group();
      group.name = wreck.name = "cover";
      scene.add(group, wreck);
      const start = colliders.length;
      const vehicle = slot === (i % 2 ? 2 : 0);
      const variant = (i + slot) % 3;
      const kind = vehicle ? "car" : (["crate", "barrier", "dumpster"] as const)[variant];
      const capacity = GAME_CONFIG.coverHits[kind];
      const name = vehicle ? cars[i % cars.length].spec.style : kind;

      const x = (slot - 1) * GAME_CONFIG.lane;
      const d = -1.55;
      if (vehicle) {
        const car = cars[i % cars.length];
        const copy = car.group.clone();
        copy.position.set(x, 0, d);
        copy.scale.setScalar(0.81);
        group.add(copy);
        copy.updateMatrixWorld(true);
        copy.traverse((o) => {
          if ((o as THREE.Mesh).material === colliderMaterial) colliders.push(o as THREE.Mesh);
        });
        if (quality.shadows) {
          // The fused street casts no shadows, so each car gets a stand-in that only the moonlight sees.
          const shapes = colliders.slice(start).map((solid) => solid.geometry.clone().applyMatrix4(solid.matrix));
          const caster = new THREE.Mesh(keepG(mergeGeometries(shapes)!), shadowOnly);
          shapes.forEach((shape) => shape.dispose());
          caster.castShadow = true;
          caster.userData.keep = true;
          caster.raycast = () => {};
          copy.add(caster);
        }
      } else {
        const mat = [crate, cement, dumpsterPaint][variant];
        part(group, box, mat, v(x, 0.64, d), v(2.38, 1.28, 1.06));
        part(group, box, variant === 2 ? iron : mat, v(x, 1.32, d), v(2.46, 0.08, 1.12));
        for (const side of [-1, 1]) {
          part(group, box, iron, v(x + side * 0.97, 0.65, d + 0.55), v(0.085, 1.26, 0.06), undefined, false);
          if (!variant) part(group, box, crate, v(x, 0.65, d + 0.57), v(2.2, 0.14, 0.07), new THREE.Euler(0, 0, side * 0.49));
        }
        if (variant)
          for (let n = -2; n <= 2; n++)
            part(group, box, stripe, v(x + n * 0.32, 1, d + 0.55), v(0.14, 0.3, 0.04), new THREE.Euler(0, 0, -0.46), false);
        solid(x, 0.68, d, 2.38, 1.36, 1.06, group);
        blob(group, x, d, 3.5, 2);
        bake(group, { cast: false, receive: quality.shadows });
      }

      for (let k = -2; k <= 2; k++)
        part(
          wreck,
          box,
          k % 2 ? iron : vehicle ? pipe : crate,
          v(x + k * 0.48, 0.07, d + 0.2 * Math.sin(k * 5)),
          v(0.65, 0.13, 0.62),
          new THREE.Euler(0.12, k, -k * 0.05),
          false,
        );
      bake(wreck, { cast: false, receive: quality.shadows });
      const wear = damageLayer(group, kind, x, d, vehicle ? cars[i % cars.length].spec.length * 0.81 : 2.46);
      return { group, wreck, name, capacity, hp: capacity, solids: colliders.slice(start), wear };
    });
    const breakables = [...cover, ...posts];
    breakables.forEach((c, n) => {
      // The wear layer is drawn on its own, only while it shows.
      c.wear.layer.userData.keep = true;
      pieces.push(...harvest(c.group, n * 2), ...harvest(c.wreck, n * 2 + 1));
    });
    let batches: ReturnType<typeof fuseInto> = [];
    let standing = "";
    function syncCover() {
      const now = breakables.map((c) => (c.hp ? 1 : 0)).join("");
      if (batches.length && now !== standing) {
        standing = now;
        for (const b of batches) b.show((n) => (breakables[n >> 1].hp > 0) === (n % 2 === 0));
      }
      colliders.length = 0;
      for (const c of breakables) {
        c.wear.update(c.hp ? c.capacity - c.hp : 0);
        c.group.visible = c.hp > 0;
        c.wreck.visible = !c.hp;
        if (c.hp) colliders.push(...c.solids);
      }
    }
    function place(depth: number, reset: boolean) {
      block.position.z = depth;
      block.updateMatrixWorld(true);
      for (const c of breakables) {
        c.group.position.z = c.wreck.position.z = depth;
        c.group.updateMatrixWorld(true);
        if (reset) c.hp = c.capacity;
      }
      if (reset) {
        for (const d of decor) {
          d.hp = d.capacity;
          d.fallT = -1;
          d.swing = d.swingV = 0;
          d.hinge.position.set(0, 0, 0);
          d.hinge.rotation.set(0, 0, 0);
          d.hinge.visible = true;
          for (const hole of holes) if (hole.parent === d.hinge) hole.visible = false;
        }
      }
      syncCover();
    }
    /** Sway, jolts and falls for this street's scenery. */
    function stepDecor(dt: number, still: boolean) {
      const k = Math.min(dt, 50) / 1000;
      for (const d of decor) {
        if (d.fallT < 0) {
          // A damped spring: hits kick swingV, and the piece settles back.
          const stiffness = d.kind === "banner" ? 16 : 260;
          d.swingV += (-d.swing * stiffness - d.swingV * (d.kind === "banner" ? 2.4 : 18)) * k;
          d.swing += d.swingV * k;
          if (d.kind === "neon") d.hinge.position.y = d.swing * 0.12;
          else d.hinge.rotation.x = d.swing;
          continue;
        }
        d.fallT += dt;
        const t = d.fallT / 1000;
        if (still) {
          // Reduced motion: no fall, the piece is simply gone.
          d.hinge.visible = d.kind === "neon";
          continue;
        }
        if (d.kind === "banner") {
          // The banner drops, flutters and lands flat on the pavement.
          const fallen = Math.min(d.drop - 0.04, 4.9 * t * t);
          const p = fallen / (d.drop - 0.04);
          d.hinge.position.y = -fallen;
          d.hinge.rotation.x = -(Math.PI / 2) * p * p + Math.sin(t * 15) * 0.3 * (1 - p);
        } else if (d.kind === "shutter") {
          // The shutter tips out and slides down its rails into the kerb, revealing the shop.
          d.hinge.position.y = -Math.min(3.05, 4.9 * t * t);
          d.hinge.rotation.x = Math.min(0.34, t * 1.6);
          if (t > 1) d.hinge.visible = false;
        } else {
          d.hinge.position.y = t < 0.35 ? Math.sin(t * 90) * 0.03 : 0;
        }
      }
    }
    /** The neon marquee is out: it stays dark until the street is reset. */
    const neonOut = () => neon.fallT >= 0;
    const neonDamaged = () => neon.hp < neon.capacity;
    place(z, true);
    bake(block, { cast: false, receive: quality.shadows });
    decor.forEach(({ hinge }) => hinge.traverse((o) => (o.userData.keep = true)));
    pieces.push(...harvest(block));
    batches = fuseInto(block, pieces);
    syncCover();
    block.updateMatrixWorld(true);
    /** Far blocks drop their outlines and small props; the fog hides the difference. */
    const setDetail = (near: boolean) => batches.forEach((b) => b.detail(near));
    return { block, colliders, cover, posts, breakables, decor, marquee, tint: new THREE.Color(color), width, place, syncCover, setDetail, stepDecor, neonOut, neonDamaged };
  });
  cars.forEach((car) => car.group.removeFromParent());
  const rainCount = quality.dust * 3;
  const rainPoints = new Float32Array(rainCount * 6);
  for (let n = 0; n < rainCount; n++) {
    const x = random() * 16 - 8,
      y = random() * 9,
      z = random() * 12 - 10;
    rainPoints.set([x, y, z, x + 0.045, y + 0.25, z], n * 6);
  }
  const rainShape = keepG(new THREE.BufferGeometry());
  rainShape.setAttribute("position", new THREE.BufferAttribute(rainPoints.slice(), 3));
  const drizzle = keepM(new THREE.LineBasicMaterial({ color: 0xa9ceff, transparent: true, opacity: 0.19, depthWrite: false }));
  const rain = new THREE.LineSegments(rainShape, drizzle);
  scene.add(rain);
  function arrange(index: number) {
    // Recycle the block behind the camera at the far end of the street.
    for (let offset = -1; offset < blocks.length - 1; offset++) {
      const n = index + offset;
      const b = blocks[(n + blocks.length) % blocks.length];
      b.place(n < 0 ? 120 : streetZ(index) - offset * GAME_CONFIG.spacing, index === 0 || offset === 0 || offset === blocks.length - 2);
    }
  }
  const follow = (z: number, index: number, time: number, still: boolean) => {
    blocks.forEach(({ block, breakables, marquee, setDetail, neonOut, neonDamaged }, n) => {
      block.visible = block.position.z - z < 9.7 && z - block.position.z < 39;
      setDetail(z - block.position.z < 18);
      for (const c of breakables) {
        c.group.visible = block.visible && c.hp > 0;
        c.wreck.visible = block.visible && !c.hp;
      }
      marquee.color.setScalar(
        neonOut() ? 0.1 : neonDamaged() && !still ? (Math.sin(time * 0.09 + n) > 0.55 ? 0.3 : 1) : still || Math.sin(time * 0.047 + n) < 0.94 ? 1 : 0.78,
      );
    });
    moon.position.z = z + 8;
    moon.target.position.z = z - 6;
    backlight.position.z = z - 20;
    backlight.target.position.z = z;
    backlight.target.updateMatrixWorld();
    rim.position.z = z + 2;
    neonLight.position.set(-3.7, 4, z - 7);
    neonLight.color.lerp(blocks[index % blocks.length].tint, 0.09);
    lampLight.position.z = z - 5;
    beacon.position.set(2, 3, z - 8);
    beacon.intensity = index < 2 ? 0 : index === 5 ? 54 : 32;
    beacon.color.setHex(still || Math.sin(time * 0.008) > 0 ? 0x558bff : 0xff3057);
    dust.position.z = z;
    rain.visible = !still && index % blocks.length === 3;
    if (rain.visible) {
      const points = rainShape.attributes.position;
      for (let n = 0; n < rainCount; n++) {
        const y = (rainPoints[n * 6 + 1] + 9 - ((time * 0.006) % 9)) % 9;
        points.setY(n * 2, y);
        points.setY(n * 2 + 1, y + 0.25);
      }
      points.needsUpdate = true;
      rain.position.z = z;
    }
  };

  /* ---------------------------------------------------------------- characters (painted, sculpted) */
  const kit = createPaintKit({
    size: quality.tier === "low" ? 256 : 512,
    ...CAST_LIGHT,
    rimStrength: quality.tier === "low" ? 0.22 : 0.3,
    ink: 0x1a0f22,
    inkWidth: quality.tier === "low" ? 0.034 : 0.028,
    anisotropy,
    own: { texture: keepT, material: keepM, geometry: keepG },
  });
  const characters = createCharacterShop(kit, seg);

  /* ---------------------------------------------------------------- enemies */
  const alertMaterial = keepM(new THREE.SpriteMaterial({ map: alertTexture, depthTest: false, transparent: true }));
  const hitboxMaterial = keepM(new THREE.MeshBasicMaterial({ visible: false }));
  /** Each kind's painted parts and fused shape; every figure of that kind shares the shape and brings its own joints. */
  const wardrobe = new Map<EnemyKind, { pieces: (Piece & { gun: boolean })[]; geometry?: THREE.BufferGeometry }>();
  const jointsOf = (rig: EnemyRig) =>
    [rig.body, rig.root.getObjectByName("leftHip"), rig.root.getObjectByName("rightHip"), rig.spine, rig.head, rig.face.brows, rig.armL, rig.armR].filter(
      (joint): joint is THREE.Object3D => !!joint,
    );
  /** The painted meshes under `from`, each tied to the joint that carries it. */
  const partsOf = (rig: EnemyRig, from: THREE.Object3D, gun: boolean) => {
    const joints = jointsOf(rig);
    rig.root.updateMatrixWorld(true);
    const found: (Piece & { gun: boolean })[] = [];
    from.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || (mesh.userData.keep && !gun)) return;
      let joint: THREE.Object3D = mesh;
      let held = gun;
      while (!joints.includes(joint)) {
        joint = joint.parent!;
        held ||= joint === rig.gun;
      }
      found.push({ mesh, matrix: joint.matrixWorld.clone().invert().multiply(mesh.matrixWorld), bone: joints.indexOf(joint), gun: held });
    });
    return found;
  };
  const dress = (rig: EnemyRig) => {
    const outfit = wardrobe.get(rig.kind)!;
    const old = rig.root.getObjectByName("figure") as THREE.SkinnedMesh | undefined;
    old?.removeFromParent();
    const figure = fuser.fuseFigure(outfit.geometry ?? outfit.pieces, jointsOf(rig), kit);
    outfit.geometry = figure.geometry;
    figure.name = "figure";
    figure.castShadow = quality.shadows;
    rig.root.add(figure);
    if (old) fuser.release(old);
  };
  const makeEnemy = (kind: EnemyKind): EnemyRig => {
    const root = new THREE.Group();
    root.name = "enemy";
    const body = new THREE.Group();
    root.add(body);
    blob(root, 0, 0, 1.8, 1.1);
    const flash: THREE.MeshBasicMaterial[] = [];
    const { spine, head, face, armL, armR, gunMount } = characters.buildGoon(body, kind);
    // Hit flash: an unlit white shell shown for a few frames when struck.
    const flashMaterial = keepM(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    flash.push(flashMaterial);
    const glow = new THREE.Mesh(ball, flashMaterial);
    glow.position.set(0, 1.7, 0);
    glow.scale.set(1.1, 1.9, 0.9);
    glow.raycast = () => {};
    glow.userData.keep = true;
    glow.visible = false;
    body.add(glow);
    // Hitbox: head and upper torso, the target that scores (its centre is the Bullseye).
    const box3 = { width: 0.82, height: 1.08, centerY: 2.04 };
    // Not drawn (material.visible = false) but still raycast, unlike an invisible mesh.
    const hitbox = new THREE.Mesh(box, hitboxMaterial);
    hitbox.position.set(0, box3.centerY, 0);
    hitbox.scale.set(box3.width, box3.height, 0.7);
    hitbox.userData.keep = true;
    body.add(hitbox);
    // Legs: hip to ankle. Cover and cars in front still stop shots at whatever they hide.
    const legbox = new THREE.Mesh(box, hitboxMaterial);
    legbox.position.set(0, 0.56, 0);
    legbox.scale.set(0.62, 1.0, 0.5);
    legbox.userData.keep = true;
    body.add(legbox);
    const alert = new THREE.Sprite(alertMaterial);
    alert.scale.setScalar(0.55);
    alert.position.set(0, 3.15, 0);
    alert.visible = false;
    alert.renderOrder = 5;
    body.add(alert);
    bake(body, { cast: quality.shadows, receive: false });
    root.visible = false;
    const rig: EnemyRig = { kind, root, body, head, hitbox, legbox, box: box3, alert, armL, armR, gun: gunMount, spine, face, flash, glow };
    const pieces = partsOf(rig, body, false);
    pieces.forEach(({ mesh }) => mesh.removeFromParent());
    if (!wardrobe.has(kind)) wardrobe.set(kind, { pieces });
    dress(rig);
    return rig;
  };
  const enemies: EnemyRig[] = [];
  for (const kind of Object.keys(FIGURES) as EnemyKind[]) {
    for (let i = 0; i < FIGURES[kind]; i++) {
      const rig = makeEnemy(kind);
      enemies.push(rig);
      scene.add(rig.root);
    }
  }

  /* ---------------------------------------------------------------- the Joker (original, procedural) */
  const joker = new THREE.Group();
  joker.name = "joker";
  // Over-the-shoulder: we see his back and wild hair; he turns round to laugh at the camera.
  joker.position.set(-1.7, 0.18, 1.9);
  joker.scale.setScalar(0.92);
  scene.add(joker);
  const { legsFront, torso, torsoFront, head, headFront, fallbackHead, shoulder, gun, shotgun, burst, sniper, launcher, leftArm, tails } = characters.buildJoker(joker);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.1, -1.38);
  gun.add(muzzle);
  const flagMaterial = keepM(new THREE.MeshBasicMaterial({ map: flagTexture, side: THREE.DoubleSide, toneMapped: false }));
  const flag = new THREE.Mesh(keepG(new THREE.PlaneGeometry(0.62, 0.31)), flagMaterial);
  flag.position.set(0, 0.3, -1.6);
  flag.rotation.y = Math.PI / 2;
  flag.scale.setScalar(0.001);
  flag.userData.keep = true;
  gun.add(flag);
  const shotgunMuzzle = new THREE.Object3D();
  shotgunMuzzle.position.set(0, 0.12, -1.8);
  shotgun.add(shotgunMuzzle);
  const burstMuzzle = new THREE.Object3D();
  burstMuzzle.position.set(0, 0.1, -1.73);
  burst.add(burstMuzzle);
  burst.visible = false;
  const sniperMuzzle = new THREE.Object3D();
  sniperMuzzle.position.set(0, 0.09, -2.15);
  sniper.add(sniperMuzzle);
  sniper.visible = false;
  const launcherMuzzle = new THREE.Object3D();
  launcherMuzzle.position.set(0, 0.12, -1.65);
  launcher.add(launcherMuzzle);
  launcher.visible = false;
  bake(joker, { cast: quality.shadows, receive: false });
  // The supplied Joker model replaces the procedural body once it has loaded; until then, or if it fails, the
  // procedural one stays. joker.glb is one skinned mesh, posed and weighted in Blender (right arm forward for the
  // guns, left arm down), with seven bones whose origins sit at this rig's joints. Each bone is attached to the
  // matching joint group, so the engine's walk, aim, head turn and coat-tail flap bend the mesh at the shoulders,
  // hips and neck instead of splitting it. It keeps the scene's painterly shading and ink outline.
  let disposed = false;
  const loads: Promise<unknown>[] = [];
  loads.push(new GLTFLoader().loadAsync("/models/joker/joker.glb").then((gltf) => {
    let source: THREE.SkinnedMesh | undefined;
    gltf.scene.traverse((child) => { if ((child as THREE.SkinnedMesh).isSkinnedMesh) source = child as THREE.SkinnedMesh; });
    const loaded = source?.material as THREE.MeshStandardMaterial | undefined;
    const map = loaded?.map;
    if (disposed || !source || !map) {
      gltf.scene.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        const material = mesh.material as THREE.MeshStandardMaterial;
        material.map?.dispose();
        material.dispose();
      });
      return;
    }
    loaded.dispose();
    keepT(map);
    keepG(source.geometry);
    map.anisotropy = anisotropy;

    // Joints move to the model's own joints (the rig's torso joint is at y 1.1; the torso, head and legs groups
    // face +z like the model, while the arms and tails hang off the torso in the rig's -z frame).
    const hips = new Map(["LegR", "LegL"].map((name, i) => [name, legsFront.getObjectByName(i ? "rightHip" : "leftHip")!]));
    const joints: Record<string, THREE.Object3D> = {
      Torso: torsoFront, Head: headFront, ArmR: shoulder, ArmL: leftArm, Tails: tails, LegR: hips.get("LegR")!, LegL: hips.get("LegL")!,
    };
    const rest = new Map<THREE.Object3D, THREE.Vector3>([
      [torso, new THREE.Vector3(0, 1.1, 0)],
      [head, new THREE.Vector3(0, 2.1813 - 1.1, 0.08)],
      [shoulder, new THREE.Vector3(0.2625, 2 - 1.1, 0.0491)],
      [leftArm, new THREE.Vector3(-0.2625, 2 - 1.1, 0.0491)],
      [tails, new THREE.Vector3(0, 1.4 - 1.1, 0.12)],
      [joints.LegR, new THREE.Vector3(-0.1116, 1.25, -0.0707)],
      [joints.LegL, new THREE.Vector3(0.1116, 1.25, -0.0707)],
    ]);
    // Bind in the rest pose (every joint unrotated). The joints keep their new positions; the engine gets back its
    // rotations and the torso's animated position.
    const saved = [...rest.keys()].map((joint) => [joint, joint.position.clone(), joint.quaternion.clone()] as const);
    rest.forEach((position, joint) => { joint.position.copy(position); joint.quaternion.identity(); });
    const bones = source.skeleton.bones.map((bone) => {
      const own = new THREE.Bone();
      own.name = bone.name;
      joints[bone.name]?.add(own);
      return own;
    });
    const material = kit.paint(0xfffffe, { map, brushAmount: 0.12, rimStrength: 0.24 });
    const body = new THREE.SkinnedMesh(source.geometry, material);
    body.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
    const outline = new THREE.SkinnedMesh(source.geometry, kit.fineInk);
    outline.raycast = () => {};
    for (const mesh of [body, outline]) {
      mesh.frustumCulled = false;
      mesh.userData.keep = true;
    }
    body.castShadow = quality.shadows;
    joker.add(body);
    body.add(outline);
    joker.updateMatrixWorld(true);
    const skeleton = new THREE.Skeleton(bones);
    body.bind(skeleton);
    outline.bind(skeleton, body.bindMatrix);
    saved.forEach(([joint, position, quaternion]) => {
      joint.quaternion.copy(quaternion);
      if (joint === torso) joint.position.copy(position);
    });
    for (const hip of [joints.LegR, joints.LegL]) Object.assign(hip.userData, { y: hip.position.y, z: hip.position.z });

    const hide = (group: THREE.Object3D) => group.children.forEach((child) => {
      if ((child as THREE.Mesh).isMesh && !child.userData.keep) child.visible = false;
    });
    [torsoFront, tails, shoulder, leftArm, joints.LegR, joints.LegL].forEach(hide);
    fallbackHead.visible = false;
  }).catch(() => { /* keep the procedural Joker */ }));

  // The supplied gun models (Sketchfab, CC BY; see docs/envi9-image-sources.md) replace the procedural guns once they
  // load. Each was turned muzzle-forward, scaled, decimated and given one 512 px colour map in Blender, with its origin
  // at the grip and a "Muzzle_<key>" node at the barrel's end, so it sits in the hand and the shots leave its muzzle.
  const guns: { key: string; group: THREE.Group; muzzle: THREE.Object3D }[] = [
    { key: "pistol", group: gun, muzzle },
    { key: "shotgun", group: shotgun, muzzle: shotgunMuzzle },
    { key: "burst", group: burst, muzzle: burstMuzzle },
    { key: "sniper", group: sniper, muzzle: sniperMuzzle },
    { key: "launcher", group: launcher, muzzle: launcherMuzzle },
  ];
  const grip = new THREE.Vector3(0, GUN_GRIP.y, GUN_GRIP.z);
  // Police carry the same models: patrol officers, scouts and riot police a revolver, the heavies a shotgun and the
  // captain the SMG. In the arm's frame the hand is at y -0.64 and the barrel runs down -y (forward once raised).
  const officerGun: Partial<Record<EnemyKind, { key: string; scale: number }>> = {
    patrol: { key: "pistol", scale: 0.8 },
    scout: { key: "pistol", scale: 0.8 },
    shield: { key: "pistol", scale: 0.8 },
    heavy: { key: "shotgun", scale: 0.72 },
    elite: { key: "burst", scale: 0.85 },
  };
  const armOfficers = (key: string, model: THREE.Object3D) => {
    for (const kind of Object.keys(officerGun) as EnemyKind[]) {
      const spec = officerGun[kind]!;
      const squad = enemies.filter((rig) => rig.kind === kind && rig.gun);
      if (spec.key !== key || !squad.length) continue;
      const copy = model.clone();
      copy.position.set(0, -0.64, 0.06);
      copy.rotation.set(-Math.PI / 2, 0, Math.PI);
      copy.scale.setScalar(spec.scale);
      squad[0].gun!.add(copy);
      const outfit = wardrobe.get(kind)!;
      outfit.pieces = [...outfit.pieces.filter((piece) => !piece.gun), ...partsOf(squad[0], copy, true)];
      outfit.geometry = undefined;
      copy.removeFromParent();
      squad.forEach(dress);
    }
    fuser.finish();
  };
  const gunLoader = new GLTFLoader();
  for (const { key, group, muzzle: tip } of guns) {
    loads.push(gunLoader.loadAsync(`/models/guns/${key}.glb`).then((gltf) => {
      const meshes: THREE.Mesh[] = [];
      gltf.scene.traverse((child) => { if ((child as THREE.Mesh).isMesh) meshes.push(child as THREE.Mesh); });
      const release = () => meshes.forEach((mesh) => {
        mesh.geometry.dispose();
        const material = mesh.material as THREE.MeshStandardMaterial;
        material.map?.dispose();
        material.dispose();
      });
      if (disposed || !meshes.length) { release(); return; }
      const model = gltf.scene;
      model.position.copy(grip);
      for (const mesh of meshes) {
        const loaded = mesh.material as THREE.MeshStandardMaterial;
        const map = loaded.map;
        if (map) { keepT(map); map.anisotropy = anisotropy; }
        mesh.material = map ? kit.paint(0xffffff, { map, brushAmount: 0.08, rimStrength: 0.3 }) : kit.paint(loaded.color.getHex());
        loaded.dispose();
        keepG(mesh.geometry);
        mesh.castShadow = quality.shadows;
        mesh.userData.keep = true;
        const outline = new THREE.Mesh(mesh.geometry, kit.fineInk);
        outline.userData.keep = true;
        outline.raycast = () => {};
        mesh.add(outline);
      }
      group.children.forEach((child) => {
        if ((child as THREE.Mesh).isMesh && !child.userData.keep) child.visible = false;
      });
      // Officers get copies before the Joker's version is placed (the copies share geometry and paint).
      armOfficers(key, model);
      group.add(model);
      const end = model.getObjectByName(`Muzzle_${key}`);
      if (end) {
        model.updateMatrixWorld(true);
        tip.position.copy(end.position).applyMatrix4(model.matrix);
        if (key === "pistol") flag.position.set(0, tip.position.y + 0.2, tip.position.z - 0.22);
      }
    }).catch(() => { /* keep the procedural gun */ }));
  }

  const jokerShadow = blob(scene, 0, 0, 1.6, 1.3, 0.03);
  shotgun.visible = false;
  const jokerRig: JokerRig = {
    root: joker,
    torso,
    head,
    shoulder,
    gun,
    leftArm,
    muzzle,
    flag,
    shotgun,
    shotgunMuzzle,
    burst,
    burstMuzzle,
    sniper,
    sniperMuzzle,
    launcher,
    launcherMuzzle,
    tails,
  };

  /* ---------------------------------------------------------------- drifting dust */
  const dustCount = quality.dust;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (random() - 0.5) * 30;
    dustPositions[i * 3 + 1] = random() * 10;
    dustPositions[i * 3 + 2] = -random() * 22 + 4;
  }
  const dustGeometry = keepG(new THREE.BufferGeometry());
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeometry,
    keepM(new THREE.PointsMaterial({ color: 0xcdb8ff, size: 0.07, map: glowTexture, transparent: true, opacity: 0.6, depthWrite: false })),
  );
  scene.add(dust);

  bake(staticRoot, { cast: false, receive: quality.shadows });
  fuseInto(staticRoot, harvest(staticRoot));
  fuser.finish();
  // Stand-ins that keep the Joker model's two shader programs alive, so its arrival never compiles anything mid-round.
  for (const material of [kit.paint(0xfffffe, { map: flagTexture }), kit.fineInk]) {
    const bone = new THREE.Bone();
    const shape = keepG(new THREE.BufferGeometry());
    for (const [name, size] of [["position", 3], ["normal", 3], ["uv", 2], ["skinWeight", 4]] as const)
      shape.setAttribute(name, new THREE.BufferAttribute(new Float32Array(3 * size), size));
    shape.setAttribute("skinIndex", new THREE.BufferAttribute(new Uint16Array(12), 4));
    const stand = new THREE.SkinnedMesh(shape, material);
    stand.add(bone);
    stand.bind(new THREE.Skeleton([bone]));
    stand.visible = false;
    stand.name = "stand-in";
    scene.add(stand);
  }

  /**
   * Draws everything once, however hidden, into a single pixel: every shader program is compiled and every texture and
   * shape uploaded before play. Lights keep their state, because their number is part of each program.
   */
  const warmUp = (camera: THREE.Camera) => {
    const wear = blocks[0].cover[0].wear;
    wear.update(1);
    const changed: [THREE.Object3D, boolean, boolean][] = [];
    scene.traverse((o) => {
      changed.push([o, o.visible, o.frustumCulled]);
      o.visible = true;
      o.frustumCulled = false;
    });
    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, 1, 1);
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
    for (const [o, visible, culled] of changed) {
      o.visible = visible;
      o.frustumCulled = culled;
    }
    wear.update(0);
  };

  /* ---------------------------------------------------------------- layout and ambient life */

  let flickerUntil = 0,
    nextFlicker = 3000,
    lightningAt = 9000,
    lightning = 0;
  /** Ambient animation: a failing street lamp, distant lightning and drifting dust. */
  const update = (time: number, dt: number, still: boolean) => {
    jokerShadow.position.set(joker.position.x, 0.03, joker.position.z + 0.1);
    for (const b of blocks) if (b.block.visible) b.stepDecor(dt, still);
    if (still) return;
    if (time > nextFlicker) {
      flickerUntil = time + 160 + Math.random() * 380;
      nextFlicker = time + 4000 + Math.random() * 7000;
    }
    const flicker = time < flickerUntil ? (Math.sin(time / 23) > 0 ? 0.15 : 0.8) : 1;
    lampLight.intensity = 34 * flicker;
    if (time > lightningAt) {
      lightning = 1;
      lightningAt = time + 14000 + Math.random() * 16000;
    }
    lightning = Math.max(0, lightning - dt / 260);
    const strobe = lightning > 0.55 || (lightning > 0.2 && lightning < 0.35) ? lightning : 0;
    hemi.intensity = 1.32 + strobe * 1.6;
    skylineMaterial.color.setScalar(1 + strobe * 1.5);
    dust.rotation.y = time / 60000;
    dust.position.y = Math.sin(time / 4000) * 0.2;
  };

  return {
    blocks,
    scar,
    arrange,
    follow,
    enemies,
    joker: jokerRig,
    warmUp,
    /** Settles once every model has arrived (or failed). */
    loaded: Promise.all(loads),
    update,
    /** Draw stats helper: how many meshes the street was reduced to. */
    meshCount() {
      let n = 0;
      scene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) n++;
      });
      return n;
    },
    dispose() {
      disposed = true;
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      fuser.dispose();
      moon.shadow.dispose();
      envTarget.dispose();
      scene.environment = null;
      scene.background = null;
    },
  };
}

export type World = ReturnType<typeof buildWorld>;
