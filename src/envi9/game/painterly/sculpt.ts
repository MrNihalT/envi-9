import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Procedural sculpting for stylised characters. Every builder returns a light, indexed geometry with normals
 * and UVs (u runs round the form, v runs along it) so the painted textures and the ink outline both work.
 * Forms face +z; callers turn them as needed.
 */

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const gauss = (x: number, w: number) => Math.exp(-((x / w) ** 2));

/** Averages the normals of vertices that share a position, so seams and poles shade and ink smoothly. */
export function weldNormals(geometry: THREE.BufferGeometry) {
  const pos = geometry.attributes.position, nor = geometry.attributes.normal;
  const groups = new Map<string, number[]>();
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 1e4)}|${Math.round(pos.getY(i) * 1e4)}|${Math.round(pos.getZ(i) * 1e4)}`;
    const list = groups.get(key);
    if (list) list.push(i); else groups.set(key, [i]);
  }
  const n = new THREE.Vector3();
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    n.set(0, 0, 0);
    for (const i of list) { n.x += nor.getX(i); n.y += nor.getY(i); n.z += nor.getZ(i); }
    n.normalize();
    for (const i of list) nor.setXYZ(i, n.x, n.y, n.z);
  }
  nor.needsUpdate = true;
  return geometry;
}

const finish = <G extends THREE.BufferGeometry>(g: G) => { g.computeVertexNormals(); weldNormals(g); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };

export type HeadSpec = {
  width: number; height: number; depth: number;
  /** Narrowing towards the chin (0 round … 1 sharp V). */
  jaw?: number;
  /** Chin pushed forward. */
  chin?: number;
  cheek?: number;
  brow?: number;
  /** Depth of the eye sockets. */
  socket?: number;
  /** Fullness of the back of the skull. */
  crown?: number;
  /** A small left/right difference so the face isn't machine-perfect. */
  asym?: number;
  /** Lengthens the lower half (jaw and chin) relative to the cranium; 0 keeps the head symmetric. */
  drop?: number;
  /** Hollows the cheeks under the cheekbones (a gaunt face). */
  hollow?: number;
  segments?: number;
};

/**
 * A head, not a ball: defined jaw and chin, cheekbones, brow ridge, eye sockets, temples, a fuller back of the
 * skull and a flat underside. The UV seam is at the back, the face at u = 0.5, v = 1 at the crown.
 */
export function sculptHead(s: HeadSpec) {
  const seg = s.segments ?? 24;
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * .75));
  g.rotateY(-Math.PI / 2);
  const pos = g.attributes.position;
  const jaw = s.jaw ?? .3, chin = s.chin ?? .12, cheek = s.cheek ?? .12, brow = s.brow ?? .1, socket = s.socket ?? .08, crown = s.crown ?? 1.08, asym = s.asym ?? .025;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const front = Math.max(0, z);
    const jawT = smooth(.1, -.9, y);
    let sx = 1 - jaw * jawT * .5 - .07 * gauss(y - .38, .25) * (1 - front * .5);
    sx += cheek * gauss(y + .02, .2) * front;
    let nx = x * sx, ny = y, nz = z;
    nz += chin * jawT * jawT * front;
    nz = z > 0 ? nz * (1 - .1 * gauss(y - .1, .55)) : nz * crown;
    nz += brow * gauss(y - .3, .1) * front * front * (1 - .5 * x * x);
    nz -= socket * gauss(Math.abs(x) - .36, .16) * gauss(y - .13, .12) * front;
    nz -= (s.hollow ?? 0) * gauss(Math.abs(x) - .52, .2) * gauss(y + .3, .17) * front;
    if (y < -.82) ny = -.82 + (y + .82) * .55;
    if (y > .75) ny = .75 + (y - .75) * .85;
    nx += asym * y * front;
    ny += asym * .5 * x * front;
    if (ny < 0) ny *= 1 + (s.drop ?? 0);
    pos.setXYZ(i, nx * s.width / 2, ny * s.height / 2, nz * s.depth / 2);
  }
  return finish(g);
}

/** Approximate depth of a sculpted head's surface at a point on the face (head-centre coordinates). */
export function headSurface(s: HeadSpec, x: number, y: number) {
  const u = x / (s.width / 2), v = y / (s.height / 2);
  return s.depth / 2 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) * .96;
}

export type Ring = {
  y: number; rx: number; rz: number;
  /** Bulge towards +z (chest, belly, knee caps). */
  front?: number;
  /** Bulge towards -z (shoulder blades, calves, seat). */
  back?: number;
  /** 0 elliptical … 1 squared off (shoulders, armour). */
  square?: number;
  dx?: number; dz?: number;
};

export type BodyOptions = {
  radial?: number;
  /** Rows generated between neighbouring rings. */
  rows?: number;
  capTop?: boolean;
  capBottom?: boolean;
  /**
   * Half-angle of an opening at the front (+z), by height (0 bottom … 1 top). Makes open jackets, V-necks and
   * hoods: the surface stops either side of the gap instead of closing.
   */
  open?: (v: number) => number;
};

/** Catmull-Rom through the ring list, sampled by field. */
function sampleRings(rings: Ring[], t: number): Required<Ring> {
  const n = rings.length - 1;
  const f = Math.min(n - 1e-6, Math.max(0, t * n));
  const i = Math.floor(f), u = f - i;
  const p = (k: number) => rings[Math.min(n, Math.max(0, k))];
  const cr = (key: keyof Ring) => {
    const a = (p(i - 1)[key] ?? 0) as number, b = (p(i)[key] ?? 0) as number, c = (p(i + 1)[key] ?? 0) as number, d = (p(i + 2)[key] ?? 0) as number;
    return .5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  };
  return { y: cr("y"), rx: Math.max(.001, cr("rx")), rz: Math.max(.001, cr("rz")), front: cr("front"), back: cr("back"), square: Math.max(0, cr("square")), dx: cr("dx"), dz: cr("dz") };
}

/**
 * Lofts a smooth body through cross-section rings (bottom to top): torsos with chests and shoulder blades,
 * limbs with knees, calves and elbows, sleeves and trouser legs. v follows height, so painted folds land at
 * the heights they are painted.
 */
export function sculptBody(rings: Ring[], o: BodyOptions = {}) {
  const radial = o.radial ?? 16;
  const rows = (rings.length - 1) * (o.rows ?? 4) + 1;
  const open = o.open;
  const positions: number[] = [], uvs: number[] = [], index: number[] = [];
  const y0 = rings[0].y, y1 = rings[rings.length - 1].y;
  const ringAt: Required<Ring>[] = [];
  for (let r = 0; r < rows; r++) {
    const ring = sampleRings(rings, r / (rows - 1));
    ringAt.push(ring);
    const v = (ring.y - y0) / (y1 - y0 || 1);
    const gap = open ? Math.max(0, open(v)) : 0;
    for (let c = 0; c <= radial; c++) {
      const u = c / radial;
      // Angle from the front (+z): the seam (or the opening) sits at the front when open, at the back otherwise.
      const phi = gap > 0 ? gap + u * (Math.PI * 2 - gap * 2) : Math.PI + u * Math.PI * 2;
      const s = Math.sin(phi), cz = Math.cos(phi);
      const e = 2 / (2 + ring.square * 2.5);
      const sx = Math.sign(s) * Math.abs(s) ** e, sz = Math.sign(cz) * Math.abs(cz) ** e;
      const z = sz * ring.rz + ring.front * Math.max(0, cz) ** 2 - ring.back * Math.max(0, -cz) ** 2;
      positions.push(sx * ring.rx + ring.dx, ring.y, z + ring.dz);
      // Closed: u = 0 and 1 at the back seam, 0.5 at the front. Open: 0 and 1 at the two edges of the gap.
      uvs.push(u, v);
    }
  }
  const w = radial + 1;
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < radial; c++) {
    const a = r * w + c, b = a + 1, cc = a + w, d = cc + 1;
    // Outward winding for phi running from the front round through +x.
    index.push(a, b, cc, b, d, cc);
  }
  const cap = (row: number, top: boolean) => {
    const ring = ringAt[row];
    const centre = positions.length / 3;
    positions.push(ring.dx, ring.y + (top ? .002 : -.002), ring.dz + ring.front * .3);
    uvs.push(.5, top ? 1 : 0);
    for (let c = 0; c < radial; c++) {
      const a = row * w + c, b = a + 1;
      if (top) index.push(a, b, centre); else index.push(a, centre, b);
    }
  };
  if (o.capTop && !open) cap(rows - 1, true);
  if (o.capBottom && !open) cap(0, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(index);
  return finish(g);
}

/** A tapered, bent clump: hair locks, eyebrows, moustaches, coat-tail points. Built along +y. */
export function bentSpike(o: { length: number; radius: number; bendX?: number; bendZ?: number; flat?: number; radial?: number }) {
  const g = new THREE.ConeGeometry(o.radius, o.length, o.radial ?? 7, 5);
  g.translate(0, o.length / 2, 0);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) / o.length;
    pos.setX(i, pos.getX(i) * (o.flat ?? 1) + (o.bendX ?? 0) * t * t);
    pos.setZ(i, pos.getZ(i) + (o.bendZ ?? 0) * t * t);
  }
  return finish(g);
}

/**
 * A hand: a squared palm, two-jointed fingers that curl towards the palm (-z), and an opposable thumb on the
 * `thumb` side (+1 = +x). The wrist is at the origin; fingers point down (-y).
 */
export function sculptHand(o: { size: number; curl: number; thumb: 1 | -1; spread?: number; segments?: number }) {
  const s = o.size, seg = o.segments ?? 8;
  const parts: THREE.BufferGeometry[] = [];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  const put = (geo: THREE.BufferGeometry, pos: [number, number, number], rot: [number, number, number], scale: [number, number, number] = [1, 1, 1]) => {
    const copy = geo.clone();
    copy.applyMatrix4(m.compose(p.set(...pos), q.setFromEuler(e.set(...rot)), sc.set(...scale)));
    parts.push(copy);
  };
  const palm = new THREE.SphereGeometry(1, seg + 2, seg);
  // Squarer palm: flatten the sphere's sides a little.
  const pp = palm.attributes.position;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i); pp.setX(i, Math.sign(x) * Math.abs(x) ** .8); }
  put(palm, [0, -s * .48, 0], [0, 0, 0], [s * .46, s * .52, s * .2]);
  const finger = (len: number) => new THREE.CapsuleGeometry(s * .085, len, 2, seg - 2);
  const spread = o.spread ?? .12;
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * s * .2;
    const len = s * (.24 + (i === 1 || i === 2 ? .05 : 0) - (i === 3 ? .04 : 0));
    const fx = o.thumb > 0 ? -x : x;
    const fan = (i - 1.5) * spread * (o.thumb > 0 ? -1 : 1);
    const a1 = o.curl * .7, a2 = o.curl * 1.5;
    // Proximal segment from the knuckle, then the distal segment bent further.
    const kx = fx, ky = -s * .92;
    const dir1 = new THREE.Vector3(Math.sin(fan), -Math.cos(a1), -Math.sin(a1)).normalize();
    put(finger(len), [kx + dir1.x * len * .55, ky + dir1.y * len * .55, dir1.z * len * .55], [a1, 0, fan]);
    const tip = new THREE.Vector3(kx, ky, 0).addScaledVector(dir1, len * 1.15);
    const dir2 = new THREE.Vector3(Math.sin(fan), -Math.cos(a2), -Math.sin(a2)).normalize();
    put(finger(len * .8), [tip.x + dir2.x * len * .45, tip.y + dir2.y * len * .45, tip.z + dir2.z * len * .45], [a2, 0, fan]);
  }
  put(finger(s * .26), [o.thumb * s * .4, -s * .5, -s * .12], [.5 + o.curl * .5, 0, o.thumb * (.75 - o.curl * .25)]);
  const merged = mergeGeometries(parts, false)!;
  parts.forEach(g => g.dispose()); palm.dispose();
  return finish(merged);
}

/** A shoe or boot pointing +z: flat sole, rounded heel, tapering toe that lifts slightly. */
export function sculptShoe(o: { length: number; width: number; height: number; point?: number }) {
  const g = new THREE.SphereGeometry(1, 14, 10);
  const pos = g.attributes.position;
  const point = o.point ?? .4;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const toe = smooth(.1, 1, z);
    let ny = y < -.35 ? -.35 + (y + .35) * .15 : y;
    ny = ny * (1 - .45 * smooth(-.3, 1, z)) + point * .35 * toe * toe;
    pos.setXYZ(i, x * o.width / 2 * (1 - point * toe * .55), ny * o.height / 2, z * o.length / 2);
  }
  return finish(g);
}

/** A nose seen from the front: narrow bridge, rounded tip, nostril wings; the back sits flat on the face. */
export function sculptNose(o: { width: number; length: number; height: number; hook?: number }) {
  const g = new THREE.SphereGeometry(1, 12, 10);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const down = smooth(1, -.7, y);
    const wing = gauss(y + .65, .22) * .3;
    const nx = x * (.38 + .5 * down + wing);
    const nz = (z > 0 ? z : z * .15) * (.3 + .7 * down) + (o.hook ?? 0) * gauss(y - .1, .35) * Math.max(0, z);
    pos.setXYZ(i, nx * o.width / 2, y * o.height / 2, nz * o.length);
  }
  return finish(g);
}

/** An ear: a cupped, rimmed oval. Faces +x for the right ear; pass side -1 for the left. */
export function sculptEar(size: number, side: 1 | -1) {
  const g = new THREE.SphereGeometry(1, 10, 8);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const cup = x * side > 0 ? -.45 * (1 - y * y) * (1 - z * z) : 0;
    pos.setXYZ(i, (x * .32 + cup * .3 * side) * size, y * .55 * size * (y < 0 ? .85 : 1), (z * .36 - .1 * y) * size);
  }
  return finish(g);
}

/** The cap of a sphere (upper part), used for eyelids and the brims of hoods. */
export function sphereCap(radius: number, angle: number, segments = 12) {
  return finish(new THREE.SphereGeometry(radius, segments, Math.max(4, Math.round(segments / 2)), 0, Math.PI * 2, 0, angle));
}

/** A shape cut from a flat outline with a soft bevel: lapels, pockets, collars, coat tails. */
export function cutPanel(points: readonly (readonly [number, number])[], depth: number, bevel = depth * .4) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6, steps: 1 });
  g.translate(0, 0, -depth / 2);
  // ExtrudeGeometry is non-indexed; normals already follow the bevel. UVs are in shape units: scale them.
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 2);
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}
