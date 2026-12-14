import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Part = { mesh: T.BufferGeometry; material: T.Material; transform: T.Matrix4 };
type Pose = { time: number; motion: number; sprint: boolean; sincePop: number; reduced: boolean };

/** Render the gloves and prop after the level, with their own light and depth. */
export function createViewModel(renderer: T.WebGLRenderer) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(52, 1, .025, 5);
  const rig = new T.Group(), flag = new T.Group();
  scene.add(rig);
  rig.add(flag);
  const round = new RoundedBoxGeometry(1, 1, 1, 2, .15);
  const knob = new T.IcosahedronGeometry(1, 1);
  const cylinder = new T.CylinderGeometry(1, 1, 1, 20);
  const cone = new T.CylinderGeometry(.7, 1, 1, 20, 1, true);
  const rim = new T.TorusGeometry(1, .115, 7, 24);
  const shapes = [round, knob, cylinder, cone, rim];
  const materials: T.Material[] = [];
  function finish(color: number, roughness = .78, metalness = 0) {
    const material = new T.MeshStandardMaterial({ color, roughness, metalness });
    materials.push(material);
    return material;
  }
  const velvet = finish(0x66397f);
  const plum = finish(0x3e2459);
  const seams = finish(0x9b72ad);
  const cuff = finish(0x85904d);
  const bone = finish(0xc9bba4);
  const crease = finish(0x9a847f);
  const brass = finish(0xc18e52, .4, .35);
  const verdigris = finish(0x66927b, .55, .18);
  const black = finish(0x251b28);
  const ruby = finish(0xbd4563, .4);
  const parts: Part[] = [];
  const transform = new T.Object3D();
  function piece(mesh: T.BufferGeometry, material: T.Material, position: number[], scale: number[], euler: number[] = [0, 0, 0]) {
    transform.position.set(position[0], position[1], position[2]);
    transform.scale.set(scale[0], scale[1], scale[2]);
    transform.rotation.set(euler[0], euler[1], euler[2]);
    transform.updateMatrix();
    parts.push({ mesh, material, transform: transform.matrix.clone() });
  }
  function sleeve(x: number, z: number, left: boolean) {
    const angle = left ? -.58 : .37;
    piece(round, velvet, [x, -.128, z], [.143, .128, .29], [.21, angle, -.12]);
    piece(round, plum, [x + (left ? .031 : -.037), -.09, z - .046], [.036, .059, .20], [.19, angle, -.12]);
    for (const shift of [-.041, -.018, .047]) {
      piece(round, seams, [x + shift, -.067, z + shift * .32], [.005, .004, .154], [.21, angle, -.12]);
    }
    piece(round, cuff, [x + (left ? .057 : -.044), -.103, z - .109], [.137, .115, .05], [.21, angle, -.13]);
    piece(knob, brass, [x + (left ? .023 : -.001), -.056, z - .114], [.015, .009, .014]);
  }

  // The right palm grips the handle; the left glove supports the brass bell.
  sleeve(.174, .224, false);
  sleeve(-.214, .022, true);
  piece(round, bone, [.104, -.071, .045], [.113, .112, .14], [.12, .28, -.3]);
  piece(round, bone, [-.113, -.058, -.151], [.125, .087, .142], [.03, -.39, .37]);
  for (let i = 0; i < 4; i++) {
    const y = -.103 + i * .021;
    piece(round, bone, [.057, y, -.008 + i * .004], [.104 - i * .011, .021, .043], [.05, .12, .14]);
    piece(round, crease, [.087, y + .012, .005 + i * .004], [.025, .003, .026], [0, .11, .16]);
    piece(round, bone, [-.11 + i * .021, -.013 + i * .002, -.19 - i * .012], [.021, .047, .066 - i * .004], [.5, -.35, .18]);
  }
  piece(round, bone, [.125, -.024, -.016], [.042, .089, .064], [.52, -.4, -.62]);
  piece(round, bone, [-.055, -.027, -.085], [.032, .056, .071], [.47, .27, -.65]);

  // Engraved purple toy receiver, green carnival accents, bell and a wind-up dial.
  piece(round, plum, [.03, .023, -.057], [.103, .16, .105], [-.29, 0, -.1]);
  piece(round, velvet, [.028, .056, -.121], [.123, .106, .24]);
  piece(round, verdigris, [.028, .102, -.164], [.087, .024, .173]);
  piece(round, brass, [.092, .057, -.136], [.015, .055, .164]);
  piece(round, black, [.102, .057, -.136], [.009, .036, .141]);
  for (let i = 0; i < 5; i++) {
    piece(round, brass, [.108, .058, -.195 + i * .029], [.005, .016, .016], [Math.PI / 4, 0, 0]);
  }
  piece(cylinder, brass, [.026, .054, -.253], [.044, .052, .044], [Math.PI / 2, 0, 0]);
  piece(cone, brass, [.026, .054, -.302], [.079, .112, .079], [Math.PI / 2, 0, 0]);
  piece(rim, brass, [.026, .054, -.359], [.078, .078, .078]);
  piece(cylinder, black, [.026, .054, -.334], [.062, .011, .062], [Math.PI / 2, 0, 0]);
  piece(cylinder, brass, [.105, .044, -.067], [.028, .031, .028], [0, 0, Math.PI / 2]);
  piece(knob, ruby, [.125, .044, -.067], [.011, .016, .016]);
  piece(knob, verdigris, [.028, .116, -.219], [.017, .013, .022]);
  piece(rim, plum, [.03, -.06, -.102], [.042, .051, .025], [0, Math.PI / 2, 0]);

  const batches = new Map<T.Material, T.BufferGeometry[]>();
  for (const part of parts) {
    const batch = batches.get(part.material) ?? [];
    const geometry = part.mesh.index ? part.mesh.toNonIndexed() : part.mesh.clone();
    batch.push(geometry.applyMatrix4(part.transform));
    batches.set(part.material, batch);
  }
  const merged: T.BufferGeometry[] = [];
  for (const [material, batch] of batches) {
    const geometry = mergeGeometries(batch);
    batch.forEach(item => item.dispose());
    if (!geometry) continue;
    merged.push(geometry);
    rig.add(new T.Mesh(geometry, material));
  }
  const stem = new T.Mesh(round, brass);
  stem.position.set(.027, .052, -.43); stem.scale.set(.012, .012, .15); flag.add(stem);
  const paper = document.createElement("canvas");
  paper.width = 128; paper.height = 64;
  const ctx = paper.getContext("2d")!;
  ctx.fillStyle = "#d7ef96"; ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = "#2a2135"; ctx.lineWidth = 4; ctx.strokeRect(4, 4, 120, 56);
  ctx.fillStyle = "#312035"; ctx.font = "900 32px Georgia"; ctx.textAlign = "center"; ctx.fillText("POP!", 64, 43);
  const flagTexture = new T.CanvasTexture(paper);
  flagTexture.colorSpace = T.SRGBColorSpace;
  const flagMaterial = new T.MeshBasicMaterial({ map: flagTexture, side: T.DoubleSide });
  materials.push(flagMaterial);
  const flagShape = new T.PlaneGeometry(.17, .088);
  const banner = new T.Mesh(flagShape, flagMaterial);
  banner.position.set(.104, .097, -.505); flag.add(banner);

  const fill = new T.HemisphereLight(0xcbe1eb, 0x70558a, 1.77);
  const warm = new T.DirectionalLight(0xffdeb8, 1.78);
  warm.position.set(-.7, 1.5, 1);
  const cool = new T.DirectionalLight(0x9db4fb, .8);
  cool.position.set(1, .7, -1);
  scene.add(fill, warm, cool);

  return {
    resize(aspect: number) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    draw({ time, motion, sprint, sincePop, reduced }: Pose) {
      const portrait = camera.aspect < .85;
      const scale = T.MathUtils.clamp(camera.aspect / .78, .51, .88);
      const pace = time * (sprint ? 14 : 9);
      const sway = reduced ? 0 : Math.min(.013, motion * .004);
      const pop = Math.max(0, 1 - sincePop / .28);
      rig.scale.setScalar(scale);
      rig.position.set(
        portrait ? camera.aspect * .15 + .017 + Math.sin(pace) * sway : .215 + Math.sin(pace) * sway,
        (portrait ? -.208 : -.226) + Math.abs(Math.cos(pace)) * sway + (reduced ? 0 : pop * .018),
        -.76 + (reduced ? 0 : pop * .057),
      );
      rig.rotation.set(.014 + (reduced ? 0 : pop * .15), -.08, -.085);
      flag.visible = sincePop < .44;
      flag.rotation.y = reduced ? 0 : Math.sin(sincePop * 32) * .20;
      renderer.clearDepth();
      renderer.autoClear = false;
      renderer.render(scene, camera);
      renderer.autoClear = true;
    },
    dispose() {
      [...shapes, ...merged, flagShape].forEach(item => item.dispose());
      materials.forEach(item => item.dispose());
      flagTexture.dispose();
      scene.clear();
    },
  };
}
