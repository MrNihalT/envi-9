import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { PALETTE, type EnemyKind } from "./config";
import type { PaintKit } from "./painterly/kit";
import { bentSpike, cutPanel, headSurface, sculptBody, sculptEar, sculptHand, sculptHead, sculptNose, sculptShoe, sphereCap, type HeadSpec, type Ring } from "./painterly/sculpt";

/**
 * Painted, sculpted characters for "Joker's Last Laugh". They fill the same rig the engine already animates
 * (body → head, the Show-off's arms, the Joker's torso/head/arms/guns), at the same heights, so hitboxes,
 * spawns and aiming are untouched. New joints (spine, brows, lids, mouth, coat tails) only add motion.
 */

type V3 = [number, number, number];
type Ink = boolean | "fine";
/** A material, or a plain colour drawn with the kit's shared vertex-coloured paint. */
type Paint = THREE.Material | number;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const HALF_TURN = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);

export type FaceRig = { brows: THREE.Group; lids: THREE.Group; mouth: THREE.Group | null };
export type GoonParts = { spine: THREE.Group; head: THREE.Group; face: FaceRig; armL?: THREE.Object3D; armR?: THREE.Object3D; gunMount?: THREE.Group };

export function createCharacterShop(kit: PaintKit, segments: number) {
  const shapes = new Map<string, THREE.BufferGeometry>();
  /** Geometry built once and shared by every character that uses it (bake copies it). */
  const shape = (key: string, make: () => THREE.BufferGeometry) => {
    let g = shapes.get(key);
    if (!g) { g = kit.geometry(make()); shapes.set(key, g); }
    return g;
  };
  // Mesh density follows the quality tier (segments: 20 high, 14 medium, 10 low).
  const headSeg = Math.max(14, Math.round(segments * 1.1) + 2);
  const radial = Math.max(9, Math.round(segments * .8));
  const rows = segments >= 18 ? 4 : 3;
  const ball = shape("ball", () => new THREE.SphereGeometry(1, Math.max(10, Math.round(segments * .8)), Math.max(7, Math.round(segments * .55))));
  /** Low-poly sphere for eyes, buttons and knots. */
  const bead = shape("bead", () => new THREE.SphereGeometry(1, 8, 6));
  const tints = new Map<string, THREE.BufferGeometry>();
  /** A copy of `g` carrying `hex` as its vertex colour (one copy per shape and colour). */
  const tinted = (g: THREE.BufferGeometry, hex: number) => {
    const key = `${g.uuid}-${hex}`;
    let t = tints.get(key);
    if (!t) {
      t = kit.geometry(g.clone());
      const c = new THREE.Color(hex), n = t.attributes.position.count, data = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) data.set([c.r, c.g, c.b], i * 3);
      t.setAttribute("color", new THREE.BufferAttribute(data, 3));
      tints.set(key, t);
    }
    return t;
  };
  const rounded = shape("rounded", () => new RoundedBoxGeometry(1, 1, 1, 2, .22));
  const can = shape("can", () => new THREE.CylinderGeometry(1, 1, 1, Math.max(10, segments)));

  /** A part (optionally inked) attached to `parent`. Children of meshes are merged with them when baked. */
  const add = (parent: THREE.Object3D, shapeGeometry: THREE.BufferGeometry, paint: Paint, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 | number = 1, ink: Ink = true) => {
    const geometry = typeof paint === "number" ? tinted(shapeGeometry, paint) : shapeGeometry;
    const mesh = new THREE.Mesh(geometry, typeof paint === "number" ? kit.tinted : paint);
    mesh.position.set(...p);
    mesh.rotation.set(...r);
    if (typeof s === "number") mesh.scale.setScalar(s); else mesh.scale.set(...s);
    if (ink) {
      const hull = new THREE.Mesh(geometry, ink === "fine" ? kit.fineInk : kit.ink);
      hull.raycast = () => {};
      mesh.add(hull);
    }
    parent.add(mesh);
    return mesh;
  };
  const body = (key: string, rings: Ring[], o: Parameters<typeof sculptBody>[1] = {}) => shape(key, () => sculptBody(rings, { radial, rows, ...o }));
  const group = (parent: THREE.Object3D, p: V3 = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); parent.add(g); return g; };

  /* ------------------------------------------------------------ faces */
  type FaceSpec = {
    head: HeadSpec; centre: number; skin: Paint; hair: Paint;
    iris: number; eyeY?: number; eyeX?: number; eye?: number; sclera?: number;
    nose?: { width: number; length: number; height: number; hook?: number } | null;
    mouth?: { width: number; lip: number; grin: number; teeth?: boolean } | null;
    brow?: { length: number; thick: number; tilt: number };
    ear?: number;
  };
  /**
   * Eyes set into sockets (sclera, iris, pupil, a catch-light), upper lids that can squint and blink, brows,
   * a nose, ears and a mouth. Lids, brows and mouth are their own small joints for expressions.
   */
  const face = (head: THREE.Group, f: FaceSpec): FaceRig => {
    const c = f.centre;
    const ey = f.eyeY ?? .04, ex = f.eyeX ?? .098, er = f.eye ?? .05;
    const surface = (x: number, y: number) => headSurface(f.head, x, y);
    const ez = surface(ex, ey) - er * .62;
    for (const side of [-1, 1]) {
      const x = side * ex;
      add(head, bead, f.sclera ?? 0xf1e8d6, [x, c + ey, ez], [0, 0, 0], [er, er * 1.06, er * .8], false);
      add(head, bead, f.iris, [x, c + ey - er * .05, ez + er * .74], [0, 0, 0], [er * .56, er * .58, er * .2], false);
      add(head, bead, 0x120a12, [x, c + ey - er * .05, ez + er * .86], [0, 0, 0], [er * .27, er * .29, er * .1], false);
      add(head, bead, kit.flat(0xfffaf0), [x + er * .2, c + ey + er * .22, ez + er * .92], [0, 0, 0], er * .13, false);
    }
    // Upper lids rotate together about the line through both eyes: forward to squint or blink, back to widen.
    const lids = group(head, [0, c + ey, ez]);
    const lid = shape(`lid${er}`, () => sphereCap(er * 1.14, Math.PI * .5, 14));
    for (const side of [-1, 1]) add(lids, lid, f.skin, [side * ex, 0, 0], [0, 0, 0], 1, "fine");
    const bw = f.brow ?? { length: .12, thick: .022, tilt: .12 };
    const brows = group(head, [0, c + ey + er * 1.7, surface(ex, ey + er * 1.7) - .006]);
    brows.userData.y = brows.position.y;
    const brow = shape(`brow${bw.length}-${bw.thick}`, () => bentSpike({ length: bw.length, radius: bw.thick, flat: .55, bendZ: -.02 }));
    add(brows, brow, f.hair, [.03, 0, 0], [0, 0, -Math.PI / 2 - bw.tilt], 1, "fine");
    add(brows, brow, f.hair, [-.03, 0, 0], [0, 0, Math.PI / 2 + bw.tilt], 1, "fine");
    if (f.nose) {
      const n = f.nose;
      add(head, shape(`nose${JSON.stringify(n)}`, () => sculptNose(n)), f.skin, [0, c - .03, surface(0, -.03) - .012], [0, 0, 0], 1, "fine");
    }
    let mouth: THREE.Group | null = null;
    if (f.mouth) {
      const m = f.mouth;
      mouth = group(head, [0, c - .15, surface(0, -.15) - .012]);
      add(mouth, bead, 0x2a0d14, [0, 0, -.006], [0, 0, 0], [m.width * .82, .016, .018], false);
      if (m.teeth) add(mouth, bead, 0xf4ecd8, [0, .006, .002], [0, 0, 0], [m.width * .78, .014, .014], false);
      const arc = Math.PI * (.55 + m.grin * .35);
      const lips = shape(`lips${m.width}-${m.lip}-${arc}`, () => new THREE.TorusGeometry(m.width, m.lip, 6, 16, arc));
      add(mouth, lips, m.grin > .6 ? 0xa30f24 : 0x8a4a4a, [0, m.width * (.55 + m.grin * .25), 0], [0, 0, -Math.PI / 2 - arc / 2], [1, .6 + m.grin * .25, .6], "fine");
    }
    const earSize = f.ear ?? .16;
    for (const side of [-1, 1] as const) add(head, shape(`ear${earSize}${side}`, () => sculptEar(earSize, side)), f.skin, [side * f.head.width * .49, c - .01, -.02], [0, 0, side * -.08], 1, "fine");
    return { brows, lids, mouth };
  };

  /* ------------------------------------------------------------ the player's face */
  /**
   * An original clown-villain face for the player: harlequin diamonds painted over wide, protruding teal eyes,
   * sharply raised uneven brows, a long hooked nose, and a huge open laugh (dark mouth, uneven aged teeth top
   * and bottom, a tongue, smeared crimson lips) with deep creases from nose to jaw. Everything is laid on the
   * sculpted skull itself: each point is projected onto the real head surface, so nothing floats or sinks.
   * The face is a little lopsided on purpose: left eye and corner higher, right brow higher.
   */
  type XY = readonly [number, number];
  const clownFace = (head: THREE.Group, headGeo: THREE.BufferGeometry, c: number, skin: Paint, hair: Paint) => {
    const probeMaterial = new THREE.MeshBasicMaterial();
    const probe = new THREE.Mesh(headGeo, probeMaterial);
    probe.position.set(0, c, 0);
    probe.updateMatrixWorld(true);
    const ray = new THREE.Raycaster(), from = new THREE.Vector3(), back = new THREE.Vector3(0, 0, -1);
    const depth = new Map<string, number>();
    /** Depth of the skin at (x, y) in head coordinates, found by casting a ray at the sculpted skull. */
    const at = (x: number, y: number) => {
      const key = `${Math.round(x * 2e4)},${Math.round(y * 2e4)}`;
      let z = depth.get(key);
      if (z === undefined) {
        ray.set(from.set(x, y, 2), back);
        z = ray.intersectObject(probe, false)[0]?.point.z ?? headSurface({ width: .42, height: .62, depth: .5 }, x, y - c);
        depth.set(key, z);
      }
      return z;
    };
    let seed = 11;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    /** Index a grid of vertices into front-facing triangles (flipped if the grid runs the other way). */
    const mesh = (pos: number[], cols: number, rows: number) => {
      const idx: number[] = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * (cols + 1) + i;
        idx.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1);
      }
      let area = 0;
      for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t] * 3, b = idx[t + 1] * 3, d = idx[t + 2] * 3;
        area += (pos[b] - pos[a]) * (pos[d + 1] - pos[a + 1]) - (pos[b + 1] - pos[a + 1]) * (pos[d] - pos[a]);
      }
      if (area < 0) for (let t = 0; t < idx.length; t += 3) [idx[t + 1], idx[t + 2]] = [idx[t + 2], idx[t + 1]];
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    /** A painted patch between two curves (u ∈ 0…1 along each), lying `lift` above the skin. */
    const strip = (lo: (u: number) => XY, hi: (u: number) => XY, lift: number, cols = 28, rows = 6) => {
      const pos: number[] = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
        const a = lo(i / cols), b = hi(i / cols), v = j / rows;
        const x = a[0] + (b[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * v;
        pos.push(x, y, at(x, y) + lift);
      }
      return mesh(pos, cols, rows);
    };
    /** A painted patch filling an outline around a centre (any outline the centre can see all of). */
    const fan = (centre: XY, outline: XY[], lift: number, rings = 5) => {
      const n = outline.length, pos: number[] = [];
      for (let j = 0; j <= rings; j++) for (let i = 0; i <= n; i++) {
        const o = outline[i % n], r = j / rings;
        const x = centre[0] + (o[0] - centre[0]) * r, y = centre[1] + (o[1] - centre[1]) * r;
        pos.push(x, y, at(x, y) + lift);
      }
      return mesh(pos, n, rings);
    };
    /** An ink or skin crease drawn along the face: a thin tube laid on the surface. */
    const crease = (points: XY[], radius: number, paint: Paint, lift = .001, ink: Ink = false) => {
      const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, at(x, y) + lift + radius * .4)));
      return add(head, new THREE.TubeGeometry(curve, Math.max(8, points.length * 6), radius, 5), paint, [0, 0, 0], [0, 0, 0], 1, ink);
    };
    const skinShadow = 0x9aa59b, darkCrease = 0x2a2c2e, makeup = 0x120d16;

    /* Eyes: big, round and protruding, pale sclera, teal irises with small pupils. */
    const ey = c + .046;
    const eyes = [{ side: -1, x: -.089, y: ey + .004, r: .049 }, { side: 1, x: .088, y: ey, r: .046 }];
    for (const e of eyes) {
      // Harlequin diamond: a long point down the cheek, a short one at the bridge, ragged dry-brush edges.
      const top: XY = [e.x + e.side * .006, e.y + (e.side < 0 ? .074 : .068)];
      const outer: XY = [e.x + e.side * .078, e.y - .004];
      const bottom: XY = [e.x + e.side * .012, e.y - (e.side < 0 ? .118 : .104)];
      const inner: XY = [e.x - e.side * .05, e.y + .002];
      const corners = [top, outer, bottom, inner];
      const outline: XY[] = [];
      for (let k = 0; k < 4; k++) {
        const a = corners[k], b = corners[(k + 1) % 4];
        for (let t = 0; t < 9; t++) {
          const f = t / 9, wob = 1 + (rand() - .5) * .1 * Math.sin(f * Math.PI);
          const mx = a[0] + (b[0] - a[0]) * f, my = a[1] + (b[1] - a[1]) * f;
          outline.push([e.x + (mx - e.x) * wob, e.y + (my - e.y) * wob]);
        }
      }
      add(head, fan([e.x, e.y], outline, .0032, 8), makeup, [0, 0, 0], [0, 0, 0], 1, false);
      const z = at(e.x, e.y) - e.r * .42;
      add(head, bead, 0xf0e7cc, [e.x, e.y, z], [0, 0, 0], [e.r, e.r * 1.03, e.r * .86], false);
      // Iris: a dark limbal ring, the teal iris, a small sharp pupil and a catch-light; a slight inward stare.
      const ix = e.x - e.side * e.r * .08, iy = e.y + e.r * .04, front = z + e.r * .86;
      add(head, bead, 0x0b4f4c, [ix, iy, front - e.r * .1], [0, 0, 0], [e.r * .5, e.r * .5, e.r * .12], false);
      add(head, bead, 0x21b8a6, [ix, iy, front - e.r * .07], [0, 0, 0], [e.r * .43, e.r * .43, e.r * .12], false);
      add(head, bead, 0x050407, [ix, iy, front - e.r * .02], [0, 0, 0], [e.r * .15, e.r * .15, e.r * .06], false);
      add(head, bead, kit.flat(0xfffaf0), [ix + e.r * .14, iy + e.r * .16, front + e.r * .02], [0, 0, 0], e.r * .07, false);
      // Ink rim where the eyeball meets the lids, and a tense lower lid with two creases under it.
      const ring: XY[] = [];
      for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2; ring.push([e.x + Math.cos(a) * e.r * .93, e.y + Math.sin(a) * e.r * .95]); }
      crease(ring, .0026, makeup, .0005);
      // Crow's feet: two short creases fanning up and down from the outer point of the paint.
      for (const a of [-1, 1]) {
        const x0 = e.x + e.side * .084, y0 = e.y - .004;
        crease([[x0, y0 + a * .006], [x0 + e.side * .012, y0 + a * .016], [x0 + e.side * .02, y0 + a * .028]], .0016, skinShadow);
      }
    }
    // Brows: thin, arched hard and high (the right one higher still), with folds pinched between them.
    for (const side of [-1, 1]) {
      const lift = side > 0 ? .016 : 0;
      crease([[side * .03, ey + .066], [side * .062, ey + .1 + lift], [side * .098, ey + .118 + lift], [side * .132, ey + .094 + lift]], .0062, hair, .0012, "fine");
      crease([[side * .012, ey + .058], [side * .016, ey + .074]], .0016, skinShadow);
    }
    // A broad forehead creased by the raised brows, between their peaks.
    for (let k = 0; k < 3; k++) {
      const y = ey + .118 + k * .016, pts: XY[] = [];
      for (let t = 0; t <= 6; t++) { const x = -.06 + t * .02; pts.push([x, y + Math.sin(t * 1.3 + k) * .003 + x * .08]); }
      crease(pts, .0016, skinShadow);
    }

    /* Nose: long, with a defined bridge and a slight hook; dark nostrils and a shadow under the tip. */
    const noseY = c - .028;
    add(head, shape("clownNose", () => sculptNose({ width: .062, length: .066, height: .16, hook: .28 })), skin, [0, noseY, at(0, noseY) - .014], [0, 0, 0], 1, "fine");
    for (const side of [-1, 1]) add(head, bead, 0x1a1418, [side * .015, noseY - .072, at(side * .015, noseY - .072) + .012], [.35, 0, side * .3], [.009, .0045, .006], false);

    /* The laugh: wide open, corners driven up into the cheeks (the left higher). */
    const mc = c - .158, w = .122;
    const corner = (s: number) => .036 - (s + 1) * .006;
    const upper = (u: number): XY => { const s = u * 2 - 1; return [s * w, mc + corner(s) * s * s + .007 * (1 - s * s)]; };
    const lower = (u: number): XY => { const s = u * 2 - 1; return [s * w, mc + corner(s) * s * s - .09 * Math.pow(1 - s * s, .8)]; };
    // Smeared lipstick under everything, wider than the mouth, dragged towards the corners.
    const smear = (u: number, out: number): XY => {
      const s = u * 2 - 1, edge = 1 - s * s, jag = Math.sin(u * 37) * .003 + Math.sin(u * 91) * .002;
      return out > 0 ? [s * w * 1.13, upper(u)[1] + .012 + jag + .006 * edge] : [s * w * 1.13, lower(u)[1] - .016 * Math.pow(edge, .5) - jag];
    };
    add(head, strip(u => smear(u, -1), u => smear(u, 1), .0012), 0x7c0d1f, [0, 0, 0], [0, 0, 0], 1, false);
    add(head, strip(lower, upper, .0026), 0x14070a, [0, 0, 0], [0, 0, 0], 1, false);
    // Tongue resting in the dark at the bottom of the mouth.
    add(head, ball, kit.paint(0x5c2726, { brushAmount: .3 }), [.01, mc - .064, at(.01, mc - .064) + .0035], [0, 0, 0], [.044, .018, .006], false);
    // Teeth: separate, uneven, aged ivory; longer canines; the upper row under the raised lip, a lower row above the jaw.
    const ivory = kit.paint(0xd8c690, { brushAmount: .25 }), canine = kit.paint(0xcdb878, { brushAmount: .25 });
    const tooth = shape("clownTooth", () => new RoundedBoxGeometry(1, 1, 1, 2, .3));
    const fang = shape("clownFang", () => bentSpike({ length: 1, radius: .32, flat: .8, radial: 6 }));
    const UPPER = 12;
    for (let k = 0; k < UPPER; k++) {
      const u = .11 + k / (UPPER - 1) * .78, s = u * 2 - 1, [x, y] = upper(u);
      const isFang = k === 3 || k === UPPER - 4;
      const h = (isFang ? .034 : .026 - Math.abs(s) * .007) * (.9 + rand() * .2), tw = w * 1.44 / UPPER * (.9 + rand() * .08);
      const ty = y - h / 2 - .002, z = at(x, ty) + .008;
      if (isFang) add(head, fang, canine, [x, ty + h / 2, z], [Math.PI, 0, (rand() - .5) * .2], [tw * .95, h, .012], "fine");
      else add(head, tooth, ivory, [x, ty, z], [0, 0, (rand() - .5) * .16 + s * .2], [tw, h, .012], "fine");
    }
    const LOWER = 10;
    for (let k = 0; k < LOWER; k++) {
      const u = .2 + k / (LOWER - 1) * .6, s = u * 2 - 1, [x, y] = lower(u);
      const h = (.018 + rand() * .004) * (1 - Math.abs(s) * .2), tw = w * 1.2 / LOWER * (.9 + rand() * .08);
      const ty = y + h / 2 + .004;
      add(head, tooth, ivory, [x, ty, at(x, ty) + .008], [0, 0, (rand() - .5) * .2 - s * .25], [tw, h, .011], "fine");
    }
    // Lips: a thin stretched upper lip and a heavier lower one, crimson with black ink outlines.
    const lipLine = (f: (u: number) => XY) => Array.from({ length: 15 }, (_, k) => f(k / 14));
    crease(lipLine(upper), .0062, 0x9b1226, .006, "fine");
    crease(lipLine(lower), .0092, 0x8a0f21, .006, "fine");

    /* Creases: nose to mouth corner, the corners biting up into the cheeks, a chin fold; hollow cheek shadows. */
    for (const side of [-1, 1]) {
      const cy = corner(side) + mc;
      // The fold from the nose wing down past the corner: a soft grey-green groove with a dark core near the mouth.
      // Bracketing the whole laugh: from the nose wing, out round the corner and down the cheek.
      crease([[side * .03, noseY - .058], [side * .07, noseY - .07], [side * (w + .016), cy + .012], [side * (w + .016), cy - .036], [side * (w + .002), cy - .078]], .0034, 0x56605a, .0008);
      // The corner bites up into the cheek.
      crease([[side * (w - .002), cy + .002], [side * (w + .012), cy + .016], [side * (w + .016), cy + .034]], .0024, darkCrease, .0012);
      // Under the cheekbone, a dry-brush stroke of grey-green shadow down into the hollow.
      crease([[side * .128, c - .045], [side * .14, c - .075], [side * .138, c - .108]], .0022, skinShadow, .0008);
    }
    crease([[-.04, mc - .118], [0, mc - .126], [.04, mc - .116]], .0024, skinShadow);

    probeMaterial.dispose();
  };

  /* ------------------------------------------------------------ goons */
  const TORSO: Ring[] = [
    { y: -.14, rx: .29, rz: .2 }, { y: .1, rx: .26, rz: .18, back: .02 }, { y: .36, rx: .31, rz: .2, front: .035 },
    { y: .56, rx: .37, rz: .21, front: .02, back: .03, square: .5 }, { y: .68, rx: .35, rz: .2, square: .7 },
    { y: .76, rx: .2, rz: .15 }, { y: .8, rx: .12, rz: .11 },
  ];
  const SHIRT: Ring[] = [{ y: .42, rx: .29, rz: .19 }, { y: .62, rx: .33, rz: .19 }, { y: .78, rx: .15, rz: .12 }, { y: .88, rx: .105, rz: .1 }];
  const UPPER_ARM: Ring[] = [{ y: -.36, rx: .072, rz: .078 }, { y: -.2, rx: .088, rz: .094 }, { y: -.04, rx: .108, rz: .11 }, { y: .04, rx: .1, rz: .1 }];
  const FOREARM: Ring[] = [{ y: -.31, rx: .07, rz: .074 }, { y: -.15, rx: .074, rz: .08 }, { y: 0, rx: .084, rz: .086 }];
  const HOODIE = { base: 0x2c3038, pattern: "knit" as const, folds: [.25, .5, .75], seams: [.5], energy: .45 };
  const HEAD: HeadSpec = { width: .5, height: .6, depth: .54, jaw: .32, chin: .14, cheek: .14, brow: .11, socket: .09, segments: headSeg };

  /** Legs, hips and shoes (mostly behind the car, but seen in side peeks). */
  const legs = (root: THREE.Object3D, trousers: Paint, shoes: Paint) => {
    const leg = body("goonLeg", [{ y: .1, rx: .075, rz: .08 }, { y: .32, rx: .085, rz: .09, back: .015 }, { y: .5, rx: .09, rz: .095, front: .012 }, { y: .75, rx: .12, rz: .12 }, { y: 1.02, rx: .15, rz: .14 }], { rows: 3 });
    const shoe = shape("goonShoe", () => sculptShoe({ length: .32, width: .15, height: .13, point: .3 }));
    for (const sx of [-.14, .14]) {
      const hip = group(root,[sx,1,0]);
      hip.name = sx < 0 ? "leftHip" : "rightHip";
      add(hip, leg, trousers, [0,-1,0]); add(hip, shoe, shoes, [0,-.94,.05]);
    }
  };
  /** A hanging arm: sleeve, bent forearm, cuff and a relaxed hand, merged into the spine. */
  const arm = (spine: THREE.Object3D, side: -1 | 1, sleeve: Paint, skin: Paint, cuff?: Paint) => {
    const upper = add(spine, body("goonUpper", UPPER_ARM, { capTop: true }), sleeve, [side * .37, .66, 0], [.05, 0, side * .12]);
    const fore = add(upper, body("goonFore", FOREARM), sleeve, [0, -.34, 0], [-.35, 0, 0]);
    if (cuff) add(fore, body("goonCuff", [{ y: -.32, rx: .072, rz: .076 }, { y: -.26, rx: .076, rz: .08 }]), cuff, [0, 0, 0], [0, 0, 0], 1, "fine");
    const hand = shape(`goonHand${side}`, () => sculptHand({ size: .15, curl: .55, thumb: side > 0 ? -1 : 1, segments: 8 }));
    add(fore, hand, skin, [0, -.3, 0], [0, side * Math.PI / 2, 0], 1, "fine");
  };

  const buildGoon = (root: THREE.Object3D, kind: EnemyKind): GoonParts => {
    const r = kit.rand;
    const skinTone = kind === "lookout" ? 0xd9a27c : kind === "sneaky" ? 0xb98262 : 0xe8b58e;
    const skin = kit.skin({ base: skinTone, stubble: kind === "lookout" ? .9 : 0, seed: kind.length });
    const hairColor = kind === "showoff" ? 0x2a1a12 : kind === "lookout" ? 0x4a3020 : 0x161218;
    const hair = kit.hair(hairColor);
    const shoes = 0x1a1418;
    const trousers = kit.fabric({ base: kind === "showoff" ? 0x4a3418 : 0x262a34, folds: [.35, .62], seams: [.5], energy: .5 }, [2, 2]);
    legs(root, trousers, shoes);
    const spine = group(root, [0, 1.0, 0]);
    let armL: THREE.Object3D | undefined, armR: THREE.Object3D | undefined, gunMount: THREE.Group | undefined;

    const officer = !["lookout", "showoff", "sneaky"].includes(kind);
    const commander = kind === "elite";
    const armor = kind === "heavy" || commander;
    const piping = commander ? 0xffbc58 : 0x98ddff;
    if (officer) {
      const navy = kit.fabric(
        {
          base: commander ? 0x762d4c : kind === "scout" ? 0x437d93 : 0x324467,
          pattern: "herringbone",
          folds: [0.28, 0.66],
          seams: [0.15, 0.85],
          energy: 0.65,
        },
        [2, 2],
      );
      const plate = 0x192436;
      add(spine, body("uniform", TORSO), navy);
      add(
        spine,
        body("belt", [
          { y: 0.03, rx: 0.31, rz: 0.23 },
          { y: 0.14, rx: 0.32, rz: 0.23 },
        ]),
        plate,
      );
      if (armor)
        add(
          spine,
          body("policeVest", [
            { y: 0.17, rx: 0.34, rz: 0.27 },
            { y: 0.64, rx: 0.47, rz: 0.3 },
            { y: 0.77, rx: 0.3, rz: 0.25 },
          ]),
          plate,
        );
      const panel = shape("kitPanel", () => new RoundedBoxGeometry(1, 1, 1, 1, 0.09));
      for (const side of [-1, 1] as const) {
        add(spine, panel, plate, [side * 0.23, 0.09, 0.21], [0, 0, 0], [0.13, 0.16, 0.09]);
        const pivot = group(spine, [side * 0.37, 0.66, 0]);
        pivot.rotation.x = -1.34;
        add(pivot, body("goonUpper", UPPER_ARM, { capTop: true }), navy);
        add(pivot, body("goonFore", FOREARM), plate, [0, -0.34, 0]);
        add(
          pivot,
          shape("fist" + side, () => sculptHand({ size: 0.15, curl: 0.92, thumb: side, segments: 8 })),
          plate,
          [0, -0.64, 0],
        );
        if (armor) add(pivot, panel, piping, [0, -0.06, 0], [0, 0, 0], [0.27, 0.17, 0.24]);
        if (side === 1) {
          armR = pivot;
          // The sidearm sits in its own group so a gun model can replace it (world.ts).
          gunMount = group(pivot);
          gunMount.name = "gunMount";
          add(gunMount, panel, plate, [0, -0.78, 0.1], [0, 0, 0], [0.14, 0.48, 0.16]);
          add(gunMount, panel, piping, [0, -0.98, 0.1], [0, 0, 0], [0.15, 0.05, 0.17]);
        } else armL = pivot;
      }
      add(spine, panel, piping, [0, 0.54, armor ? 0.31 : 0.22], [0, 0, 0], [0.55, 0.055, 0.035], false);
      add(spine, panel, 0xffcd77, [-0.18, 0.64, armor ? 0.31 : 0.22], [0, 0, 0.78], [0.104, 0.104, 0.05], false);
      if (kind === "shield") {
        const shield = group(spine, [-0.12, 0.1, 0.77]);
        shield.name = "shield";
        add(
          shield,
          shape("riot", () =>
            cutPanel(
              [
                [-0.5, 0.79],
                [0.5, 0.79],
                [0.56, -0.53],
                [0, -0.8],
                [-0.56, -0.53],
              ],
              0.08,
            ),
          ),
          plate,
        );
        for (const y of [0.65, -0.41]) add(shield, panel, piping, [0, y, 0.11], [0, 0, 0], [1, 0.08, 0.05], false);
        add(shield, panel, 0xf6b96a, [0, 0.1, 0.12], [0, 0, 0.78], [0.38, 0.38, 0.08]);
      }
    } else if (kind === "lookout") {
      // Belted trench coat, collar up, shirt and tie at the throat, binoculars on a strap.
      const coat = kit.fabric(
        { base: 0x9a7b4f, pattern: "herringbone", folds: [0.3, 0.55, 0.8], seams: [0.25, 0.75], energy: 0.6, grime: 0.5 },
        [2, 2],
        { side: THREE.DoubleSide },
      );
      add(spine, body("trench", TORSO, { open: (v) => 0.5 * smooth(0.7, 0.97, v) }), coat);
      add(
        spine,
        body("trenchSkirt", [
          { y: -0.6, rx: 0.34, rz: 0.25 },
          { y: -0.35, rx: 0.31, rz: 0.22 },
          { y: -0.1, rx: 0.29, rz: 0.2 },
        ]),
        coat,
      );
      add(spine, body("shirtL", SHIRT), kit.fabric({ base: 0xd8d2c4, energy: 0.3 }, [2, 2]));
      add(
        spine,
        shape("tieL", () =>
          cutPanel(
            [
              [-0.03, 0],
              [0.03, 0],
              [0.045, -0.2],
              [0, -0.25],
              [-0.045, -0.2],
            ],
            0.012,
          ),
        ),
        0x6a1d24,
        [0, 0.8, 0.13],
        [-0.25, 0, 0],
        1,
        "fine",
      );
      add(
        spine,
        body(
          "trenchCollar",
          [
            { y: 0.68, rx: 0.21, rz: 0.17 },
            { y: 0.82, rx: 0.2, rz: 0.17 },
            { y: 0.92, rx: 0.22, rz: 0.19 },
          ],
          { open: () => 0.75 },
        ),
        coat,
      );
      add(
        spine,
        body("belt", [
          { y: 0.06, rx: 0.275, rz: 0.19 },
          { y: 0.13, rx: 0.272, rz: 0.188 },
        ]),
        0x4a3220,
      );
      add(spine, rounded, 0xb58a3a, [0, 0.095, 0.2], [0, 0, 0], [0.08, 0.06, 0.025], "fine");
      for (const [x, y] of [
        [-0.08, 0.42],
        [0.08, 0.42],
        [-0.08, 0.26],
        [0.08, 0.26],
      ])
        add(spine, bead, 0x3a2a18, [x, y, 0.228], [0, 0, 0], 0.018, false);
      for (const side of [-1, 1]) {
        add(
          spine,
          shape(`lapelL${side}`, () =>
            cutPanel(
              [
                [0, 0],
                [side * 0.1, 0.03],
                [side * 0.12, -0.06],
                [side * 0.03, -0.24],
              ],
              0.014,
            ),
          ),
          coat,
          [side * 0.07, 0.72, 0.205],
          [-0.08, side * 0.3, 0],
          1,
          "fine",
        );
        add(spine, can, 0x17171c, [side * 0.05, 0.46, 0.245], [Math.PI / 2, 0, 0], [0.035, 0.1, 0.035], "fine");
      }
      add(spine, rounded, 0x26262c, [0, 0.48, 0.245], [0, 0, 0], [0.07, 0.04, 0.05], false);
      for (const side of [-1, 1] as const) arm(spine, side, coat, skin, 0xd8d2c4);
    } else if (kind === "sneaky") {
      // Hoodie with the hood up, kangaroo pocket and drawstrings; a red bandana over the lower face.
      const hoodie = kit.fabric(HOODIE, [3, 3], { side: THREE.DoubleSide });
      add(spine, body("hoodie", TORSO), hoodie);
      add(
        spine,
        shape("pocket", () =>
          cutPanel(
            [
              [-0.15, 0.08],
              [0.15, 0.08],
              [0.18, -0.08],
              [-0.18, -0.08],
            ],
            0.02,
          ),
        ),
        hoodie,
        [0, 0.2, 0.2],
        [0.05, 0, 0],
        1,
        "fine",
      );
      for (const side of [-1, 1])
        add(
          spine,
          shape("string", () => new THREE.CapsuleGeometry(0.009, 0.16, 2, 5)),
          0xd9d4c8,
          [side * 0.05, 0.64, 0.2],
          [0.15, 0, side * 0.06],
          1,
          false,
        );
      for (const side of [-1, 1] as const) arm(spine, side, hoodie, skin);
    } else {
      // Loud checked jacket open over a white shirt, bow tie, pocket square; both gloved arms wave.
      const jacket = kit.fabric(
        { base: 0xc49a3c, pattern: "checker", alt: 0x5b1a7a, patternColor: 0x2a1236, folds: [0.4, 0.7], energy: 0.5 },
        [2, 2],
        { side: THREE.DoubleSide },
      );
      const shirt = kit.fabric({ base: 0xf0ebe0, energy: 0.3, folds: [0.5] }, [2, 2]);
      add(spine, body("showJacket", TORSO, { open: (v) => 0.22 + 0.5 * smooth(0.4, 0.95, v) }), jacket);
      add(spine, body("showShirt", [{ y: 0.15, rx: 0.27, rz: 0.18 }, ...SHIRT]), shirt);
      const red = PALETTE.red;
      for (const side of [-1, 1]) {
        add(
          spine,
          shape(`bow${side}`, () =>
            cutPanel(
              [
                [0, 0],
                [side * 0.09, 0.05],
                [side * 0.1, -0.05],
              ],
              0.025,
              0.008,
            ),
          ),
          red,
          [0, 0.78, 0.135],
          [0, 0, 0],
          1,
          "fine",
        );
        add(
          spine,
          shape(`lapelS${side}`, () =>
            cutPanel(
              [
                [0, 0],
                [side * 0.12, 0.04],
                [side * 0.15, -0.1],
                [side * 0.02, -0.36],
              ],
              0.014,
            ),
          ),
          0x3a1250,
          [side * 0.1, 0.74, 0.2],
          [-0.06, side * 0.38, 0],
          1,
          "fine",
        );
      }
      add(spine, bead, red, [0, 0.78, 0.15], [0, 0, 0], 0.028, "fine");
      add(
        spine,
        shape("square", () =>
          cutPanel(
            [
              [-0.05, 0],
              [0.05, 0],
              [0.03, 0.05],
              [0, 0.03],
              [-0.03, 0.06],
            ],
            0.01,
          ),
        ),
        red,
        [-0.2, 0.55, 0.21],
        [0, -0.35, 0],
        1,
        false,
      );
      for (const side of [-1, 1] as const) {
        // The arm extends up from the shoulder; the engine swings it about z.
        const pivot = group(spine, [side * 0.38, 0.66, 0]);
        add(
          pivot,
          body(
            "showArm",
            [
              { y: -0.05, rx: 0.1, rz: 0.1 },
              { y: 0.1, rx: 0.1, rz: 0.1 },
              { y: 0.3, rx: 0.08, rz: 0.085 },
              { y: 0.34, rx: 0.085, rz: 0.088 },
              { y: 0.58, rx: 0.07, rz: 0.075 },
              { y: 0.62, rx: 0.08, rz: 0.08 },
            ],
            { capBottom: true },
          ),
          jacket,
        );
        add(
          pivot,
          body("showCuff", [
            { y: 0.58, rx: 0.074, rz: 0.078 },
            { y: 0.66, rx: 0.08, rz: 0.084 },
          ]),
          shirt,
          [0, 0, 0],
          [0, 0, 0],
          1,
          "fine",
        );
        add(
          pivot,
          shape(`glove${side}`, () => sculptHand({ size: 0.17, curl: 0.12, spread: 0.22, thumb: side < 0 ? 1 : -1, segments: 8 })),
          0xf4efe4,
          [0, 0.66, 0],
          [Math.PI, 0, 0],
          1,
          "fine",
        );
        if (side < 0) armL = pivot;
        else armR = pivot;
      }
    }
    // Neck and head. The head joint sits where the old one did (y 1.92 on the body) so hitboxes still fit.
    add(spine, body("neck", [{ y: .7, rx: .085, rz: .085 }, { y: .9, rx: .08, rz: .08 }, { y: .99, rx: .086, rz: .09 }]), skin, [0, 0, .01], [0, 0, 0], 1, "fine");
    const head = group(spine, [0, .92, .01]);
    const c = .3;
    const headSpec: HeadSpec = kind === "lookout" ? { ...HEAD, jaw: .22, chin: .1, width: .52 } : kind === "sneaky" ? { ...HEAD, jaw: .42, chin: .16, cheek: .18, width: .48 } : { ...HEAD, jaw: .28, cheek: .1, width: .52, height: .58 };
    add(head, shape(`head${kind}`, () => sculptHead({ ...headSpec, asym: (r() - .5) * .06 })), skin, [0, c, 0]);
    let rig: FaceRig;
    if (officer) {
      rig=face(head,{head:headSpec,centre:c,skin,hair,iris:0x315079,nose:{width:.083,length:.074,height:.12},brow:{length:.14,thick:.034,tilt:.28},mouth:{width:.074,lip:.01,grin:-.32}});
      add(head,body("officerCap",[{y:0,rx:.29,rz:.3},{y:.13,rx:.31,rz:.32},{y:.24,rx:.2,rz:.19}],{capTop:true}),0x172338,[0,c+.11,0]);
      add(head,body("visor",[{y:0,rx:.26,rz:.19},{y:.03,rx:.28,rz:.2}],{capTop:true}),piping,[0,c+.13,.19]);
      if(armor || kind==="shield") add(head,body("mask",[{y:0,rx:.27,rz:.28},{y:.14,rx:.29,rz:.29}]),0x101927,[0,c-.04,.025]);
      if(commander) for(const side of [-1,1]) add(head,shape("crest",()=>bentSpike({length:.32,radius:.082,bendZ:-.15})),piping,[.18*side,c+.23,0],[0,0,-side*.5]);
    } else if (kind === "lookout") {
      rig = face(head, { head: headSpec, centre: c, skin, hair, iris: 0x5a3a22, nose: { width: .075, length: .075, height: .13, hook: .25 }, mouth: { width: .05, lip: .011, grin: .1 }, brow: { length: .13, thick: .026, tilt: -.05 } });
      // Flat cap pulled low, sideburns, short hair at the back.
      const tweed = kit.fabric({ base: 0x6b5a46, pattern: "herringbone", energy: .5 }, [2, 2]);
      add(head, ball, tweed, [0, c + .23, -.01], [.14, 0, .04], [.275, .12, .3]);
      add(head, ball, tweed, [0, c + .2, .24], [.25, 0, 0], [.2, .025, .12]);
      for (const side of [-1, 1]) add(head, ball, hair, [side * .235, c + .05, .04], [0, 0, 0], [.03, .07, .045], "fine");
      add(head, ball, hair, [0, c + .03, -.15], [0, 0, 0], [.24, .14, .18], false);
    } else if (kind === "sneaky") {
      rig = face(head, { head: headSpec, centre: c, skin, hair, iris: 0x4f7d3a, nose: null, mouth: null, brow: { length: .11, thick: .02, tilt: .3 } });
      const hoodie = kit.fabric(HOODIE, [3, 3], { side: THREE.DoubleSide });
      add(head, shape("hood", () => new THREE.SphereGeometry(1, 18, 12, Math.PI / 2 + .72, Math.PI * 2 - 1.44, 0, Math.PI * .8)), hoodie, [0, c + .03, -.03], [0, 0, 0], [.31, .37, .33]);
      const bandana = kit.fabric({ base: 0xb0101f, pattern: "diamond", alt: 0x7a0a16, energy: .4 }, [2, 1]);
      add(head, shape("bandana", () => new THREE.SphereGeometry(1, 18, 8, Math.PI / 2 - 1.3, 2.6, Math.PI * .5, Math.PI * .32)), bandana, [0, c, .005], [0, 0, 0], [.27, .31, .3]);
      add(head, bead, bandana, [0, c - .07, -.27], [0, 0, 0], .05, "fine");
      for (let i = 0; i < 3; i++) add(head, shape(`fringe${i}`, () => bentSpike({ length: .13 - i * .015, radius: .035, flat: .6, bendZ: .02 })), hair, [(i - 1) * .06, c + .26, .2], [Math.PI - .5, 0, (i - 1) * .2], 1, "fine");
    } else {
      rig = face(head, { head: headSpec, centre: c, skin, hair, iris: 0x3a6aa8, eye: .054, nose: { width: .08, length: .07, height: .11 }, mouth: { width: .075, lip: .012, grin: 1, teeth: true }, brow: { length: .12, thick: .022, tilt: .32 } });
      const black = 0x151217;
      add(head, body("hat", [{ y: 0, rx: .17, rz: .16 }, { y: .1, rx: .168, rz: .158 }, { y: .3, rx: .165, rz: .155 }, { y: .34, rx: .176, rz: .166 }], { capTop: true }), black, [0, c + .24, -.01], [-.05, 0, .07]);
      add(head, body("brim", [{ y: -.012, rx: .25, rz: .23 }, { y: .004, rx: .26, rz: .24 }, { y: .016, rx: .2, rz: .19 }, { y: .02, rx: .16, rz: .15 }], { capBottom: true }), black, [0, c + .25, -.01], [-.05, 0, .07]);
      add(head, body("band", [{ y: .04, rx: .173, rz: .163 }, { y: .1, rx: .171, rz: .161 }]), PALETTE.red, [0, c + .24, -.01], [-.05, 0, .07], 1, false);
      for (const side of [-1, 1] as const) add(head, shape(`tache${side}`, () => bentSpike({ length: .1, radius: .02, flat: .6, bendX: -side * .035 })), hair, [side * .015, c - .095, headSurface(headSpec, 0, -.1) + .01], [0, 0, -side * 1.85], 1, "fine");
      add(head, ball, hair, [0, c + .08, -.1], [0, 0, 0], [.26, .16, .22], false);
    }
    return { spine, head, face: rig, armL, armR, gunMount };
  };

  /* ------------------------------------------------------------ the Joker */
  /**
   * The player: a tall, gaunt clown in a pinstriped purple tailcoat over a green waistcoat, lilac shirt and
   * gold tie, white gloves and pointed green shoes; spiky green hair swept back towards the camera.
   * He faces -z, so front-facing forms are built in "F" sub-groups turned half round.
   */
  const buildJoker = (root: THREE.Object3D) => {
    // One painted pinstripe cloth for the whole suit; deep plum so the neon rims and brushwork read on it.
    const pinstripe = { base: 0x3e1566, pattern: "pinstripe" as const, patternColor: 0x8f7ad8, seams: [.5], folds: [.3, .5, .7], energy: .85 };
    const suit = kit.fabric(pinstripe, [3, 2], { side: THREE.DoubleSide, rimStrength: .16 });
    const sleeve = kit.fabric(pinstripe, [2, 2], { rimStrength: .16 });
    const trousers = kit.fabric(pinstripe, [2, 2], { rimStrength: .16 });
    const satin = kit.paint(0x2e0d4c, { rimStrength: .45 });
    const vest = kit.fabric({ base: 0x1da11f, pattern: "knit", energy: .4, folds: [.4] }, [3, 3], { side: THREE.DoubleSide });
    const shirt = kit.fabric({ base: 0xd9c9ef, energy: .3, folds: [.5] }, [2, 2], { side: THREE.DoubleSide });
    // Pale ivory with a grey-green undertone; the make-up is modelled on the face, not painted into the skin.
    const skin = kit.skin({ base: 0xebe9dc, blush: 0xd5dccd, seed: 9 });
    const glove = 0xf4efe4;
    const hairBright = kit.hair(0x2fb24a), hairDark = kit.hair(0x0c5a2c), hairLime = kit.hair(0x9fe04a);
    const shoe = kit.paint(0x2a7a1f, { rimStrength: .45 });

    const legs = group(root);
    const legsF = group(legs); legsF.quaternion.copy(HALF_TURN);
    const leg = body("jokerLeg", [{ y: .14, rx: .08, rz: .085 }, { y: .36, rx: .09, rz: .1, back: .02 }, { y: .55, rx: .1, rz: .1, front: .012 }, { y: .85, rx: .13, rz: .13 }, { y: 1.16, rx: .16, rz: .15 }], { rows: 3 });
    const shoeShape = shape("jokerShoe", () => sculptShoe({ length: .42, width: .15, height: .14, point: .75 }));
    for (const sx of [-.17, .17]) {
      const hip = group(legsF,[sx,1.1,0]);
      hip.name = sx < 0 ? "leftHip" : "rightHip";
      add(hip, leg, trousers, [0,-1.1,0]);
      add(hip, shoeShape, shoe, [0, -1.03, .08]);
      add(hip, body("spat", [{ y: .08, rx: .09, rz: .13 }, { y: .2, rx: .088, rz: .095 }]), 0xd9c9ef, [0,-1.1,.02], [0, 0, 0], 1, "fine");
    }

    const torso = group(root, [0, 1.1, 0]);
    const torsoF = group(torso); torsoF.quaternion.copy(HALF_TURN);
    add(torsoF, body("jacket", [
      { y: -.12, rx: .31, rz: .22 }, { y: .16, rx: .27, rz: .19, back: .02 }, { y: .5, rx: .33, rz: .22, front: .03 },
      { y: .8, rx: .42, rz: .23, square: .5, back: .03 }, { y: .94, rx: .37, rz: .21, square: .7 }, { y: 1.02, rx: .19, rz: .15 }, { y: 1.06, rx: .13, rz: .12 },
    ], { open: v => .12 + .64 * smooth(.42, .95, v) + .5 * smooth(.22, .04, v) }), suit);
    add(torsoF, body("vest", [{ y: .14, rx: .255, rz: .18 }, { y: .5, rx: .3, rz: .2, front: .02 }, { y: .82, rx: .36, rz: .195 }, { y: .98, rx: .17, rz: .13 }], { open: v => .34 * smooth(.5, .95, v) }), vest);
    add(torsoF, body("jokerShirt", [{ y: .55, rx: .27, rz: .18 }, { y: .85, rx: .3, rz: .18 }, { y: 1.0, rx: .15, rz: .12 }, { y: 1.08, rx: .11, rz: .105 }]), shirt);
    add(torsoF, body("jokerCollar", [{ y: 1.0, rx: .135, rz: .13 }, { y: 1.12, rx: .128, rz: .124 }, { y: 1.17, rx: .145, rz: .135 }], { open: () => .38 }), shirt, [0, 0, 0], [0, 0, 0], 1, "fine");
    const gold = 0xf5a623;
    add(torsoF, shape("jokerTie", () => cutPanel([[-.035, 0], [.035, 0], [.05, -.3], [0, -.37], [-.05, -.3]], .014)), gold, [0, .99, .135], [-.24, 0, 0], 1, "fine");
    add(torsoF, bead, gold, [0, 1.0, .125], [0, 0, 0], [.04, .035, .03], "fine");
    for (const y of [.18, .3, .42]) add(torsoF, bead, 0xf5a623, [.0, y, .232], [0, 0, 0], .016, false);
    for (const side of [-1, 1]) {
      add(torsoF, shape(`jokerLapel${side}`, () => cutPanel([[side * .09, .14], [side * -.05, .18], [side * -.1, -.25], [side * .03, -.04], [side * .12, .02]], .016)), satin, [side * .18, .8, .2], [-.1, side * .42, 0], 1, "fine");
      add(torsoF, body("shoulderSeam", [
        { y: -.12, rx:.13, rz:.14 }, { y: .015, rx:.156, rz:.157 }, { y:.095, rx:.098, rz:.12 }, { y:.118, rx:.044, rz:.068 }
      ], {capTop:true}), suit, [side*.34,.873,0],[0,0,-side*.18]);
    }
    add(torsoF, ball, kit.paint(PALETTE.neon, { emissive: 0x0a5a10 }), [-.2, .84, .235], [0, 0, 0], .03, "fine");
    add(torsoF, body("jokerNeck", [{ y: 1.0, rx: .09, rz: .09 }, { y: 1.24, rx: .08, rz: .085 }, { y: 1.38, rx: .086, rz: .09 }]), skin, [0, 0, .01], [0, 0, 0], 1, "fine");
    // A turned-up coat collar wraps the back and sides of the neck.
    add(torsoF, body("coatCollar", [{ y: .96, rx: .21, rz: .175 }, { y: 1.1, rx: .19, rz: .165 }, { y: 1.2, rx: .215, rz: .185 }], { open: () => 1.15 }), suit);
    // Coat tails hang at his back (the camera side) from their own hinge, so they can sway and kick.
    const tails = group(torso, [0, .1, .17]);
    for (const side of [-1, 1]) add(tails, shape(`tail${side}`, () => cutPanel([[-.12, 0], [.12, 0], [.1, -.62], [side * .03, -.8], [-.08, -.66]], .025, .01)), suit, [side * .12, 0, 0], [-.06, side * .12, side * .04], 1, true);

    const head = group(torso, [0, 1.36, 0]);
    const headF = group(head); headF.quaternion.copy(HALF_TURN);
    const c = .14;
    // Long and gaunt: a narrow jaw and forward chin, high cheekbones over hollow cheeks, deep sockets.
    const spec: HeadSpec = { width: .39, height: .64, depth: .5, jaw: .64, chin: .28, cheek: .26, brow: .14, socket: .13, crown: 1.05, asym: .05, drop: .12, hollow: .16, segments: Math.max(headSeg, 28) };
    // The procedural body and head are a fallback: the supplied model replaces them once loaded (see world.ts).
    const fallbackHead = group(headF);
    const headGeo = shape("jokerHead", () => sculptHead(spec));
    add(fallbackHead, headGeo, skin, [0, c, 0]);
    clownFace(fallbackHead, headGeo, c, skin, hairDark);
    for (const side of [-1, 1] as const) add(fallbackHead, shape(`ear.115${side}`, () => sculptEar(.115, side)), skin, [side * spec.width * .49, c - .01, -.02], [0, 0, side * -.08], 1, "fine");
    // Hair: a dark cap with ~26 swept locks, longest at the back and crown, pushed back and up. The cap sits
    // high so the forehead stays broad.
    add(fallbackHead, ball, hairDark, [0, c + .225, -.06], [0, 0, 0], [.232, .18, .262]);
    // The back of the head (the side the camera sees) is all hair, down to the nape.
    add(fallbackHead, ball, hairDark, [0, c + .05, -.1], [.25, 0, 0], [.228, .26, .2]);
    const rand = (() => { let s = 4; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
    const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), q = new THREE.Quaternion(), twist = new THREE.Quaternion();
    // Locks grow from the scalp and flow away from a hairline at the front: over the crown, back towards the
    // camera and down to the nape, lying along the head with their tips flaring out (more at the crown).
    const LOCKS = segments >= 14 ? 38 : 26;
    const hairCentre = new THREE.Vector3(0, c + .12, -.04), hairline = new THREE.Vector3(0, c + .32, .16);
    const n = new THREE.Vector3(), flow = new THREE.Vector3();
    for (let i = 0; i < LOCKS; i++) {
      const a = (i / LOCKS) * Math.PI * 1.7 - Math.PI * .85 + (rand() - .5) * .2;
      const e = -.6 + ((i * 7) % 5) * .42 + rand() * .2;
      // Nothing across the face: the front quarter only gets locks high on the crown.
      if (Math.abs(a) > Math.PI * .6 && e < .95) continue;
      const p = new THREE.Vector3(Math.sin(a) * .22 * Math.cos(e), .21 * Math.sin(e), -Math.cos(a) * .25 * Math.cos(e)).add(hairCentre);
      n.copy(p).sub(hairCentre).normalize();
      flow.copy(p).sub(hairline).normalize();
      flow.addScaledVector(n, -flow.dot(n));
      if (flow.lengthSq() < 1e-4) flow.set(0, -.3, -1);
      const lift = .1 + .23 * smooth(-.2, 1.1, e);
      dir.copy(flow.normalize()).addScaledVector(n, lift).normalize();
      p.addScaledVector(n, -.03);
      q.setFromUnitVectors(up, dir).multiply(twist.setFromAxisAngle(up, rand() * Math.PI));
      const len = .19 + rand() * .09 + smooth(-.6, .4, e) * .08;
      const lock = shape(`lock${i % 6}`, () => bentSpike({ length: .26 + (i % 6) * .03, radius: .102, flat: .68, bendZ: -.12 + (i % 3) * .03, radial: 10 }));
      const mesh = add(fallbackHead, lock, i % 5 === 3 ? hairLime : i % 2 ? hairBright : hairDark, [p.x, p.y, p.z], [0, 0, 0], [1, len / .34, 1], i % 2 ? true : "fine");
      mesh.quaternion.copy(q);
    }
    // Wild forelocks: big curling locks that sweep up and out from the hairline, clear of the eyes.
    const FORELOCKS: { x: number; tilt: number; len: number; paint: Paint }[] = [
      { x: -.13, tilt: -.85, len: .3, paint: hairDark }, { x: -.075, tilt: -.45, len: .34, paint: hairBright }, { x: -.02, tilt: -.12, len: .3, paint: hairLime },
      { x: .04, tilt: .28, len: .36, paint: hairBright }, { x: .095, tilt: .6, len: .3, paint: hairDark }, { x: .14, tilt: .95, len: .26, paint: hairBright },
    ];
    FORELOCKS.forEach((f, i) => {
      const lock = shape(`forelock${i % 3}`, () => bentSpike({ length: .3, radius: .062, flat: .55, bendZ: -.1 - (i % 3) * .03, bendX: (i % 2 ? .05 : -.05), radial: 9 }));
      const mesh = add(fallbackHead, lock, f.paint, [f.x, c + .26 - Math.abs(f.x) * .35, .15 - Math.abs(f.x) * .4], [-.35 - (i % 2) * .15, 0, -f.tilt], [1, f.len / .3, 1], i % 2 ? true : "fine");
      mesh.rotateX(-.25);
    });

    // Gun arm: one rigid sleeve from the shoulder joint, pointing -z, ending in a gloved fist on the grip.
    const shoulder = group(torso, [.398, .91, 0]);
    const ARM: Ring[] = [{ y: -.76, rx: .088, rz: .088 }, { y: -.66, rx: .08, rz: .085 }, { y: -.42, rx: .09, rz: .095 }, { y: -.37, rx: .096, rz: .1 }, { y: -.15, rx: .11, rz: .115 }, { y: .04, rx: .125, rz: .125 }];
    add(shoulder, body("jokerArm", ARM, { capTop: true }), sleeve, [0, 0, 0], [Math.PI / 2, 0, 0]);
    add(shoulder, body("jokerCuff", [{ y: -.82, rx: .072, rz: .072 }, { y: -.74, rx: .082, rz: .082 }]), shirt, [0, 0, 0], [Math.PI / 2, 0, 0], 1, "fine");
    add(shoulder, shape("jokerFist", () => sculptHand({ size: .16, curl: 1.35, thumb: 1, segments: 8 })), glove, [0, -.01, -.8], [Math.PI / 2, Math.PI / 2, 0], 1, "fine");
    const purple = PALETTE.deepPurple, blue = 0x5d6ee0, dark = 0x2a1240, toxic = PALETTE.toxic;
    const gun = group(shoulder);
    add(gun, rounded, purple, [0, .05, -1.03], [0, 0, 0], [.13, .17, .34]);
    add(gun, can, dark, [0, .07, -.98], [Math.PI / 2, 0, 0], [.085, .16, .085]);
    add(gun, can, blue, [0, .1, -1.16], [Math.PI / 2, 0, 0], [.045, .46, .045]);
    add(gun, rounded, PALETTE.lightPurple, [0, .152, -1.15], [0, 0, 0], [.03, .03, .44], false);
    add(gun, shape("muzzleRing", () => new THREE.TorusGeometry(.05, .014, 6, 14)), blue, [0, .1, -1.38], [0, 0, 0], 1, "fine");
    add(gun, rounded, toxic, [0, -.09, -.9], [.32, 0, 0], [.1, .22, .11]);
    add(gun, shape("guard", () => new THREE.TorusGeometry(.05, .01, 5, 10, Math.PI)), dark, [0, -.03, -1.0], [0, Math.PI / 2, Math.PI], 1, false);
    add(gun, rounded, dark, [0, .16, -.88], [-.4, 0, 0], [.03, .06, .05], false);
    const burst = group(shoulder);
    add(burst, rounded, 0x21354c, [0, 0.055, -1.16], [0, 0, 0], [0.2, 0.26, 0.76]);
    add(burst, rounded, 0xf6b96a, [0, -0.16, -1.12], [0.25, 0, 0], [0.13, 0.32, 0.19]);
    for (let i = 0; i < 4; i++) add(burst, rounded, toxic, [0, 0.12, -1.1 - i * 0.11], [0, 0, 0], [0.215, 0.09, 0.05], false);
    add(burst, can, dark, [0, 0.1, -1.57], [Math.PI / 2, 0, 0], [0.069, 0.32, 0.069]);
    // A forked arc emitter and insulated coils distinguish the Jester at shoulder distance.
    const coil = shape("jesterCoil", () => new THREE.TorusGeometry(0.14, 0.024, 6, 16));
    for (let i = 0; i < 3; i++) add(burst, coil, i === 1 ? 0xffbe56 : 0xadff49, [0, 0.1, -1.48 - i * 0.105], [0, 0, 0], 1, false);
    for (const side of [-1, 1]) {
      add(burst, rounded, 0x8339bc, [side * 0.125, 0.2, -1.61], [-0.23, 0, 0], [0.065, 0.09, 0.5]);
      add(burst, rounded, 0xbaff48, [side * 0.125, 0.26, -1.85], [0, 0, 0.785], [0.095, 0.095, 0.095], false);
    }
    const shotgun = group(shoulder);
    add(shotgun, rounded, purple, [0, .04, -1.0], [0, 0, 0], [.16, .18, .5]);
    for (const sx of [-.045, .045]) add(shotgun, can, 0x3a3640, [sx, .12, -1.38], [Math.PI / 2, 0, 0], [.04, .8, .04], "fine");
    add(shotgun, rounded, toxic, [0, 0, -1.36], [0, 0, 0], [.18, .12, .3]);
    add(shotgun, rounded, dark, [0, -.04, -.66], [-.25, 0, 0], [.13, .2, .3]);
    add(shotgun, rounded, PALETTE.lightPurple, [0, .14, -.8], [0, 0, 0], [.05, .05, .14], false);

    // Long Laugh: a long-barrelled rifle with a scope and a muzzle brake.
    const sniper = group(shoulder);
    add(sniper, rounded, dark, [0, .03, -.98], [0, 0, 0], [.12, .16, .42]);
    add(sniper, rounded, purple, [0, -.02, -.66], [-.2, 0, 0], [.11, .17, .32]);
    add(sniper, can, 0x3a3640, [0, .09, -1.55], [Math.PI / 2, 0, 0], [.03, 1.1, .03], "fine");
    add(sniper, rounded, toxic, [0, .09, -2.08], [0, 0, 0], [.07, .07, .12]);
    add(sniper, can, 0x1c1a22, [0, .21, -1.0], [Math.PI / 2, 0, 0], [.05, .34, .05], "fine");
    for (const z of [-.82, -1.18]) add(sniper, shape("scopeRing", () => new THREE.TorusGeometry(.058, .014, 6, 14)), toxic, [0, .21, z], [0, 0, 0], 1, false);
    add(sniper, rounded, PALETTE.lightPurple, [0, -.12, -1.12], [.3, 0, 0], [.04, .14, .04], false);
    // Gag Grenade: a stubby drum launcher with a wide, ringed tube.
    const launcher = group(shoulder);
    add(launcher, rounded, purple, [0, .02, -.98], [0, 0, 0], [.17, .2, .46]);
    add(launcher, can, 0xf6b96a, [0, -.06, -.96], [0, 0, Math.PI / 2], [.15, .2, .15]);
    add(launcher, can, 0x2a2730, [0, .12, -1.32], [Math.PI / 2, 0, 0], [.1, .62, .1]);
    for (const z of [-1.15, -1.55]) add(launcher, shape("launchRing", () => new THREE.TorusGeometry(.11, .022, 6, 16)), toxic, [0, .12, z], [0, 0, 0], 1, false);
    add(launcher, rounded, dark, [0, -.14, -.74], [.3, 0, 0], [.1, .2, .11]);

    const leftArm = group(torso, [-.398, .91, 0]);
    add(leftArm, body("jokerArm", ARM, { capTop: true }), sleeve);
    add(leftArm, body("jokerCuff", [{ y: -.82, rx: .072, rz: .072 }, { y: -.74, rx: .082, rz: .082 }]), shirt, [0, 0, 0], [0, 0, 0], 1, "fine");
    add(leftArm, shape("jokerHandL", () => sculptHand({ size: .16, curl: .45, thumb: -1, segments: 8 })), glove, [0, -.8, 0], [0, -Math.PI / 2, 0], 1, "fine");

    return { legs, legsFront: legsF, torso, torsoFront: torsoF, head, headFront: headF, fallbackHead, shoulder, gun, shotgun, burst, sniper, launcher, leftArm, tails };
  };

  return { buildGoon, buildJoker };
}
