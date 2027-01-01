import * as THREE from "three";
import { addOverSky } from "./lightBeams";

const SOLID = 2;
/** What only exists for the halo picture goes on this layer alone. */
export const GLOW = 3;
/** The glow picture is drawn at a quarter of the canvas size, then shrunk and softened three times. */
const DIVISOR = 4, STEPS = 3, STRENGTH = .42;

const fullScreen = /* glsl */`
varying vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4( position.xy, 0.0, 1.0 ); }
`;
const shrink = /* glsl */`
uniform sampler2D source; uniform vec2 texel; varying vec2 vUv;
void main() {
  vec3 sum = texture2D( source, vUv ).rgb * 4.0;
  sum += texture2D( source, vUv + texel ).rgb + texture2D( source, vUv - texel ).rgb;
  sum += texture2D( source, vUv + vec2( texel.x, -texel.y ) ).rgb + texture2D( source, vUv - vec2( texel.x, -texel.y ) ).rgb;
  gl_FragColor = vec4( sum / 8.0, 1.0 );
}
`;
const tent = /* glsl */`
vec3 tent( sampler2D source, vec2 uv, vec2 texel ) {
  vec3 sum = ( texture2D( source, uv + vec2( texel.x, 0.0 ) ).rgb + texture2D( source, uv - vec2( texel.x, 0.0 ) ).rgb + texture2D( source, uv + vec2( 0.0, texel.y ) ).rgb + texture2D( source, uv - vec2( 0.0, texel.y ) ).rgb ) * 2.0;
  sum += texture2D( source, uv + texel ).rgb + texture2D( source, uv - texel ).rgb + texture2D( source, uv + vec2( texel.x, -texel.y ) ).rgb + texture2D( source, uv - vec2( texel.x, -texel.y ) ).rgb;
  return sum / 16.0 + texture2D( source, uv ).rgb * 0.25;
}
`;
const grow = /* glsl */`
uniform sampler2D source; uniform vec2 texel; varying vec2 vUv;
${tent}
void main() { gl_FragColor = vec4( tent( source, vUv, texel ) * 0.8, 1.0 ); }
`;
const combine = /* glsl */`
uniform sampler2D source; uniform vec2 texel; uniform float strength; varying vec2 vUv;
${tent}
void main() {
  vec3 light = tent( source, vUv, texel ) * strength;
  // Rolls off, so the middle of a lamp seen close up does not turn into a white patch.
  light = light / ( 1.0 + max( light.r, max( light.g, light.b ) ) * 0.9 );
  float peak = max( light.r, max( light.g, light.b ) );
  float dither = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5;
  gl_FragColor = vec4( light, 1.0 );
  #include <colorspace_fragment>
  // Display values start steeply from black; easing the first few steps keeps the far edge of a halo from showing.
  gl_FragColor.rgb *= smoothstep( 0.0, 0.02, peak );
  gl_FragColor.rgb = max( vec3( 0.0 ), gl_FragColor.rgb + dither / 255.0 * step( 0.0005, peak ) );
}
`;

export type GlowSource = { material: THREE.Material; color: THREE.ColorRepresentation; strength: number; map?: THREE.Texture | null; patch?: (material: THREE.Material) => void };

/**
 * Halos around the lamps, windows, candles and the clock dial, and nothing else (desktop only). The main picture is
 * drawn as always. Then a small second picture holds only those lights, with solid scenery in black in front of them;
 * it is blurred and added on top. The canvas's alpha never changes, so the sky behind it stays as it is.
 */
export function createBloom(scene: THREE.Scene, sources: GlowSource[], options: { strength?: number; /** Milliseconds a picture of resting lights may be used again */ keep?: number } = {}) {
  const { strength = STRENGTH, keep = 1000 } = options;
  const looks = new Map(sources.map(({ material, color, strength, map, patch }) => {
    const look = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), map: map ?? null, fog: false, toneMapped: false });
    // A lamp whose flame moves takes its halo along.
    patch?.(look);
    return [material, look] as const;
  }));
  const black = new THREE.MeshBasicMaterial({ color: 0, fog: false, toneMapped: false, side: THREE.DoubleSide });
  const target = (samples: number, depthBuffer: boolean) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples, depthBuffer });
  const lights = target(4, true);
  const levels = Array.from({ length: STEPS }, () => target(0, false));
  const quad = new THREE.BufferGeometry();
  quad.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const pass = (fragmentShader: string, additive = false) => {
    const uniforms = { source: { value: null as THREE.Texture | null }, texel: { value: new THREE.Vector2() }, strength: { value: strength } };
    const material = new THREE.ShaderMaterial({ uniforms, vertexShader: fullScreen, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });
    if (additive) addOverSky(material);
    const mesh = new THREE.Mesh(quad, material);
    mesh.frustumCulled = false;
    return { mesh, uniforms, material };
  };
  const passes = { shrink: pass(shrink), grow: pass(grow, true), combine: pass(combine, true) };
  const flat = new THREE.Camera();
  const run = (renderer: THREE.WebGLRenderer, step: ReturnType<typeof pass>, from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget | null) => {
    step.uniforms.source.value = from.texture;
    step.uniforms.texel.value.set(1 / from.width, 1 / from.height);
    renderer.setRenderTarget(to);
    renderer.render(step.mesh as unknown as THREE.Scene, flat);
  };

  let skipped: ReadonlySet<THREE.Object3D> = new Set(), showEverything = () => undefined as void;
  let glowing: THREE.Mesh[] = [], solid: THREE.Mesh[] = [];
  /** Rivets, spikes and thin rails are too small to hold back a blurred light. */
  const size = new THREE.Vector3();
  const blocks = (mesh: THREE.Mesh) => {
    if (mesh.userData.thin) return false;
    if ((mesh as THREE.InstancedMesh).isInstancedMesh) return true;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const [, middle, long] = mesh.geometry.boundingBox!.getSize(size).multiply(mesh.scale).toArray().sort((a, b) => a - b);
    return middle > .3 && long > .6;
  };
  /** Sorts the scene into lights and blockers. Needed after batching, and again once the archive is furnished. */
  const tag = () => {
    // Things that are culled right now belong to the lists too.
    showEverything();
    glowing = []; solid = [];
    scene.traverse(object => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material) || !mesh.layers.isEnabled(0)) return;
      const material = mesh.material;
      if (looks.has(material)) { mesh.layers.enable(GLOW); glowing.push(mesh); }
      // See-through planes and cutouts would block light as whole rectangles.
      else if (!material.transparent && !material.alphaTest && !(material as THREE.ShaderMaterial).isShaderMaterial && !skipped.has(mesh) && blocks(mesh)) { mesh.layers.enable(SOLID); solid.push(mesh); }
    });
  };
  const wear = (meshes: THREE.Mesh[], look: (material: THREE.Material) => THREE.Material) => {
    const worn = meshes.map(mesh => mesh.material as THREE.Material);
    meshes.forEach(mesh => { mesh.material = look(mesh.material as THREE.Material); });
    return () => meshes.forEach((mesh, i) => { mesh.material = worn[i]; });
  };

  const lens = new THREE.PerspectiveCamera();
  const lastPose = new THREE.Matrix4(), lastLens = new THREE.Matrix4();
  let drawnAt = -Infinity, inWing = false;
  const drawLights = (renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) => {
    lens.copy(camera);
    // Lamps farther off than this are specks; leaving them out saves drawing the whole hall from the gate.
    lens.far = 90;
    lens.updateProjectionMatrix();
    renderer.setRenderTarget(lights);
    renderer.autoClear = true;
    // A background colour would be added to the whole picture as haze.
    const { background } = scene;
    scene.background = null;
    scene.overrideMaterial = black;
    lens.layers.set(SOLID);
    renderer.render(scene, lens);
    scene.overrideMaterial = null;
    renderer.autoClear = false;
    lens.layers.set(GLOW);
    const restore = wear(glowing, material => looks.get(material)!);
    renderer.render(scene, lens);
    restore();
    scene.background = background;
    renderer.autoClear = true;
    levels.forEach((level, i) => run(renderer, passes.shrink, i ? levels[i - 1] : lights, level));
    renderer.autoClear = false;
    for (let i = STEPS - 1; i > 0; i--) run(renderer, passes.grow, levels[i], levels[i - 1]);
  };

  return {
    /** `flatBehind`: detailed meshes that have a plain wall or floor right behind them, which blocks light just as well. */
    begin(flatBehind: Iterable<THREE.Object3D>) { skipped = new Set(flatBehind); tag(); },
    /** Called before the lists are made again, to bring back what is culled. */
    beforeTagging(show: () => void) { showEverything = show; },
    render(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
      const nowInWing = Math.abs(camera.position.x) > 9 && camera.position.z < -60;
      if (nowInWing && !inWing) tag();
      inWing = nowInWing;
      const now = performance.now(), autoClear = renderer.autoClear;
      // Mist and dust redraw the scene while the visitor stands still; the lights have not moved.
      if (inWing || now - drawnAt > keep || !lastPose.equals(camera.matrixWorld) || !lastLens.equals(camera.projectionMatrix)) {
        drawLights(renderer, camera);
        lastPose.copy(camera.matrixWorld); lastLens.copy(camera.projectionMatrix); drawnAt = now;
      }
      renderer.autoClear = false;
      run(renderer, passes.combine, levels[0], null);
      renderer.autoClear = autoClear;
    },
    compile(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
      const list: THREE.Object3D[] = [...glowing, ...solid];
      const only = new THREE.Object3D();
      only.traverse = callback => list.forEach(callback);
      only.traverseVisible = () => undefined;
      const restore = [wear(glowing, material => looks.get(material)!), wear(solid, () => black)];
      renderer.setRenderTarget(lights);
      const ready = [renderer.compileAsync(only, camera, scene), renderer.compileAsync(passes.shrink.mesh, flat), renderer.compileAsync(passes.grow.mesh, flat)];
      renderer.setRenderTarget(null);
      restore.forEach(undo => undo());
      return Promise.all([...ready, renderer.compileAsync(passes.combine.mesh, flat)]);
    },
    resize(width: number, height: number) {
      const w = Math.max(8, Math.round(width / DIVISOR)), h = Math.max(8, Math.round(height / DIVISOR));
      lights.setSize(w, h);
      levels.forEach((level, i) => level.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
      drawnAt = -Infinity;
    },
    setStrength(value: number) { passes.combine.uniforms.strength.value = value; },
    /** Dev only: the glow by itself, for checking. */
    levels,
    dispose() {
      looks.forEach(look => look.dispose()); black.dispose(); quad.dispose();
      Object.values(passes).forEach(({ material }) => material.dispose());
      [lights, ...levels].forEach(item => item.dispose());
    },
  };
}
