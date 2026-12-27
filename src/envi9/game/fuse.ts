import * as THREE from "three";
import type { Tier } from "./quality";

/**
 * Draw-call saver: turns many meshes with different materials into one mesh with one material. Every source
 * material becomes a row ("slot") in a small lookup texture that holds its colour, roughness, emission and so on;
 * every picture becomes a layer of one texture array; ink outlines are baked in as ordinary triangles. A vertex only
 * carries its slot number, so a whole street block, or a whole officer, is a single draw.
 *
 *  - `street`: physically based and unlit surfaces.
 *  - `glow`: transparent street parts, both additive (neon, lamp light) and dark (contact shadows).
 *  - `figure`: the painted characters, skinned so each joint still moves on its own.
 */

/** Slot modes: how a surface is finished. */
const LIT = 0, UNLIT = 1, RAW = 2, DECAL = 4;
const TOON_FLOOR = 0.24;
const ROWS = 4, SLOTS = 256;

export type Piece = {
  mesh: THREE.Mesh;
  /** Takes the mesh's own space into the fused mesh's (or its joint's) space. */
  matrix: THREE.Matrix4;
  /** Breakable part this belongs to (-1: always there). */
  part?: number;
  bone?: number;
};

/** A texture array and a slot table that grow as sources are added; `finish` uploads both. */
function createLibrary(width: number, height: number, anisotropy: number) {
  const data = new Float32Array(SLOTS * ROWS * 4);
  const table = new THREE.DataTexture(data, SLOTS, ROWS, THREE.RGBAFormat, THREE.FloatType);
  const slots = new Map<string, number>();
  const layers = new Map<string, number>();
  const pixels: Uint8ClampedArray[] = [];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d", { willReadFrequently: true })!;
  const uniforms = { fuseTable: { value: table }, fuseLayers: { value: null as THREE.DataArrayTexture | null } };

  const read = (texture: THREE.Texture) => {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, width, height);
    // Canvas textures are stored upside down for WebGL; glTF ones are not.
    if (texture.flipY) pen.setTransform(1, 0, 0, -1, 0, height);
    pen.drawImage(texture.image as CanvasImageSource, 0, 0, width, height);
    return pen.getImageData(0, 0, width, height).data;
  };
  return {
    uniforms,
    /** One layer: colour from `map`, and roughness (or the picture's own cut-out) in alpha. */
    layer(map: THREE.Texture | null | undefined, rough?: THREE.Texture | null) {
      if (!map && !rough) return -1;
      const key = `${map?.source.uuid}-${rough?.source.uuid}`;
      let index = layers.get(key);
      if (index === undefined) {
        const out = map ? read(map) : new Uint8ClampedArray(width * height * 4).fill(255);
        if (rough) {
          const values = read(rough);
          for (let i = 0; i < out.length; i += 4) out[i + 3] = values[i + 1];
        }
        index = pixels.push(out) - 1;
        layers.set(key, index);
      }
      return index;
    },
    slot(key: string, rows: () => number[]) {
      let index = slots.get(key);
      if (index === undefined) {
        index = slots.size;
        if (index >= SLOTS) throw new Error("Too many materials to fuse");
        slots.set(key, index);
        rows().forEach((value, i) => (data[((i >> 2) * SLOTS + index!) * 4 + (i & 3)] = value));
      }
      return index;
    },
    finish() {
      table.needsUpdate = true;
      if (uniforms.fuseLayers.value?.image.depth === pixels.length) return;
      uniforms.fuseLayers.value?.dispose();
      const all = new Uint8Array(width * height * 4 * Math.max(1, pixels.length));
      pixels.forEach((layer, i) => all.set(layer, i * layer.length));
      const array = new THREE.DataArrayTexture(all, width, height, Math.max(1, pixels.length));
      array.colorSpace = THREE.SRGBColorSpace;
      array.wrapS = array.wrapT = THREE.RepeatWrapping;
      array.magFilter = THREE.LinearFilter;
      array.minFilter = THREE.LinearMipmapLinearFilter;
      array.generateMipmaps = true;
      array.anisotropy = anisotropy;
      array.needsUpdate = true;
      uniforms.fuseLayers.value = array;
    },
    dispose() {
      table.dispose();
      uniforms.fuseLayers.value?.dispose();
    },
  };
}

const VERTEX_HEAD = `#include <common>
attribute float slot;
uniform sampler2D fuseTable;
varying vec2 vFuseUv;
flat varying vec4 vFuseTint;
flat varying vec4 vFuseFinish;
flat varying vec4 vFuseGlow;`;
const VERTEX_BODY = `#include <uv_vertex>
int fuseSlot = int( slot + 0.5 );
vFuseTint = texelFetch( fuseTable, ivec2( fuseSlot, 0 ), 0 );
vFuseFinish = texelFetch( fuseTable, ivec2( fuseSlot, 1 ), 0 );
vFuseGlow = texelFetch( fuseTable, ivec2( fuseSlot, 2 ), 0 );
vec4 fusePlace = texelFetch( fuseTable, ivec2( fuseSlot, 3 ), 0 );
vFuseUv = uv * fusePlace.xy + fusePlace.zw;`;
/** Paint and puddles sit a hair in front of what they lie on: pulled towards the eye, so they stay put on screen. */
const DECAL_PULL = `#include <project_vertex>
if ( ( int( vFuseFinish.w + 0.5 ) & ${DECAL} ) != 0 ) gl_Position = projectionMatrix * vec4( mvPosition.xyz * 0.997, 1.0 );`;
const FRAGMENT_HEAD = `#include <common>
uniform sampler2DArray fuseLayers;
varying vec2 vFuseUv;
flat varying vec4 vFuseTint;
flat varying vec4 vFuseFinish;
flat varying vec4 vFuseGlow;
float fuseAlpha = 1.0;`;
const MAP = `vec4 fuseTexel = texture( fuseLayers, vec3( vFuseUv, max( vFuseTint.w, 0.0 ) ) );
if ( vFuseTint.w < 0.0 ) fuseTexel = vec4( 1.0 );
diffuseColor.rgb *= vFuseTint.rgb * fuseTexel.rgb;
fuseAlpha = fuseTexel.a;
int fuseMode = int( vFuseFinish.w + 0.5 );`;
/** Unlit surfaces keep their colour; raw ones also skip tone mapping, like `toneMapped: false`. */
const FINISH = `if ( ( fuseMode & 3 ) != 0 ) outgoingLight = diffuseColor.rgb;
#include <opaque_fragment>`;
const TONE = `#if defined( TONE_MAPPING )
if ( ( fuseMode & 2 ) == 0 ) gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`;

export function createFuser(o: { tier: Tier; anisotropy: number; figure: { map: number; shade: number; rim: number } }) {
  const tall = o.tier === "high" ? 1024 : 512;
  // Every street pixel reads these pictures, so sharp filtering is dear here; the road, seen edge-on, keeps the most.
  const street = createLibrary(tall / 2, tall, 4);
  const people = createLibrary(o.figure.map, o.figure.map, o.anisotropy);

  /* ---------------------------------------------------------------- the three shared materials */
  const patch = (material: THREE.Material, key: string, uniforms: Record<string, THREE.IUniform>, edit: (shader: THREE.WebGLProgramParametersWithUniforms) => void) => {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader.replace("#include <common>", VERTEX_HEAD).replace("#include <uv_vertex>", VERTEX_BODY).replace("#include <project_vertex>", DECAL_PULL);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", FRAGMENT_HEAD)
        .replace("#include <map_fragment>", MAP)
        .replace("#include <opaque_fragment>", FINISH)
        .replace("#include <tonemapping_fragment>", TONE);
      edit(shader);
    };
    material.customProgramCacheKey = () => key;
  };
  // Cut-outs (torn posters) get their own copy: one `discard` in a shader stops a phone's GPU from skipping the
  // pixels hidden behind whatever is nearer.
  const [streetMaterial, cutoutMaterial] = ["street", "cutout"].map((kind) => {
    const material = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1 });
    material.defines = { ...material.defines, FUSE_SIZE: `vec2( ${tall / 2}.0, ${tall}.0 )` };
    patch(material, `envi9-fused-${kind}-4`, street.uniforms, (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <envmap_physical_pars_fragment>", THREE.ShaderChunk.envmap_physical_pars_fragment.replaceAll("envMapIntensity", "( envMapIntensity * vFuseFinish.z )"))
      .replace("#include <alphatest_fragment>", kind === "cutout" ? "if ( fuseAlpha < 0.5 ) discard;" : "")
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor = roughness * vFuseFinish.x${kind === "cutout" ? "" : " * fuseAlpha"};`)
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = metalness * vFuseFinish.y;")
      .replace("#include <emissivemap_fragment>", `// Lit signs face the player: a plain mipmap read is enough, and far cheaper than a second sharp one.
vec2 fuseDx = dFdx( vFuseUv ) * FUSE_SIZE, fuseDy = dFdy( vFuseUv ) * FUSE_SIZE;
float fuseLod = 0.5 * log2( max( max( dot( fuseDx, fuseDx ), dot( fuseDy, fuseDy ) ), 1.0 ) );
vec3 fuseLight = textureLod( fuseLayers, vec3( vFuseUv, max( vFuseGlow.w, 0.0 ) ), fuseLod ).rgb;
totalEmissiveRadiance += vFuseGlow.rgb * ( vFuseGlow.w < 0.0 ? vec3( 1.0 ) : fuseLight );`);
    });
    return material;
  });
  // Additive and ordinary blending in one pass: colour arrives already multiplied by its opacity, and the alpha that
  // reaches the blender says how much of the street behind it to hide (none, for light).
  const glowMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  patch(glowMaterial, "envi9-fused-glow-2", street.uniforms, (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <premultiplied_alpha_fragment>",
      "fuseAlpha *= vFuseFinish.x;\ngl_FragColor = vec4( gl_FragColor.rgb * fuseAlpha, fuseAlpha * vFuseFinish.y );",
    );
  });
  const figureMaterials = new Map<string, THREE.MeshToonMaterial>();
  const figureMaterial = (brush: THREE.Texture, ramp: THREE.Texture) => {
    let material = figureMaterials.get(brush.uuid);
    if (!material) {
      material = new THREE.MeshToonMaterial({ gradientMap: ramp, vertexColors: true });
      const uniforms = { ...people.uniforms, brushMap: { value: brush }, shadeTint: { value: new THREE.Color(o.figure.shade) } };
      patch(material, "envi9-fused-figure-1", uniforms, (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace("uniform sampler2D fuseTable;", "uniform sampler2D fuseTable;\nvarying vec2 vPaintUv;")
          .replace("vFuseUv = uv", "vPaintUv = uv * vFuseFinish.x;\nvFuseUv = uv");
        shader.fragmentShader = shader.fragmentShader
          .replace("uniform sampler2DArray fuseLayers;", "uniform sampler2DArray fuseLayers;\nuniform sampler2D brushMap;\nuniform vec3 shadeTint;\nvarying vec2 vPaintUv;\nfloat paintBrush = 0.0;")
          .replace("#include <gradientmap_pars_fragment>", THREE.ShaderChunk.gradientmap_pars_fragment.replace("float dotNL = dot( normal, lightDirection );", "float dotNL = dot( normal, lightDirection ) + paintBrush;"))
          // The same brushwork as painterlyMaterial, with its settings read from the slot.
          .replace("int fuseMode", `vec4 paintStroke = texture2D( brushMap, vPaintUv );
paintBrush = ( paintStroke.r - 0.5 ) * vFuseFinish.y;
diffuseColor.rgb *= 1.0 - vFuseFinish.z * 0.5 + paintStroke.g * vFuseFinish.z;
int fuseMode`)
          .replace("if ( ( fuseMode & 3 )", `float paintLit = dot( outgoingLight, vec3( 0.299, 0.587, 0.114 ) );
float paintBase = max( dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), 0.04 );
float paintShadow = 1.0 - clamp( paintLit / paintBase, 0.0, 1.0 );
outgoingLight = mix( outgoingLight, outgoingLight * shadeTint, paintShadow * 0.7 );
float paintFacing = clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 );
outgoingLight += vFuseGlow.rgb * pow( 1.0 - paintFacing, 3.0 ) * ( 0.45 + paintStroke.b * 1.1 );
if ( ( fuseMode & 3 )`);
      });
      figureMaterials.set(brush.uuid, material);
    }
    return material;
  };

  /* ---------------------------------------------------------------- slots */
  const place = (map?: THREE.Texture | null) => (map ? [map.repeat.x, map.repeat.y, map.offset.x, map.offset.y] : [1, 1, 0, 0]);
  const rgb = (c: THREE.Color, k = 1) => [c.r * k, c.g * k, c.b * k];
  type Any = THREE.MeshStandardMaterial & THREE.MeshBasicMaterial;
  const streetSlot = (material: THREE.Material) =>
    street.slot(material.uuid, () => {
      const m = material as Any;
      const layer = street.layer(m.map, m.isMeshStandardMaterial ? m.roughnessMap : null);
      const tint = [...rgb(m.color), layer];
      const decal = m.polygonOffset ? DECAL : 0;
      if (m.transparent) {
        const additive = m.blending === THREE.AdditiveBlending;
        return [...tint, m.opacity, additive ? 0 : 1, 0, (m.toneMapped ? UNLIT : RAW) + decal, 0, 0, 0, -1, ...place(m.map)];
      }
      if (m.isMeshBasicMaterial) return [...tint, 1, 0, 0, (m.toneMapped ? UNLIT : RAW) + decal, 0, 0, 0, -1, ...place(m.map)];
      const emission = [...rgb(m.emissive, m.emissiveIntensity), street.layer(m.emissiveMap)];
      // Toon paint has no shine, reflects nothing and is never darker than its ramp's lowest step.
      if (!m.isMeshStandardMaterial) rgb(m.color, TOON_FLOOR).forEach((value, i) => (emission[i] += value));
      const finish = m.isMeshStandardMaterial ? [m.roughness, m.metalness, 1] : [1, 0, 0];
      return [...tint, ...finish, LIT + decal, ...emission, ...place(m.map)];
    });
  type Paint = Record<"brushScale" | "brushAmount" | "paintVary" | "rimColor", { value: number & THREE.Color }>;
  const figureSlot = (material: THREE.Material) =>
    people.slot(material.uuid, () => {
      const m = material as THREE.MeshToonMaterial;
      const paint = m.userData.paint as Paint | undefined;
      const tint = [...rgb(m.color), people.layer(m.map)];
      if (!paint) return [...tint, 1, 0, 0, m.toneMapped ? UNLIT : RAW, 0, 0, 0, 0, ...place(m.map)];
      return [...tint, paint.brushScale.value, paint.brushAmount.value, paint.paintVary.value, LIT, ...rgb(paint.rimColor.value), 0, ...place(m.map)];
    });

  /* ---------------------------------------------------------------- geometry */
  const p = new THREE.Vector3(), n = new THREE.Vector3(), turn = new THREE.Matrix3();
  type Span = { part: number; detail: boolean; start: number; count: number; z: number };
  const batch = (pieces: Piece[], figure: boolean) => {
    let size = 0;
    for (const { mesh } of pieces) {
      const g = mesh.geometry;
      size += (g.index ?? g.attributes.position).count * ((mesh.material as THREE.Material).side === THREE.DoubleSide ? 2 : 1);
    }
    const floats = (width: number) => new Float32Array(size * width);
    return {
      size, at: 0, spans: [] as Span[],
      position: floats(3), normal: floats(3), uv: floats(2), slot: floats(1),
      color: figure ? floats(3).fill(1) : null, bone: figure ? new Uint16Array(size * 4) : null, weight: figure ? floats(4) : null,
    };
  };
  type Batch = ReturnType<typeof batch>;
  /** Appends a mesh, baking in its transform and, for an outline, the ink's width; back faces become front faces. */
  const append = (to: Batch, { mesh, matrix, part = -1, bone = 0 }: Piece, slot: number, detail: boolean) => {
    const material = mesh.material as THREE.Material;
    const { position, normal, uv, color } = mesh.geometry.attributes;
    const index = mesh.geometry.index;
    const count = index ? index.count : position.count;
    const ink = material.userData.ink ? (material.userData as { width: number; wobble: number }) : null;
    turn.getNormalMatrix(matrix);
    const start = to.at;
    const tint = material.vertexColors && color && to.color;
    const write = (flip: boolean) => {
      for (let i = 0; i < count; i++) {
        // Swapping two corners of a triangle turns it round.
        const corner = i % 3;
        const from = flip && corner ? i - corner + (3 - corner) : i;
        const v = index ? index.getX(from) : from;
        p.fromBufferAttribute(position, v);
        n.fromBufferAttribute(normal, v);
        if (ink) {
          // inkMaterial's own brush-pen line, worked out once here instead of in the shader every frame.
          const noise = Math.sin(p.x * 17.3 + p.y * 11.9 + p.z * 13.7) * Math.sin(p.x * -7.1 + p.y * 19.4 + p.z * 5.3);
          p.addScaledVector(n.normalize(), ink.width * (1 + ink.wobble * noise));
        }
        p.applyMatrix4(matrix);
        n.applyMatrix3(turn).normalize();
        if (flip) n.negate();
        const at = to.at++;
        p.toArray(to.position, at * 3);
        n.toArray(to.normal, at * 3);
        if (uv) {
          to.uv[at * 2] = uv.getX(v);
          to.uv[at * 2 + 1] = uv.getY(v);
        }
        to.slot[at] = slot;
        if (tint) {
          tint[at * 3] = color.getX(v);
          tint[at * 3 + 1] = color.getY(v);
          tint[at * 3 + 2] = color.getZ(v);
        }
        if (to.bone && to.weight) {
          to.bone[at * 4] = bone;
          to.weight[at * 4] = 1;
        }
      }
    };
    if (material.side !== THREE.BackSide) write(false);
    if (material.side !== THREE.FrontSide) write(true);
    let z = 0;
    for (let i = start; i < to.at; i++) z += to.position[i * 3 + 2];
    to.spans.push({ part, detail, start, count: to.at - start, z: z / (to.at - start) });
  };
  const geometryOf = (b: Batch) => {
    const g = new THREE.BufferGeometry();
    const set = (name: string, data: THREE.TypedArray | null, width: number) => data && g.setAttribute(name, new THREE.BufferAttribute(data, width));
    set("position", b.position, 3);
    set("normal", b.normal, 3);
    set("uv", b.uv, 2);
    set("slot", b.slot, 1);
    set("color", b.color, 3);
    set("skinIndex", b.bone, 4);
    set("skinWeight", b.weight, 4);
    return g;
  };

  const made: THREE.Mesh[] = [];
  /**
   * One street mesh from many. `show` picks which breakable parts are standing (it rewrites the index, so call it only
   * when something breaks), and `detail` drops outlines and small props once the block is far away.
   */
  const fuseStreet = (pieces: Piece[], kind: "solid" | "cutout" | "clear") => {
    const b = batch(pieces, false);
    const { spans } = b;
    for (const piece of pieces) {
      const material = piece.mesh.material as THREE.Material;
      append(b, piece, streetSlot(material), material.side === THREE.BackSide || !!piece.mesh.userData.small);
    }
    // Nearest first (the camera looks along -z), so walls hidden behind cover are never shaded.
    if (kind === "solid") spans.sort((one, two) => two.z - one.z);
    const geometry = geometryOf(b);
    const index = new Uint32Array(b.size);
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, { solid: streetMaterial, cutout: cutoutMaterial, clear: glowMaterial }[kind]);
    mesh.raycast = () => {};
    if (kind === "clear") mesh.renderOrder = 1;
    made.push(mesh);
    let main = 0, all = 0, near = true;
    const range = () => geometry.setDrawRange(0, near ? all : main);
    const show = (standing: (part: number) => boolean) => {
      let at = 0;
      for (const detail of [false, true]) {
        for (const span of spans) {
          if (span.detail !== detail || (span.part >= 0 && !standing(span.part))) continue;
          for (let i = 0; i < span.count; i++) index[at++] = span.start + i;
        }
        if (!detail) main = at;
      }
      all = at;
      geometry.index!.needsUpdate = true;
      range();
    };
    show(() => true);
    return {
      mesh,
      show,
      detail(value: boolean) {
        if (value === near) return;
        near = value;
        range();
      },
    };
  };
  const figureShape = (pieces: Piece[]) => {
    const b = batch(pieces, true);
    for (const piece of pieces) append(b, piece, figureSlot(piece.mesh.material as THREE.Material), false);
    return geometryOf(b);
  };
  /**
   * One skinned mesh from every painted part of a figure; `bone` numbers index `joints`. Pass a finished figure's
   * geometry to make another of the same kind.
   */
  const fuseFigure = (source: Piece[] | THREE.BufferGeometry, joints: THREE.Object3D[], paint: { brush: THREE.Texture; ramp: THREE.Texture }) => {
    const geometry = source instanceof THREE.BufferGeometry ? source : figureShape(source);
    const mesh = new THREE.SkinnedMesh(geometry, figureMaterial(paint.brush, paint.ramp));
    // Vertices are stored in their joint's own space, so the joints need no inverse bind pose.
    mesh.bind(new THREE.Skeleton(joints as THREE.Bone[], joints.map(() => new THREE.Matrix4())), new THREE.Matrix4());
    mesh.frustumCulled = false;
    mesh.raycast = () => {};
    made.push(mesh);
    return mesh;
  };
  const release = (mesh: THREE.Mesh) => {
    mesh.geometry.dispose();
    (mesh as THREE.SkinnedMesh).skeleton?.dispose();
  };
  return {
    fuseStreet,
    fuseFigure,
    release,
    /** Uploads the pictures and settings gathered so far; call after fusing. */
    finish() {
      street.finish();
      people.finish();
    },
    dispose() {
      made.forEach(release);
      street.dispose();
      people.dispose();
      streetMaterial.dispose();
      cutoutMaterial.dispose();
      glowMaterial.dispose();
      figureMaterials.forEach((m) => m.dispose());
    },
  };
}
