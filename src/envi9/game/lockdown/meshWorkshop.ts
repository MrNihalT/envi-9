import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type Vec = readonly [number, number, number];
type XY = readonly [number, number];
type Part = { geometry: T.BufferGeometry; finish: T.Material; matrix: T.Matrix4; transient: boolean };

/** Models share the same low-segment primitives. Each rigid joint renders one mesh per material. */
export function workshop() {
  const owned = new Set<T.BufferGeometry>();
  const made = new Set<T.Material>();
  const textures = new Set<T.Texture>();
  const cached = new Map<string, T.BufferGeometry>();
  const matrix = new T.Object3D();
  const axis = new T.Vector3(0, 1, 0);
  const point = (v: Vec) => new T.Vector3(...v);

  function geometry<G extends T.BufferGeometry>(value: G) {
    owned.add(value);
    return value;
  }
  function material<M extends T.Material>(value: M) {
    made.add(value);
    return value;
  }
  function texture(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
    const bitmap = document.createElement("canvas");
    bitmap.width = width;
    bitmap.height = height;
    draw(bitmap.getContext("2d")!);
    const map = new T.CanvasTexture(bitmap);
    textures.add(map);
    return map;
  }
  function cachedGeometry(name: string, create: () => T.BufferGeometry) {
    const result = cached.get(name) ?? geometry(create());
    cached.set(name, result);
    return result;
  }
  function surface(color: number, roughness = .79, metalness = 0, extra: T.MeshStandardMaterialParameters = {}) {
    return material(new T.MeshStandardMaterial({ color, roughness, metalness, ...extra }));
  }
  function flat(color: number, extra: T.MeshBasicMaterialParameters = {}) {
    return material(new T.MeshBasicMaterial({ color, ...extra }));
  }
  function finishTexture(kind: "cloth" | "steel" | "skin") {
    const size = 64;
    const map = texture(size, size, ctx => {
      const data = ctx.createImageData(size, size);
      let seed = 98761;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          const random = seed / 4294967296;
          const weave = kind === "cloth" ? Math.sin(x * Math.PI / 2) * Math.cos(y * Math.PI / 2) * 17 : 0;
          const brush = kind === "steel" ? Math.sin(y * Math.PI / 4) * 17 + Math.sin(y * Math.PI / 2) * 6 : 0;
          const pores = kind === "skin" ? Math.sin(x * Math.PI / 8 + y * Math.PI / 4) * 6 : 0;
          const value = 172 + weave + brush + pores + random * 28;
          const offset = (y * size + x) * 4;
          data.data.set([value, value, value, 255], offset);
        }
      }
      ctx.putImageData(data, 0, 0);
    });
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(kind === "cloth" ? 3 : 1, 3);
    return map;
  }
  function contour(profile: readonly XY[], segments = 12) {
    const key = `lathe-${segments}-${profile.map(pair => pair.join(",")).join("_")}`;
    return cachedGeometry(key, () => new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), segments));
  }
  function outline(points: readonly XY[]) {
    const path = new T.Shape();
    points.forEach(([x, y], i) => {
      if (i === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    });
    path.closePath();
    return path;
  }
  function cut(points: readonly XY[], depth: number, bevel: number) {
    return new T.ExtrudeGeometry(outline(points), {
      depth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
      steps: 1,
      curveSegments: 10,
    });
  }
  function joint(parent: T.Object3D, at: Vec = [0, 0, 0]) {
    const group = new T.Group();
    group.position.set(...at);
    parent.add(group);
    return group;
  }
  const cube = cachedGeometry("cube", () => new T.BoxGeometry());
  const rounded = cachedGeometry("round", () => new RoundedBoxGeometry(1, 1, 1, 1, .14));
  const orb = cachedGeometry("orb", () => new T.SphereGeometry(1, 14, 9));
  const bead = cachedGeometry("bead", () => new T.SphereGeometry(1, 8, 6));
  const barrel = cachedGeometry("barrel", () => new T.CylinderGeometry(1, 1, 1, 16));
  const taper = cachedGeometry("taper", () => new T.CylinderGeometry(.72, 1, 1, 10));
  const ring = cachedGeometry("ring", () => new T.TorusGeometry(1, .115, 6, 24));
  const sleeve = contour([[0, -.5], [.75, -.5], [.91, -.37], [1, -.11], [.94, .17], [.86, .42], [.78, .5], [0, .5]]);

  /**
   * Collects parts for one rigid joint. With `ink`, each part that is not tiny also gets an outline copy
   * (the ink material pushes it out along its normals), merged into one extra mesh for the joint.
   */
  function parts(parent: T.Object3D, ink?: T.Material) {
    const objects: Part[] = [];
    function save(mesh: T.BufferGeometry, finish: T.Material, transient = false) {
      matrix.updateMatrix();
      objects.push({ geometry: mesh, finish, matrix: matrix.matrix.clone(), transient });
      if (ink && !transient && Math.max(matrix.scale.x, matrix.scale.y, matrix.scale.z) * (mesh.boundingSphere?.radius ?? 1) >= .02) {
        objects.push({ geometry: mesh, finish: ink, matrix: matrix.matrix.clone(), transient: false });
      }
    }
    function add(mesh: T.BufferGeometry, finish: T.Material, at: Vec = [0, 0, 0], size: Vec = [1, 1, 1], rotation: Vec = [0, 0, 0], transient = false) {
      matrix.position.set(...at);
      matrix.scale.set(...size);
      matrix.rotation.set(...rotation);
      save(mesh, finish, transient);
    }
    function link(mesh: T.BufferGeometry, finish: T.Material, from: Vec, to: Vec, width: number, depth = width) {
      const start = point(from);
      const end = point(to);
      const heading = end.clone().sub(start);
      matrix.position.copy(start).lerp(end, .5);
      matrix.scale.set(width, heading.length(), depth);
      matrix.quaternion.setFromUnitVectors(axis, heading.normalize());
      save(mesh, finish);
    }
    function line(finish: T.Material, points: readonly Vec[], radius: number, segments = 12) {
      const curve = new T.CatmullRomCurve3(points.map(point));
      add(new T.TubeGeometry(curve, segments, radius, 5, false), finish, undefined, undefined, undefined, true);
    }
    function panel(points: readonly XY[], material: T.Material, at: Vec, depth: number, bevel = 0, rotation: Vec = [0, 0, 0]) {
      add(cut(points, depth, bevel), material, at, [1, 1, 1], rotation, true);
    }
    function build() {
      const bins = new Map<T.Material, T.BufferGeometry[]>();
      for (const piece of objects) {
        const part = piece.geometry.index ? piece.geometry.toNonIndexed()
          : piece.transient ? piece.geometry : piece.geometry.clone();
        if (piece.transient && piece.geometry !== part) piece.geometry.dispose();
        part.applyMatrix4(piece.matrix);
        const batch = bins.get(piece.finish) ?? [];
        batch.push(part);
        bins.set(piece.finish, batch);
      }
      for (const [finish, batch] of bins) {
        const combined = mergeGeometries(batch);
        batch.forEach(part => part.dispose());
        if (combined) parent.add(new T.Mesh(geometry(combined), finish));
      }
      objects.length = 0;
    }
    return { add, link, line, panel, build };
  }

  /** Takes ownership of a texture made elsewhere (disposed with the workshop). */
  function keepTexture<X extends T.Texture>(map: X) {
    textures.add(map);
    return map;
  }
  function dispose() {
    owned.forEach(mesh => mesh.dispose());
    made.forEach(finish => finish.dispose());
    textures.forEach(map => map.dispose());
  }
  return { geometry, material, texture, keepTexture, surface, flat, contour, joint, parts, cube, rounded, orb, bead, barrel, taper, ring, sleeve, finishTexture, dispose };
}

export type Workshop = ReturnType<typeof workshop>;
export type Parts = ReturnType<Workshop["parts"]>;
