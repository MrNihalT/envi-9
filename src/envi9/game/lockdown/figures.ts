import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Vec, Workshop } from "./meshWorkshop";
import { paintBrushField, paintFabric, paintSkin, type FabricSpec, type SkinSpec } from "../painterly/brush";
import { inkMaterial, painterlyMaterial, paintRamp } from "../painterly/material";
import { stepLength } from "./guards";
import { headSurface, sculptBody, sculptHand, sculptHead, type Ring } from "../painterly/sculpt";

export type Role = "batman" | "harley" | "orderly";
type Pose = {
  mode: "calm" | "alert" | "search" | "capture";
  time: number;
  /** Steps taken so far, and speed in metres a second. */
  paces?: number;
  speed?: number;
  /** How far the head is turned, and how far down the body is. */
  look?: number;
  crouch?: number;
  intensity?: number;
  reduced: boolean;
};
/** The longest stretch of floor one planted foot covers. */
const PLANTED = .66;

const FACE = Math.PI;
const FRONT: Vec = [0, FACE, 0];
const INK = .0062;

/**
 * Every figure shares one painted picture. Each tile holds a cloth or skin already repeated as often as the garment
 * needs it; plain colours use the white tile and keep their colour in the geometry.
 */
const TILES = {
  plain: null,
  batCoat: { base: 0x384652, pattern: "herringbone", patternColor: 0x46545f, seams: [.25, .75], folds: [.4, .7], energy: .5, repeat: [3, 3] },
  cape: { base: 0x171e2b, folds: [.3, .6, .85], energy: .7, grime: .4, repeat: [3, 2] },
  harleyCoat: { base: 0x813748, pattern: "diamond", alt: 0x2c2232, folds: [.35, .65], energy: .5, repeat: [2, 3] },
  tunic: { base: 0x9fb3b4, pattern: "knit", folds: [.3, .65], seams: [.5], energy: .5, grime: .3, repeat: [2, 2] },
  batSkin: { base: 0xbc9e84, stubble: .6, seed: 2 },
  harleySkin: { base: 0xe1c0a9, seed: 6 },
  staffSkin: { base: 0xb98f73, stubble: .3, seed: 8 },
} as const;
type TileName = keyof typeof TILES;
type Paint = { tile: TileName; color: number; glow?: number };
const ATLAS = 1024, GRID = 4, TILE = ATLAS / GRID, INSET = 5 / ATLAS;
const plain = (color: number, glow?: number): Paint => ({ tile: "plain", color, glow });
const cloth = (tile: TileName): Paint => ({ tile, color: 0xffffff });

function paintAtlas(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, ATLAS, ATLAS);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TILE;
  const tile = canvas.getContext("2d", { willReadFrequently: true })!;
  Object.values(TILES).forEach((spec, i) => {
    if (!spec) return;
    const x = i % GRID * TILE, y = Math.floor(i / GRID) * TILE;
    const [across, down] = "repeat" in spec ? spec.repeat : [1, 1];
    if ("repeat" in spec) {
      paintFabric(tile, TILE, { seed: 101 + i, ...spec } as unknown as FabricSpec);
    } else paintSkin(tile, TILE, spec as SkinSpec);
    for (let a = 0; a < across; a++) for (let b = 0; b < down; b++) ctx.drawImage(canvas, x + a * TILE / across, y + b * TILE / down, TILE / across, TILE / down);
  });
}

/** Shadows lean towards the asylum's teal and rims pick up its cold corridor light, so figures sit inside the ward. */
type Studio = { atlas: T.Texture; brush: T.Texture; ramp: T.Texture; ink: T.Material; shapes: Map<string, T.BufferGeometry> };
const studios = new WeakMap<Workshop, Studio>();
export function studioFor(shop: Workshop): Studio {
  let studio = studios.get(shop);
  if (!studio) {
    const atlas = shop.texture(ATLAS, ATLAS, paintAtlas);
    atlas.colorSpace = T.SRGBColorSpace;
    atlas.anisotropy = 2;
    const brush = shop.keepTexture(new T.DataTexture(paintBrushField(256), 256, 256, T.RGBAFormat));
    brush.wrapS = brush.wrapT = T.RepeatWrapping;
    brush.magFilter = T.LinearFilter; brush.minFilter = T.LinearMipmapLinearFilter; brush.generateMipmaps = true;
    brush.needsUpdate = true;
    studio = { atlas, brush, ramp: shop.keepTexture(paintRamp()), ink: shop.material(inkMaterial(0x15121b, INK)), shapes: new Map() };
    studios.set(shop, studio);
  }
  return studio;
}
/** Lets a second workshop (the distant models) use the pictures that the first one painted. */
export function shareStudio(from: Workshop, to: Workshop) { studios.set(to, { ...studioFor(from), shapes: new Map() }); }

type Outline = "bold" | "fine" | "none";
type Bin = { bone: T.Bone; outline: Outline; turn: T.Matrix4 | null; parts: ReturnType<typeof collector> };
const collector = (shop: Workshop) => shop.collect<Paint>();

/** Gathers shapes on bones, then welds them into one mesh whose every vertex follows a bone. */
function createRig(shop: Workshop, root: T.Object3D) {
  const bones: T.Bone[] = [], bins: Bin[] = [], ready: { geometry: T.BufferGeometry; outline: boolean }[] = [];
  const studio = studioFor(shop);
  function bone(parent: T.Object3D | null, at: Vec) {
    const joint = new T.Bone();
    joint.position.set(...at);
    (parent ?? root).add(joint);
    bones.push(joint);
    return joint;
  }
  function parts(joint: T.Bone, outline: Outline, turn?: Vec) {
    const list = collector(shop);
    list.outlined(outline !== "none");
    bins.push({ bone: joint, outline, turn: turn ? new T.Matrix4().makeRotationFromEuler(new T.Euler(...turn)) : null, parts: list });
    return list;
  }
  /** Colours a shape, points it at its tile, and ties it to a bone (or to bones chosen for each vertex). */
  function dress(part: T.BufferGeometry, paint: Paint, weights: number | ((i: number) => [number, number, number, number])) {
    const count = part.attributes.position.count;
    const color = new T.Color(paint.color).multiplyScalar(paint.glow ?? 1);
    const colors = new Float32Array(count * 3), index = new Uint16Array(count * 4), weight = new Float32Array(count * 4);
    const slot = Object.keys(TILES).indexOf(paint.tile);
    const uv = part.attributes.uv;
    const size = 1 / GRID - INSET * 2, left = slot % GRID / GRID + INSET, top = 1 - (Math.floor(slot / GRID) + 1) / GRID + INSET;
    for (let i = 0; i < count; i++) {
      color.toArray(colors, i * 3);
      const u = uv.getX(i), v = uv.getY(i);
      uv.setXY(i, left + size * Math.min(1, Math.max(0, u)), top + size * Math.min(1, Math.max(0, v)));
      if (typeof weights === "number") { index[i * 4] = weights; weight[i * 4] = 1; continue; }
      const [a, b, wa, wb] = weights(i);
      index[i * 4] = a; index[i * 4 + 1] = b; weight[i * 4] = wa; weight[i * 4 + 1] = wb;
    }
    part.setAttribute("color", new T.BufferAttribute(colors, 3));
    part.setAttribute("skinIndex", new T.BufferAttribute(index, 4));
    part.setAttribute("skinWeight", new T.BufferAttribute(weight, 4));
    return part;
  }
  function finish() {
    root.updateMatrixWorld(true);
    const inverse = root.matrixWorld.clone().invert(), matrix = new T.Matrix4();
    for (const { bone: joint, outline, turn, parts: list } of bins) {
      matrix.multiplyMatrices(inverse, joint.matrixWorld);
      if (turn) matrix.multiply(turn);
      const id = bones.indexOf(joint);
      list.drain((part, paint, ink) => {
        part.applyMatrix4(matrix);
        dress(part, paint, id);
        ready.push({ geometry: part, outline: false });
        if (!ink || shop.coarse) return;
        const shell = part.clone();
        if (outline === "fine") {
          // The outline shader pushes every edge out by one width; starting further in leaves a thinner line.
          const { position, normal } = shell.attributes;
          for (let i = 0; i < position.count; i++) {
            position.setXYZ(i, position.getX(i) - normal.getX(i) * INK * .58, position.getY(i) - normal.getY(i) * INK * .58, position.getZ(i) - normal.getZ(i) * INK * .58);
          }
        }
        ready.push({ geometry: shell, outline: true });
      });
    }
    const skeleton = new T.Skeleton(bones);
    // Its own material, so a figure standing in a dark room can be dimmed; the shader program is shared.
    const paint = shop.material(painterlyMaterial({
      map: studio.atlas, brush: studio.brush, ramp: studio.ramp, shade: 0xb6cad6, rim: 0xbcd6ff, rimStrength: .2,
      brushAmount: .26, brushScale: 13, vary: .2, vertexColors: true,
    }));
    const mesh = (outline: boolean, material: T.Material) => {
      const list = ready.filter(item => item.outline === outline).map(item => item.geometry);
      if (!list.length) return null;
      const merged = shop.geometry(mergeGeometries(list)!);
      list.forEach(item => item.dispose());
      if (outline) for (const name of ["color", "uv"]) merged.deleteAttribute(name);
      const result = new T.SkinnedMesh(merged, material);
      root.add(result);
      result.bind(skeleton, root.matrixWorld);
      // Limbs swing outside the resting bounds; the scene already decides which figures are worth drawing.
      result.frustumCulled = false;
      return result;
    };
    const meshes = [mesh(false, paint), mesh(true, studio.ink)].filter(item => item !== null);
    return { paint, meshes, bones };
  }
  return { bone, parts, dress, finish, bones, loose: (geometry: T.BufferGeometry) => ready.push({ geometry, outline: false }) };
}
type Rig = ReturnType<typeof createRig>;

const chestMark = [
  [-.21, .041], [-.14, .053], [-.072, .025], [-.036, .029], [-.021, .062],
  [0, .043], [.021, .062], [.036, .029], [.072, .025], [.14, .053], [.21, .041],
  [.17, -.011], [.102, -.006], [.074, -.038], [.038, -.026], [0, -.076],
  [-.038, -.026], [-.074, -.038], [-.102, -.006], [-.17, -.011],
] as const;

/** The cape hangs from the shoulders on a short chain of bones. Both faces are real, so it needs no second material. */
function sculptCape(shop: Workshop, rig: Rig, body: T.Bone) {
  const columns = shop.pick(19, 13, 8), rows = shop.pick(11, 8, 5), links = 3;
  const chain: T.Bone[] = [];
  for (let i = 0; i < links; i++) chain.push(rig.bone(chain[i - 1] ?? body, i ? [0, -.46, .04] : [0, 1.52, .17]));
  const first = rig.bones.indexOf(chain[0]), anchor = rig.bones.indexOf(body);
  const positions: number[] = [], uv: number[] = [], fall: number[] = [];
  for (let y = 0; y < rows; y++) {
    const drop = y / (rows - 1);
    for (let x = 0; x < columns; x++) {
      const u = x / (columns - 1) * 2 - 1;
      const fold = Math.cos(u * Math.PI * 4.5) * (.017 + drop * .04);
      const scallop = drop ** 7 * (.055 + .085 * Math.cos(u * Math.PI * 5));
      positions.push(u * (.38 + .205 * drop), 1.62 - drop * 1.51 + scallop - Math.abs(u) * (.071 + drop * .045), .17 + .142 * drop + fold);
      uv.push(x / (columns - 1), 1 - drop);
      fall.push(drop);
    }
  }
  const front: number[] = [], back: number[] = [];
  for (let y = 0; y < rows - 1; y++) for (let x = 0; x < columns - 1; x++) {
    const a = y * columns + x;
    front.push(a, a + columns, a + 1, a + 1, a + columns, a + columns + 1);
    back.push(a, a + 1, a + columns, a + 1, a + columns + 1, a + columns);
  }
  for (const index of [front, back]) {
    const sheet = new T.BufferGeometry();
    sheet.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    sheet.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    sheet.setIndex(index);
    sheet.computeVertexNormals();
    const loose = sheet.toNonIndexed();
    sheet.dispose();
    rig.loose(rig.dress(loose, cloth("cape"), i => {
      // The collar stays with the shoulders; below it, each row blends between two neighbouring bones.
      const t = Math.max(0, fall[index[i]] * (links + .25) - .25), link = Math.min(links - 1, Math.floor(t));
      const blend = t === 0 ? 0 : Math.min(1, t - link);
      return [link ? first + link - 1 : anchor, first + link, 1 - blend, blend];
    }));
  }
  return chain;
}

const HEAD = { width: .322, height: .41, depth: .278 }, CENTRE = .057, DROP = .28;
/** A skull with a jaw, cheekbones, brow and sockets, sized so the painted features sit on it. */
function skullFor(shop: Workshop, role: Role) {
  const { shapes } = studioFor(shop);
  let head = shapes.get(role);
  if (!head) {
    head = shop.geometry(sculptHead({
      ...HEAD, segments: shop.pick(20, 14, 10),
      jaw: role === "batman" ? .16 : role === "orderly" ? .22 : .3,
      chin: role === "batman" ? .16 : .1, cheek: .12, brow: .08, socket: .06, asym: .03,
      // Batman's skull is the cowl; his bare chin is a separate piece below it. The others' heads carry the jaw.
      drop: role === "batman" ? 0 : DROP,
    }));
    shapes.set(role, head);
  }
  return head;
}

function palette(role: Role) {
  if (role === "batman") return {
    coat: cloth("batCoat"), ink: plain(0x151d28), trim: plain(0x565e67), skin: cloth("batSkin"), face: cloth("batSkin"),
    detail: plain(0x927639), light: plain(0xc9ddef, 2.4),
  };
  if (role === "orderly") return {
    coat: cloth("tunic"), ink: plain(0x35424a), trim: plain(0xd9d3bd), skin: cloth("staffSkin"), face: cloth("staffSkin"),
    detail: plain(0xb39a5e), light: plain(0xe6e9e2),
  };
  return {
    coat: cloth("harleyCoat"), ink: plain(0x282331), trim: plain(0xca7181), skin: cloth("harleySkin"), face: cloth("harleySkin"),
    detail: plain(0xc5a776), light: plain(0xf9e7d4),
  };
}

/** Features are drawn looking along +z in head space; the rig turns them to face the way the figure walks. */
function makeFace(shop: Workshop, rig: Rig, bone: T.Bone, role: Role, paint: ReturnType<typeof palette>) {
  const { skin, ink, coat, trim, light, detail } = paint;
  const front: Vec = [0, FACE, 0];
  const face = rig.parts(bone, "none", front);
  // Only the skull is outlined; cheeks, lids and lips stay as painted forms on it.
  const shell = rig.parts(bone, "fine", front);
  const shadow = plain(0x86716a);
  shell.add(skullFor(shop, role), role === "batman" ? ink : paint.face, [0, .057, -.016]);
  if (role === "batman") face.add(shop.orb, skin, [0, -.192, -.016], [.068, .109, .069]);
  if (role === "batman") {
    face.panel([[-.113, -.031], [-.065, -.045], [0, -.041], [.064, -.046], [.111, -.027],
      [.107, -.101], [.057, -.14], [-.058, -.14], [-.105, -.10]], skin, [0, .023, .121], .012, .008);
    for (const side of [-1, 1]) {
      face.panel([[side * .073, .139], [side * .132, .142], [side * .128, .314], [side * .064, .21]],
        ink, [0, .003, -.059], .044, .008);
      face.add(shop.orb, coat, [side * .101, .117, .035], [.061, .062, .095], [0, 0, side * .16]);
      face.panel([[side * .031, .079], [side * .118, .103], [side * .093, .066]],
        light, [0, .025, .125], .003, .001);
      face.line(trim, [[side * .025, .114, .127], [side * .091, .135, .114], [side * .128, .155, .053]], .0035);
    }
    face.panel([[-.029, .068], [0, .107], [.029, .068], [.016, .001], [-.012, -.004]],
      ink, [0, .02, .139], .010, .006);
    face.line(shadow, [[-.048, -.058, .144], [.006, -.064, .148], [.046, -.057, .144]], .0032);
  } else {
    // Every feature sits on the skull's own surface, so nothing floats in front of the face in profile.
    const on = (x: number, y: number) => headSurface(HEAD, x, y < CENTRE ? (y - CENTRE) / (1 + DROP) : y - CENTRE) - .016;
    const harley = role === "harley", eye = .078, iris = plain(harley ? 0x4f86a8 : 0x5d4a38), white = plain(0xf1ebdf);
    const lips = plain(harley ? 0xb3283c : 0x9a6a5c), blush = plain(0xe0b3a4);
    for (const side of [-1, 1]) {
      const x = side * .058, z = on(x, eye);
      face.add(shop.orb, harley ? plain(side < 0 ? 0xb8506a : 0x4f7fa6) : shadow, [side * .061, eye + .006, z - .010], [.037, .026, .014], [0, side * .35, 0]);
      face.add(shop.orb, white, [x, eye, z - .003], [.026, .0145, .012], [0, side * .3, 0]);
      face.add(shop.bead, iris, [side * .056, eye, z + .007], [.0105, .0125, .004]);
      face.add(shop.bead, ink, [side * .056, eye, z + .0095], [.005, .0065, .003]);
      face.line(ink, [[side * .031, eye + .006, on(.031, eye) + .001], [x, eye + .017, z + .006], [side * .090, eye + .009, on(.090, eye) + .001]], harley ? .0036 : .0026);
      face.line(harley ? plain(0x8a6a3c) : plain(0x4a3a31), [[side * .030, eye + .040, on(.030, eye + .040) + .002], [side * .062, eye + .052, on(.062, eye + .052) + .003], [side * .098, eye + .042, on(.098, eye + .042) + .002]], .0046);
      if (harley) face.add(shop.orb, blush, [side * .088, .012, on(.088, .012) - .009], [.030, .022, .012], [0, side * .7, 0]);
      face.add(shop.orb, skin, [side * .156, .050, -.028], [.014, .034, .022], [0, 0, -side * .15]);
    }
    face.add(shop.orb, skin, [0, .050, on(0, .050) + .001], [.012, .040, .014]);
    face.add(shop.bead, skin, [0, .020, on(0, .020) + .006], [.017, .013, .015]);
    const mouth = -.040, front = on(0, mouth);
    face.add(shop.orb, lips, [0, mouth + .006, front - .001], [.030, .0075, .008]);
    face.add(shop.orb, lips, [0, mouth - .008, front - .001], [.026, .0095, .009]);
    face.line(plain(0x4a1f28), [[-.031, mouth + (harley ? .006 : .001), on(.031, mouth) + .003], [0, mouth - .001, front + .007], [.031, mouth + (harley ? .008 : .001), on(.031, mouth) + .003]], .0021);
    if (harley) {
      // Blonde hair swept over the forehead, and two tied bunches with dyed ends.
      shell.add(shop.orb, detail, [0, .135, -.045], [.171, .142, .150]);
      shell.add(shop.orb, detail, [0, .055, -.085], [.146, .150, .098]);
      for (const [from, to] of ([[-.05, -.138], [.04, .142], [-.03, -.105], [.03, .108], [-.01, -.070], [.02, .078]] as const).slice(0, shop.pick(6, 4, 2))) {
        face.line(detail, [[from, .262, .010], [(from + to) / 2, .212, .092], [to, .150, on(to, .150) + .006], [to * 1.12, .098, on(to, .098) - .014]], shop.pick(.0165, .021, .026));
      }
      for (const side of [-1, 1]) {
        const dye = plain(side < 0 ? 0xc0415c : 0x3f79ab);
        shell.add(shop.orb, detail, [side * .180, .166, -.050], [.050, .048, .050]);
        shell.add(shop.orb, side < 0 ? plain(0x2c2232) : plain(0x8f2f42), [side * .212, .168, -.052], [.022, .034, .034]);
        shell.add(shop.orb, detail, [side * .254, .098, -.050], [.050, .092, .052], [0, 0, side * .34]);
        shell.add(shop.orb, detail, [side * .276, -.010, -.046], [.044, .088, .046], [0, 0, side * .02]);
        shell.add(shop.orb, dye, [side * .266, -.108, -.040], [.034, .074, .036], [0, 0, side * -.22]);
      }
    } else {
      const hair = plain(0x4a3a31);
      face.add(shop.orb, hair, [0, .060, -.082], [.142, .110, .090]);
      face.add(shop.orb, hair, [0, .128, -.045], [.164, .124, .142]);
      // A soft white cap with a dark band, so staff read as staff from across a room.
      face.add(shop.sleeve, light, [0, .222, -.012], [.166, .115, .166]);
      face.add(shop.sleeve, coat, [0, .178, -.008], [.170, .040, .170]);
      face.add(shop.rounded, ink, [0, .168, .128], [.215, .022, .105], [.18, 0, 0]);
    }
  }
}
/**
 * Sculpted limb segments in unit size (scaled like the old barrel sleeve: radius 1, height 1, centred), so they
 * drop into the same joints. Upper arm: deltoid into a biceps, tapering to the elbow. Forearm: full below the
 * elbow, narrow at the wrist. Thigh: full at the hip, kneecap in front. Shin: calf swelling behind, slim ankle.
 * The figures face -z, so the forms are turned half round.
 */
const LIMBS: Record<"upper" | "fore" | "thigh" | "shin", Ring[]> = {
  upper: [{ y: -.5, rx: .76, rz: .8 }, { y: -.28, rx: .84, rz: .9, front: .07 }, { y: .08, rx: .94, rz: .98, front: .1 }, { y: .36, rx: 1, rz: .97 }, { y: .5, rx: .9, rz: .88 }],
  fore: [{ y: -.5, rx: .7, rz: .6 }, { y: -.22, rx: .8, rz: .76 }, { y: .18, rx: .98, rz: .94, back: .05 }, { y: .5, rx: .88, rz: .88 }],
  thigh: [{ y: -.5, rx: .76, rz: .8, front: .07 }, { y: -.32, rx: .8, rz: .86, front: .05 }, { y: 0, rx: .9, rz: .95 }, { y: .34, rx: 1, rz: 1, back: .05 }, { y: .5, rx: .98, rz: .98 }],
  shin: [{ y: -.5, rx: .7, rz: .72 }, { y: -.22, rx: .78, rz: .8 }, { y: .12, rx: .94, rz: .92, back: .14 }, { y: .38, rx: .92, rz: .9, back: .05 }, { y: .5, rx: .86, rz: .86 }],
};
function limbFor(shop: Workshop, kind: keyof typeof LIMBS) {
  const { shapes } = studioFor(shop);
  let limb = shapes.get(kind);
  if (!limb) {
    limb = shop.geometry(sculptBody(LIMBS[kind], { radial: shop.pick(12, 9, 7), rows: shop.pick(2, 1, 1), capTop: true, capBottom: true }).rotateY(Math.PI));
    shapes.set(kind, limb);
  }
  return limb;
}

/** Sculpted hands, built once per workshop: gloves for Batman (broader), bare hands for the others. */
function handFor(shop: Workshop, side: number, broad: boolean) {
  const { shapes } = studioFor(shop);
  const key = `hand${side}${broad}`;
  let hand = shapes.get(key);
  if (!hand) {
    hand = shop.geometry(sculptHand({ size: broad ? .112 : .102, curl: .42, thumb: side < 0 ? 1 : -1, spread: .1, segments: shop.pick(7, 5, 5) }));
    shapes.set(key, hand);
  }
  return hand;
}

/** Builds one figure: a single skinned mesh and its outline, moved by a small skeleton. */
export function createFigure(shop: Workshop, parent: T.Object3D, role: Role) {
  const root = shop.joint(parent);
  const rig = createRig(shop, root);
  const hips = rig.bone(null, [0, 0, 0]);
  const body = rig.bone(hips, [0, 0, 0]);
  const head = rig.bone(body, [0, role === "batman" ? 1.75 : 1.765, 0]);
  const paint = palette(role);
  const { coat, ink, trim, light, detail, skin } = paint;
  const broad = role === "batman";
  const waist = broad ? .30 : .224;
  const shoulder = broad ? .37 : .285;
  const chest = rig.parts(body, "bold");
  const torso = shop.contour([
    [0, -.51], [.83, -.51], [.85, -.34], [.82, -.15], [.94, .16], [1.04, .32],
    [.92, .44], [.48, .52], [0, .52],
  ]);
  chest.add(torso, coat, [0, 1.23, -.017], [waist, .68, broad ? .215 : .169]);
  chest.add(shop.sleeve, ink, [0, .92, 0], [waist * .85, .24, .162]);
  if (broad) chest.add(shop.sleeve, ink, [0, 1.587, -.025], [waist * .62, .15, .115]);
  else chest.add(shop.sleeve, skin, [0, 1.60, -.012], [.062, .21, .064]);
  if (broad) {
    for (const side of [-1, 1]) {
      chest.add(shop.orb, coat, [side * .158, 1.398, -.125], [.160, .14, .106], [0, side * .22, side * .21]);
      chest.add(shop.rounded, ink, [side * .218, 1.106, -.136], [.085, .19, .073], [0, side * .27, side * .29]);
      for (const y of [1.08, 1.16, 1.238]) {
        chest.add(shop.rounded, trim, [side * .079, y, -.184], [.137, .062, .046], [0, side * .28, side * .12]);
      }
    }
    chest.panel(chestMark, ink, [0, 1.427, -.226], .007, .005, FRONT);
    chest.add(shop.sleeve, detail, [0, .914, 0], [.274, .087, .181]);
    chest.add(shop.rounded, detail, [0, .924, -.183], [.138, .102, .044]);
    chest.add(shop.rounded, ink, [0, .924, -.208], [.083, .052, .013]);
    for (const side of [-1, 1]) {
      for (const i of [0, 1, 2]) {
        chest.add(shop.rounded, detail, [side * (.13 + i * .052), .921, -.157 + i * .062], [.050, .099, .049], [0, side * i * .38, 0]);
      }
    }
  } else {
    chest.panel([[-.148, .27], [.148, .27], [.126, -.21], [0, -.28], [-.126, -.21]],
      role === "orderly" ? light : ink, [0, 1.239, -.172], .009, .003, FRONT);
    // An open collar: two points either side of the throat.
    for (const side of [-1, 1]) chest.panel([[side * .012, .0], [side * .088, .085], [side * .104, .040], [side * .046, -.052]], light, [0, 1.492, -.168], .008, .004, FRONT);
    for (const side of [-1, 1]) {
      chest.panel([[side * .062, .298], [side * .191, .227], [side * .149, .060], [side * .186, .002],
        [side * .108, -.223], [side * .091, -.007], [side * .116, .112]],
      coat, [0, 1.236, -.184], .008, .005, FRONT);
      chest.line(trim, [[side * .179, 1.38, -.100], [side * .192, 1.234, -.119], [side * .181, 1.01, -.124]], .0026);
    }
    if (role === "orderly") {
      // A buttoned tunic, a name badge and a ring of keys.
      for (const y of [1.06, 1.17, 1.28, 1.39]) chest.add(shop.bead, detail, [.012, y, -.198], [.012, .012, .008]);
      chest.add(shop.rounded, trim, [-.118, 1.372, -.196], [.082, .052, .010]);
      chest.add(shop.ring, detail, [.196, .900, -.075], [.034, .034, .034], [0, .6, 0]);
      chest.add(shop.sleeve, ink, [0, .915, 0], [.236, .06, .168]);
    }
  }
  makeFace(shop, rig, head, role, paint);

  const limbs = [-1, 1].map(side => {
    const upper = rig.bone(body, [side * shoulder, 1.469, -.006]);
    const elbow = rig.bone(upper, [0, -.285, 0]);
    const palm = rig.bone(elbow, [0, -.247, -.007]);
    const thigh = rig.bone(hips, [side * (broad ? .155 : .125), .823, 0]);
    const knee = rig.bone(thigh, [0, -.369, 0]);
    const ankle = rig.bone(knee, [0, -.335, 0]);
    const tip = rig.parts(upper, "bold");
    const fore = rig.parts(elbow, "bold");
    const hand = rig.parts(palm, "fine");
    const pants = rig.parts(thigh, "bold");
    const boot = rig.parts(knee, "bold");
    const shoe = rig.parts(ankle, "bold");
    const arm = broad ? .109 : .086;
    const leg = broad ? .116 : .093;
    tip.add(limbFor(shop, "upper"), coat, [0, -.139, 0], [arm, .34, arm * .97]);
    tip.add(shop.orb, broad ? ink : coat, [side * arm * .13, -.03, 0], [arm * 1.0, broad ? .107 : .087, arm * 1.06]);
    fore.add(shop.orb, broad ? ink : coat, [0, -.001, 0], [arm * .70, .062, arm * .80]);
    fore.add(limbFor(shop, "fore"), broad ? ink : coat, [0, -.121, 0], [arm * .85, .271, arm * .94]);
    fore.add(shop.sleeve, broad ? coat : detail, [0, -.222, 0], [arm * .84, .073, arm * .85]);
    if (broad) {
      fore.add(shop.rounded, coat, [side * .024, -.114, -.063], [.112, .18, .035]);
      for (const y of [-.04, -.106, -.168]) {
        fore.panel([[0, -.021], [.040, -.025], [.012, .056]], ink, [side * .079, y, .021], .025, .004, [0, 0, side * .3]);
      }
    } else {
      for (const y of [-.174, -.147, -.120]) fore.add(shop.bead, trim, [side * .051, y, -.042], [.008, .008, .007]);
    }
    // A sculpted hand (palm, two-jointed fingers, thumb towards the body), relaxed and slightly curled.
    hand.add(handFor(shop, side, broad), broad ? ink : skin, [0, -.004, -.009]);
    pants.add(limbFor(shop, "thigh"), broad ? coat : ink, [0, -.178, 0], [leg, .427, leg * 1.01]);
    boot.add(shop.orb, broad ? coat : ink, [0, -.013, -.004], [leg * .78, .062, leg * .81]);
    boot.add(limbFor(shop, "shin"), ink, [0, -.176, -.006], [leg * .82, .405, leg * .88]);
    shoe.add(shop.rounded, broad ? ink : coat, [0, -.020, -.057], [leg * 1.80, .134, .305]);
    shoe.add(shop.rounded, ink, [0, -.071, -.060], [leg * 1.85, .034, .316]);
    if (broad) {
      boot.add(shop.orb, coat, [0, -.014, -.057], [.089, .068, .047]);
      boot.add(shop.rounded, coat, [0, -.159, -.072], [.095, .224, .041]);
      for (const y of [-.13, -.18, -.23]) boot.add(shop.rounded, trim, [0, y, -.094], [.084, .027, .015]);
    }
    return { upper, elbow, palm, thigh, knee, ankle };
  });
  const cape = broad ? sculptCape(shop, rig, body) : null;
  let lamp: T.Object3D | null = null;
  if (role === "orderly") {
    const torch = rig.parts(limbs[1].palm, "fine");
    torch.link(shop.barrel, plain(0x2b3138), [0, -.075, .06], [0, -.085, -.15], .024);
    torch.link(shop.barrel, detail, [0, -.085, -.15], [0, -.087, -.19], .036);
    torch.add(shop.bead, { tile: "plain", color: 0xfff3cf, glow: 3 }, [0, -.087, -.193], [.031, .031, .012]);
    lamp = new T.Object3D();
    lamp.position.set(0, -.087, -.2);
    limbs[1].palm.add(lamp);
  }
  const skinned = rig.finish();

  const HIP = .823, THIGH = .369, SHIN = .335, SOLE = .119;
  /** What the last frame showed, so that starts, stops and turns can lean and settle instead of snapping. */
  const flow = { time: 0, moving: 0, pace: 0, push: 0, bank: 0, yaw: 0, crouch: 0, raise: 0, wind: 0 };
  /** Bends hip and knee so that the ankle reaches a point, and keeps the sole level apart from `pitch`. */
  function plant(limb: (typeof limbs)[number], z: number, y: number, hip: number, pitch: number) {
    const drop = hip - y, reach = Math.min(THIGH + SHIN - .003, Math.max(.12, Math.hypot(z, drop)));
    const bend = Math.PI - Math.acos(T.MathUtils.clamp((THIGH ** 2 + SHIN ** 2 - reach ** 2) / (2 * THIGH * SHIN), -1, 1));
    const raise = Math.atan2(-z, drop) + Math.acos(T.MathUtils.clamp((THIGH ** 2 + reach ** 2 - SHIN ** 2) / (2 * THIGH * reach), -1, 1));
    limb.thigh.rotation.x = raise; limb.knee.rotation.x = -bend; limb.ankle.rotation.x = bend - raise + pitch;
  }

  // Feet use the steps counted by the simulation: a planted foot moves back exactly as fast as the body moves on.
  function pose({ mode, time, paces = 0, speed = 0, look = 0, crouch = 0, intensity = 1, reduced }: Pose) {
    const dt = Math.min(.1, Math.max(0, time - flow.time));
    flow.time = time;
    const ease = (rate: number) => 1 - Math.exp(-rate * dt);
    const jump = reduced || dt === 0;
    const settle = (key: "moving" | "pace" | "push" | "bank" | "crouch" | "raise" | "wind", goal: number, rate: number) => { flow[key] += (goal - flow[key]) * (jump ? 1 : ease(rate)); return flow[key]; };
    const turned = Math.atan2(Math.sin(root.parent!.rotation.y - flow.yaw), Math.cos(root.parent!.rotation.y - flow.yaw));
    flow.yaw = root.parent!.rotation.y;
    const still = reduced ? 0 : 1;
    const moving = still * settle("moving", speed > .15 ? 1 : 0, 11), pace = settle("pace", speed, 7);
    const run = T.MathUtils.clamp((pace - 2.4) / 2, 0, 1), low = settle("crouch", crouch, 9);
    const push = still * settle("push", T.MathUtils.clamp((speed - pace) * .09, -.16, .16), 9);
    const bank = still * settle("bank", dt ? T.MathUtils.clamp(turned / dt * .035, -.13, .13) * moving : 0, 7);
    const capture = mode === "capture" ? intensity : 0, idle = still * (1 - moving);
    const breath = still * Math.sin(time * 2.2), shift = idle * Math.sin(time * .55), drift = idle * Math.sin(time * .41);

    const length = Math.min(stepLength(Math.max(pace, .8)), PLANTED), duty = length / (2 * stepLength(Math.max(pace, .8)));
    const beat = Math.cos(paces * 2 * Math.PI) * moving;
    const drop = -.018 * moving - .026 * moving * beat + .035 * run * Math.abs(Math.sin(paces * Math.PI)) * moving - .29 * low - Math.abs(shift) * .008;
    hips.position.set(shift * .018, drop, 0);
    hips.rotation.set(0, 0, 0);
    const swing = Math.cos(paces * Math.PI) * moving;
    body.position.set(0, 0, 0);
    // The torso leans from the hips, so its pivot sits at their height rather than on the floor.
    const tip = -(.03 * moving + .16 * run + push + .42 * low + capture * .11 + breath * .006);
    const roll = bank + breath * .008 - shift * .02;
    body.rotation.set(tip, swing * .07 - capture * .14 + drift * .03, roll);
    body.position.z = -Math.sin(tip) * HIP; body.position.y = (1 - Math.cos(tip)) * HIP; body.position.x = Math.sin(roll) * HIP;
    head.rotation.set(-tip * .85 + (mode === "search" ? breath * .06 : idle * Math.sin(time * .7) * .02), look - swing * .05 + drift * .07, -roll * .7);
    for (const [i, limb] of limbs.entries()) {
      const side = i === 0 ? -1 : 1, hip = HIP + drop;
      const phase = ((paces + i) / 2) % 1;
      let z: number, lift = 0, pitch = 0;
      if (phase < duty) {
        const u = phase / duty;
        z = (u - .5) * length;
        // The heel comes up as the leg trails behind.
        const heel = Math.max(0, (u - .68) / .32) ** 2;
        lift = heel * .055; pitch = -heel * .42 + Math.max(0, .16 - u) * .9;
      } else {
        const v = (phase - duty) / (1 - duty), glide = v * v * (3 - 2 * v);
        z = (.5 - glide) * length;
        lift = Math.sin(v * Math.PI) * (.07 + .15 * run) + (1 - v) ** 3 * .055; pitch = -.42 * (1 - v) ** 2 + .14 * v * v;
      }
      const stand = side * (.02 + low * .1) + (broad ? .015 : 0) * side;
      plant(limb, z * moving + stand * (1 - moving), SOLE + lift * moving, hip, pitch * moving);
      limb.thigh.rotation.z = side * (.03 + low * .1) - shift * .02;
      limb.ankle.rotation.z = -limb.thigh.rotation.z;
      const reach = i === 1 ? capture : capture * .28;
      const arm = side * swing * (.34 + run * .42);
      limb.upper.rotation.set(arm + reach * 1.36 + idle * breath * .02 + low * .3 - tip * .5, -side * reach * .18, side * (.09 + reach * .12 + low * .08));
      limb.elbow.rotation.set(.1 + moving * (.16 + run * 1.05) + low * .45 + reach * .2, 0, 0);
      limb.palm.rotation.set(0, side * -.05, 0);
    }
    if (role === "orderly") {
      // The torch arm points where he looks, whatever the rest of him does.
      const [, arm] = limbs;
      arm.upper.rotation.set(.42 - tip, look * .6, .06); arm.elbow.rotation.set(.86, look * .35, 0); arm.palm.rotation.set(-1.22 - tip * .2, 0, 0);
    }
    if (role === "batman") {
      // Alert: one arm comes up in front of him and the shoulders square; easy to read from down the hall.
      const raise = settle("raise", mode === "alert" ? 1 : mode === "search" ? .45 : 0, 6);
      limbs[0].upper.rotation.x += raise * .75; limbs[0].elbow.rotation.x += raise * 1.1; limbs[0].upper.rotation.z -= raise * .16;
      limbs[1].upper.rotation.z += raise * .22;
    }
    if (role === "harley" && !reduced) gesture(time, idle * (1 - low));
    if (cape) {
      const wind = still * settle("wind", Math.min(1, speed / 5), 3.2), flap = still * Math.sin(time * (5 + wind * 6)) * (.015 + wind * .06);
      cape.forEach((bone, i) => bone.rotation.set(-(.02 + wind * (.34 + i * .13) + flap * (1 + i * .7) + low * -.1) - tip * (i ? 0 : .6), bank * -.5, bank * (1.1 + i * .7) + flap * .4));
    }
  }
  /** Harley cannot stand still for long: a hand to her hair, a hip check, a little wave. */
  function gesture(time: number, share: number) {
    const turn = Math.floor(time / 7.5), t = time / 7.5 - turn, lift = Math.sin(Math.min(1, Math.max(0, (t - .1) / .3)) * Math.PI) * share;
    if (lift <= 0) return;
    const [left, right] = limbs;
    if (turn % 3 === 0) { right.upper.rotation.x += lift * 2.3; right.elbow.rotation.x += lift * 1.7; right.upper.rotation.z += lift * .3; head.rotation.z -= lift * .16; }
    else if (turn % 3 === 1) { left.upper.rotation.z -= lift * .75; left.elbow.rotation.x += lift * .5; left.elbow.rotation.z = lift * 1.5; hips.position.x += lift * .03; }
    else { right.upper.rotation.x += lift * 1.9; right.upper.rotation.z += lift * .55; right.elbow.rotation.set(lift * .7, 0, Math.sin(time * 9) * .4 * lift); }
  }
  return { root, pose, lamp, ...skinned };
}
