import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type Vec = readonly [number, number, number];
type XY = readonly [number, number];
type Part<F> = { geometry: T.BufferGeometry; finish: F; matrix: T.Matrix4; transient: boolean; ink: boolean };

/** Plain surfaces keep colour, roughness, metalness and glow in the geometry, so a whole joint draws in one call. */
function finishMaterial() {
  const material = new T.MeshStandardMaterial({ vertexColors: true });
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 finish;\nvarying vec3 vFinish;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFinish = finish;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFinish;")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vFinish.x;")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vFinish.y;")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += diffuseColor.rgb * vFinish.z;");
  };
  material.customProgramCacheKey = () => "envi9-lockdown-finish";
  return material;
}

/**
 * Models share the same low-segment primitives. Each rigid joint renders one mesh, plus one for every material that
 * carries its own picture. `light` trims the segments for phones, and `coarse` halves
 * them for models that are only seen from far away.
 */
export type Detail = "fine" | "light" | "coarse";
export function workshop(detail: Detail = "fine") {
  const coarse = detail === "coarse";
  const pick = (fine: number, light: number, far: number) => detail === "fine" ? fine : detail === "light" ? light : far;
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
  let shared: T.MeshStandardMaterial | null = null;
  const plain = new Map<T.Material, { color: T.Color; finish: Vec }>();
  /** A plain surface. The returned material is only a label: `parts` paints it into the shared mesh. */
  function surface(color: number, roughness = .79, metalness = 0, glow = 0) {
    const label = material(new T.MeshStandardMaterial({ color, roughness, metalness }));
    plain.set(label, { color: label.color, finish: [roughness, metalness, glow] });
    return label;
  }
  function flat(color: number, extra: T.MeshBasicMaterialParameters = {}) {
    return material(new T.MeshBasicMaterial({ color, ...extra }));
  }
  function contour(profile: readonly XY[], segments = 12) {
    segments = Math.max(6, Math.round(segments * pick(1, .7, .5)));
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
      bevelEnabled: bevel > 0 && !coarse,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
      steps: 1,
      curveSegments: pick(10, 6, 3),
    });
  }
  function joint(parent: T.Object3D, at: Vec = [0, 0, 0]) {
    const group = new T.Group();
    group.position.set(...at);
    parent.add(group);
    return group;
  }
  const cube = cachedGeometry("cube", () => new T.BoxGeometry());
  const rounded = cachedGeometry("round", () => coarse ? new T.BoxGeometry() : new RoundedBoxGeometry(1, 1, 1, 1, .14));
  const orb = cachedGeometry("orb", () => new T.SphereGeometry(1, pick(12, 9, 7), pick(8, 6, 5)));
  const bead = cachedGeometry("bead", () => new T.SphereGeometry(1, pick(7, 6, 5), pick(5, 4, 3)));
  const barrel = cachedGeometry("barrel", () => new T.CylinderGeometry(1, 1, 1, pick(14, 10, 7)));
  const taper = cachedGeometry("taper", () => new T.CylinderGeometry(.72, 1, 1, pick(10, 8, 6)));
  const ring = cachedGeometry("ring", () => new T.TorusGeometry(1, .115, pick(5, 4, 3), pick(18, 12, 9)));
  const sleeve = contour([[0, -.5], [.75, -.5], [.91, -.37], [1, -.11], [.94, .17], [.86, .42], [.78, .5], [0, .5]]);

  /** Collects placed shapes. `F` is whatever says how a shape is finished: a material here, a paint for figures. */
  function collect<F>() {
    const objects: Part<F>[] = [];
    let ink = false;
    function save(mesh: T.BufferGeometry, finish: F, transient = false) {
      matrix.updateMatrix();
      const large = Math.max(matrix.scale.x, matrix.scale.y, matrix.scale.z) * (mesh.boundingSphere?.radius ?? 1) >= .02;
      objects.push({ geometry: mesh, finish, matrix: matrix.matrix.clone(), transient, ink: ink && !transient && large });
    }
    function add(mesh: T.BufferGeometry, finish: F, at: Vec = [0, 0, 0], size: Vec = [1, 1, 1], rotation: Vec = [0, 0, 0], transient = false) {
      matrix.position.set(...at);
      matrix.scale.set(...size);
      matrix.rotation.set(...rotation);
      save(mesh, finish, transient);
    }
    function link(mesh: T.BufferGeometry, finish: F, from: Vec, to: Vec, width: number, depth = width) {
      const start = point(from);
      const end = point(to);
      const heading = end.clone().sub(start);
      matrix.position.copy(start).lerp(end, .5);
      matrix.scale.set(width, heading.length(), depth);
      matrix.quaternion.setFromUnitVectors(axis, heading.normalize());
      save(mesh, finish);
    }
    function line(finish: F, points: readonly Vec[], radius: number, segments = 10) {
      const curve = new T.CatmullRomCurve3(points.map(point));
      add(new T.TubeGeometry(curve, Math.max(2, Math.round(segments * pick(1, .6, .34))), radius, pick(5, 4, 3), false), finish, undefined, undefined, undefined, true);
    }
    function panel(points: readonly XY[], finish: F, at: Vec, depth: number, bevel = 0, rotation: Vec = [0, 0, 0]) {
      add(cut(points, depth, bevel), finish, at, [1, 1, 1], rotation, true);
    }
    /** Hands over each shape as its own unindexed geometry, already moved into place. */
    function drain(take: (geometry: T.BufferGeometry, finish: F, ink: boolean) => void) {
      for (const piece of objects) {
        const part = piece.geometry.index ? piece.geometry.toNonIndexed() : piece.transient ? piece.geometry : piece.geometry.clone();
        if (piece.transient && piece.geometry !== part) piece.geometry.dispose();
        part.applyMatrix4(piece.matrix);
        take(part, piece.finish, piece.ink);
      }
      objects.length = 0;
    }
    return { add, link, line, panel, drain, outlined(on: boolean) { ink = on; } };
  }
  /** Collects parts for one rigid joint and merges them. */
  function parts(parent: T.Object3D) {
    const { add, link, line, panel, drain } = collect<T.Material>();
    function build() {
      const bins = new Map<T.Material, T.BufferGeometry[]>();
      drain((part, finish) => {
        const paint = plain.get(finish);
        let target = finish;
        if (paint) {
          target = shared ??= material(finishMaterial());
          const count = part.attributes.position.count;
          const colors = new Float32Array(count * 3), finishes = new Float32Array(count * 3);
          for (let i = 0; i < count; i++) { paint.color.toArray(colors, i * 3); finishes.set(paint.finish, i * 3); }
          part.setAttribute("color", new T.BufferAttribute(colors, 3));
          part.setAttribute("finish", new T.BufferAttribute(finishes, 3));
          part.deleteAttribute("uv");
        }
        const batch = bins.get(target) ?? [];
        batch.push(part);
        bins.set(target, batch);
      });
      for (const [finish, batch] of bins) {
        const combined = mergeGeometries(batch);
        batch.forEach(part => part.dispose());
        if (combined) parent.add(new T.Mesh(geometry(combined), finish));
      }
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
  return { geometry, material, texture, keepTexture, coarse, pick, surface, flat, contour, joint, collect, parts, cube, rounded, orb, bead, barrel, taper, ring, sleeve, dispose };
}

export type Workshop = ReturnType<typeof workshop>;
export type Parts = ReturnType<Workshop["parts"]>;
