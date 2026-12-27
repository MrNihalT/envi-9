import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createFigure } from "./figures";
import { workshop } from "./meshWorkshop";
import { inkMaterial } from "../painterly/material";

const ease = (start: number, end: number, t: number) => T.MathUtils.smoothstep(t, start, end);
const lerp = T.MathUtils.lerp;

/** Glazed asylum tiles for the cell walls, drawn once. */
function tileTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1a2120";
  g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
    const v = 150 + ((r * 5 + k * 3) % 4) * 9;
    g.fillStyle = `rgb(${v - 18},${v},${v - 22})`;
    g.fillRect(k * 64 + 3, r * 64 + 3, 58, 58);
    const shine = g.createLinearGradient(0, r * 64, 0, r * 64 + 64);
    shine.addColorStop(0, "rgba(255,255,255,.16)");
    shine.addColorStop(1, "rgba(0,0,0,.18)");
    g.fillStyle = shine;
    g.fillRect(k * 64 + 3, r * 64 + 3, 58, 58);
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(30,24,16,${Math.random() * .08})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 9, 2 + Math.random() * 9);
  }
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  return texture;
}

/**
 * The capture's second shot: the Joker (the supplied 3D model) behind the bars of an Arkham cell, rattling them and
 * laughing, while Batman (the game's own figure) walks up outside and the camera pulls back. The set was built and
 * exported from Blender (the joker-rig.blend in the design-source 3d/joker folder, scene "ENVI9 Busted"); positions here follow it.
 * Assets load in the background as soon as this is created; until they arrive the shot shows what is ready.
 */
export function createCell(renderer: T.WebGLRenderer) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x07080c);
  scene.fog = new T.Fog(0x07080c, 5, 11);
  const camera = new T.PerspectiveCamera(32, 16 / 9, .05, 30);
  const owned: { dispose(): void }[] = [];
  const own = <O extends { dispose(): void }>(item: O) => (owned.push(item), item);
  let disposed = false;

  scene.add(new T.HemisphereLight(0x9fb3a9, 0x1c1622, .7));
  const cellGlow = new T.PointLight(0xb4ffb0, 7, 4.2, 1.6);
  cellGlow.position.set(-.7, 2.7, -.85);
  const face = new T.SpotLight(0xffe4c4, 36, 7, .3, .45, 1.4);
  face.position.set(-.3, 2.4, 2.4);
  face.target.position.set(-.55, 1.55, -.45);
  const rim = new T.SpotLight(0x8cb2ff, 30, 7, .55, .5, 1.4);
  rim.position.set(1.9, 2.9, -.9);
  rim.target.position.set(.86, 1.35, .32);
  const fill = new T.DirectionalLight(0x9b8ce8, .45);
  fill.position.set(1.5, 2, 3);
  scene.add(cellGlow, face, face.target, rim, rim.target, fill);

  const floor = new T.Mesh(own(new T.PlaneGeometry(9, 9)), own(new T.MeshStandardMaterial({ color: 0x111215, roughness: .5, metalness: .1 })));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  // Batman walks in along the corridor outside the cell.
  const shop = workshop();
  const bat = createFigure(shop, scene, "batman");

  // The Joker's skeleton (bones Torso, Head, ArmR, ArmL, ...), posed each frame from its rest pose.
  let joker: { root: T.Object3D; bones: Map<string, T.Bone>; rest: Map<T.Bone, T.Quaternion> } | null = null;
  const loader = new GLTFLoader();
  const textures = new T.TextureLoader();

  const set = loader.loadAsync("/models/lockdown/cell.glb").then((gltf) => {
    if (disposed) return;
    const tiles = own(tileTexture());
    const groups = new Map<T.Material, T.BufferGeometry[]>();
    const walls: T.Mesh[] = [];
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((child) => {
      const mesh = child as T.Mesh;
      if (!mesh.isMesh) return;
      if (/^Cell(Back|Left)/.test(mesh.name)) { walls.push(mesh); return; }
      const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      const material = mesh.material as T.Material;
      groups.set(material, [...(groups.get(material) ?? []), geometry]);
    });
    // Bars, rails and the rest of the set share a few materials: merge them into one mesh each.
    for (const [material, list] of groups) {
      const merged = mergeGeometries(list.map((g) => g.index ? g.toNonIndexed() : g), false);
      list.forEach((g) => g.dispose());
      if (!merged) continue;
      own(merged); own(material);
      scene.add(new T.Mesh(merged, material));
    }
    for (const wall of walls) {
      const material = own(new T.MeshStandardMaterial({ map: tiles.clone(), roughness: .32 }));
      own(material.map!);
      material.map!.repeat.set(wall.name.startsWith("CellBack") ? 7 : 5, 10);
      material.map!.needsUpdate = true;
      own(wall.geometry);
      (wall.material as T.Material).dispose();
      wall.material = material;
      wall.removeFromParent();
      wall.applyMatrix4(gltf.scene.matrixWorld);
      scene.add(wall);
    }
  }).catch(() => { /* the shot still plays without the set */ });

  const actor = Promise.all([
    loader.loadAsync("/models/joker/joker.glb"),
    textures.loadAsync("/models/joker/joker-normal.webp"),
  ]).then(([gltf, normalMap]) => {
    let source: T.SkinnedMesh | undefined;
    gltf.scene.traverse((child) => { if ((child as T.SkinnedMesh).isSkinnedMesh) source = child as T.SkinnedMesh; });
    const loaded = source?.material as T.MeshStandardMaterial | undefined;
    if (disposed || !source || !loaded?.map) { normalMap.dispose(); return; }
    own(source.geometry); own(loaded.map); own(normalMap);
    loaded.map.anisotropy = 4;
    const material = own(new T.MeshStandardMaterial({ map: loaded.map, normalMap, normalScale: new T.Vector2(.8, .8), roughness: .62, metalness: 0 }));
    loaded.dispose();
    source.material = material;
    source.frustumCulled = false;
    const ink = new T.SkinnedMesh(source.geometry, own(inkMaterial(0x120c18, .012, .3)));
    ink.bind(source.skeleton, source.bindMatrix);
    ink.frustumCulled = false;
    ink.raycast = () => {};
    source.parent!.add(ink);
    ink.position.copy(source.position); ink.quaternion.copy(source.quaternion); ink.scale.copy(source.scale);
    const root = gltf.scene;
    root.scale.setScalar(.76);
    root.position.set(-.62, 0, -.56);
    const bones = new Map(source.skeleton.bones.map((bone) => [bone.name, bone]));
    joker = { root, bones, rest: new Map(source.skeleton.bones.map((bone) => [bone, bone.quaternion.clone()])) };
    scene.add(root);
  }).catch(() => { /* the shot still plays with Batman and the set */ });

  const euler = new T.Euler(0, 0, 0, "YXZ"), turn = new T.Quaternion(), world = new T.Quaternion(), parent = new T.Quaternion();
  /** Rotates a bone about axes in the Joker's own frame (x right, y up, z front), on top of its current pose. */
  function rotate(name: string, x: number, y: number, z: number) {
    const bone = joker!.bones.get(name);
    if (!bone) return;
    bone.parent!.updateWorldMatrix(true, false);
    bone.updateWorldMatrix(false, false);
    const frame = joker!.root.getWorldQuaternion(new T.Quaternion());
    bone.getWorldQuaternion(world).premultiply(frame.clone().invert());
    bone.parent!.getWorldQuaternion(parent).premultiply(frame.invert());
    turn.setFromEuler(euler.set(x, y, z));
    bone.quaternion.copy(parent.invert().multiply(turn).multiply(world));
    bone.updateMatrixWorld(true);
  }

  const shot = {
    /** Settles once everything that can load has loaded. */
    loaded: Promise.all([set, actor]),
    /** Draws the shot once behind the loading screen, so its shaders, pictures and models are all on the graphics card. */
    warm() {
      const hidden: T.Object3D[] = [];
      scene.traverse(node => { if (node.frustumCulled) { node.frustumCulled = false; hidden.push(node); } });
      shot.draw(0, 1.5);
      hidden.forEach(node => { node.frustumCulled = true; });
    },
    /** progress runs 0 → 1 across the shot. */
    draw(progress: number, aspect: number) {
      const p = T.MathUtils.clamp(progress, 0, 1);
      const walk = ease(.12, .7, p);
      const arrived = p > .7;
      const laugh = ease(.28, .42, p);
      const time = p * 3.6;

      if (joker) {
        joker.rest.forEach((q, bone) => bone.quaternion.copy(q));
        joker.root.updateMatrixWorld(true);
        // He grips the bars, rattles them as Batman approaches, then throws his head back laughing.
        const rattle = (1 - laugh) * Math.sin(time * 26) * .05;
        const shake = laugh * Math.sin(time * 19) * .035;
        rotate("Torso", .07 + rattle * .6 - laugh * .06, Math.sin(time * 2.4) * .04, shake);
        rotate("ArmR", .12 + rattle, .1, 0);
        rotate("ArmL", -1.42 + rattle, -.1, 0);
        const look = lerp(.15, .58, ease(.2, .55, p));
        rotate("Head", -.06 - laugh * (.08 + Math.abs(Math.sin(time * 9)) * .1), look, -.12 + shake * 2);
      }

      // Batman enters from the right of the corridor and stops outside the cell, facing it.
      const from = new T.Vector3(2.1, 0, 1.25), to = new T.Vector3(.86, 0, .32);
      bat.root.position.lerpVectors(from, to, walk);
      // Figures face -z when unrotated.
      const heading = Math.atan2(from.x - to.x, from.z - to.z);
      bat.root.rotation.y = lerp(heading, 1.2, ease(.6, .78, p));
      bat.pose({ mode: arrived ? "idle" : "walk", time, stride: walk * Math.PI * 2.6, reduced: false });

      // The camera starts on the Joker through the bars and pulls back to show Batman outside.
      const pull = ease(.05, .85, p);
      const wide = aspect < 1 ? Math.min(1.7, 1 / aspect) : 1;
      camera.aspect = aspect;
      camera.fov = aspect < 1 ? Math.min(68, 2 * T.MathUtils.radToDeg(Math.atan(Math.tan(T.MathUtils.degToRad(15.7)) * wide))) : 31.4;
      camera.updateProjectionMatrix();
      const portrait = aspect < 1;
      camera.position.set(lerp(-.55, portrait ? .04 : -.35, pull), lerp(1.56, 1.45, pull), lerp(1.25, 3.3 + (wide - 1) * 1.1, pull));
      camera.lookAt(lerp(-.6, portrait ? .06 : .05, pull), lerp(1.52, portrait ? 1.25 : 1.32, pull), lerp(-.5, -.2, pull));
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      owned.forEach((item) => item.dispose());
      shop.dispose();
      scene.clear();
    },
  };
  return shot;
}
