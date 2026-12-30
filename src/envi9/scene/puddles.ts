import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { seeded } from "./asylumTextures";

/** Only what stands on this layer shows up in the puddles. */
export const REFLECTED = 1;
const FLOOR = { west: -7.1, east: 7.1, near: -23, far: -100.3 };
const COVERAGE = .3;
const TARGET = 512;

/** Where water lies: soft noise, pushed toward the middle of the hall and the floor in front of each poster, cut so that `COVERAGE` is wet. */
function puddleMask(posterDepths: { side: number; z: number }[]) {
  const width = 128, height = 512, random = seeded(619);
  const octaves = [[1.1, .5], [2.3, .32], [5.2, .18]].map(([perMetre, weight]) => {
    const step = 3.2 / perMetre, columns = Math.ceil(15 / step) + 2, rows = Math.ceil(80 / step) + 2;
    return { step, columns, weight, lattice: Array.from({ length: columns * rows }, random) };
  });
  const field = new Float32Array(width * height);
  for (let row = 0; row < height; row++) for (let column = 0; column < width; column++) {
    const x = FLOOR.west + (column + .5) / width * (FLOOR.east - FLOOR.west), z = FLOOR.far + (row + .5) / height * (FLOOR.near - FLOOR.far);
    let wet = 0;
    for (const { step, columns, weight, lattice } of octaves) {
      const u = (x - FLOOR.west) / step, v = (z - FLOOR.far) / step, i = Math.floor(u), j = Math.floor(v);
      const fu = THREE.MathUtils.smoothstep(u - i, 0, 1), fv = THREE.MathUtils.smoothstep(v - j, 0, 1), at = (a: number, b: number) => lattice[b * columns + a];
      wet += weight * THREE.MathUtils.lerp(THREE.MathUtils.lerp(at(i, j), at(i + 1, j), fu), THREE.MathUtils.lerp(at(i, j + 1), at(i + 1, j + 1), fu), fv);
    }
    wet += .16 * Math.exp(-((x / 2.6) ** 2));
    for (const poster of posterDepths) wet += .2 * Math.exp(-(((x - poster.side * 5.2) / 1.7) ** 2) - ((z - poster.z) / 1.5) ** 2);
    // Dry against the walls and at both ends.
    const edge = Math.min(FLOOR.east - Math.abs(x), (z - FLOOR.far) * .6, (FLOOR.near - z) * .3);
    field[row * width + column] = wet - .5 * (1 - THREE.MathUtils.smoothstep(edge, 0, 1.1));
  }
  const level = Float32Array.from(field).sort()[Math.floor(field.length * (1 - COVERAGE))];
  const data = new Uint8Array(width * height * 4);
  field.forEach((wet, i) => data.fill(255 * THREE.MathUtils.smoothstep(wet, level - .035, level + .05), i * 4, i * 4 + 4));
  const texture = new THREE.DataTexture(data, width, height);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

const shader = {
  name: "PuddleShader",
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    mask: { value: null }, presence: { value: 0 }, fogColor: { value: null },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    varying vec4 vReflected;
    varying vec3 vWorld;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vReflected = textureMatrix * vec4( position, 1.0 );
      vec4 world = modelMatrix * vec4( position, 1.0 );
      vWorld = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 color;
    uniform vec3 fogColor;
    uniform sampler2D tDiffuse;
    uniform sampler2D mask;
    uniform float presence;
    varying vec4 vReflected;
    varying vec3 vWorld;
    varying vec2 vUv;
    // What is missing from the reflection is darkness, not a hole. The reflected things carry the scene's fog already.
    vec3 mirror( vec2 uv ) { vec4 seen = texture2D( tDiffuse, uv ); return mix( fogColor * 0.3, seen.rgb, clamp( seen.a, 0.0, 1.0 ) ); }
    void main() {
      float wet = texture2D( mask, vUv ).r * presence;
      if ( wet < 0.01 ) discard;
      vec3 toEye = cameraPosition - vWorld;
      float distanceToEye = length( toEye );
      float grazing = 1.0 - toEye.y / distanceToEye;
      float fresnel = mix( 0.16, 0.88, pow( grazing, 1.5 ) );
      // Still water over uneven tiles: a slight bend that shrinks with distance, and a small blur that grows toward the edge.
      vec2 bend = vec2( sin( vWorld.z * 3.1 + sin( vWorld.x * 2.3 ) * 1.4 ), sin( vWorld.x * 2.7 + vWorld.z * 1.3 ) ) * 0.035 / max( 2.0, distanceToEye );
      vec2 uv = vReflected.xy / vReflected.w + bend;
      vec2 blur = vec2( 0.0011, 0.0024 ) * ( 1.0 + 1.6 * ( 1.0 - wet ) );
      vec3 seen = mirror( uv ) * 0.28
        + ( mirror( uv + blur * vec2( 1.0, 0.6 ) ) + mirror( uv + blur * vec2( -0.6, 1.0 ) ) + mirror( uv + blur * vec2( -1.0, -0.6 ) ) + mirror( uv + blur * vec2( 0.6, -1.0 ) ) ) * 0.18;
      gl_FragColor = vec4( seen * color, wet * fresnel );
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/**
 * Shallow puddles on the hall floor that mirror the posters, pillars and lanterns (desktop only). One plane lies over the
 * tiles; the mirror picture is drawn just before each frame, and only again when the camera has moved.
 */
export function createPuddles(scene: THREE.Scene, height: number, posterDepths: { side: number; z: number }[]) {
  const width = FLOOR.east - FLOOR.west, length = FLOOR.near - FLOOR.far;
  const geometry = new THREE.PlaneGeometry(width, length);
  const mask = puddleMask(posterDepths);
  // Laid flat, the plane's v runs toward -z, while the mask's rows run toward +z.
  const uv = geometry.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  const mirror = new Reflector(geometry, { textureWidth: TARGET, textureHeight: TARGET, multisample: 0, color: 0xd6ddd8, shader });
  const material = mirror.material as THREE.ShaderMaterial;
  material.transparent = true;
  material.depthWrite = false;
  material.uniforms.mask.value = mask;
  material.uniforms.fogColor.value = scene.fog!.color;
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(0, height, (FLOOR.near + FLOOR.far) / 2);
  // Above the contact shadows, below the stains (2) and the dropped mask.
  mirror.renderOrder = 1.5;
  const members: THREE.Object3D[] = [];
  const reflect = mirror.onBeforeRender;
  const lastPose = new THREE.Matrix4(), lastLens = new THREE.Matrix4();
  let drawnAt = -Infinity;
  mirror.onBeforeRender = function (renderer, drawn, camera, ...rest) {
    const now = performance.now();
    // Drifting dust redraws the scene while the visitor stands still; the mirror picture would come out the same.
    if (lastPose.equals(camera.matrixWorld) && lastLens.equals(camera.projectionMatrix) && now - drawnAt < 1000) return;
    lastPose.copy(camera.matrixWorld); lastLens.copy(camera.projectionMatrix); drawnAt = now;
    mirror.getReflectionCamera(camera).layers.set(REFLECTED);
    reflect.call(mirror, renderer, drawn, camera, ...rest);
  };
  return {
    mirror,
    /** Call once the scenery is batched, because batching makes new meshes that start on the default layer. */
    include(objects: THREE.Object3D[]) {
      objects.forEach(object => object.layers.enable(REFLECTED));
      members.push(...objects);
      // Lights are filtered by layer too.
      scene.traverse(object => { if ((object as THREE.Light).isLight) object.layers.enable(REFLECTED); });
    },
    /** The mirror picture needs its own versions of the materials; asking early keeps the first step into the hall smooth. */
    compile(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
      const only = new THREE.Object3D();
      only.traverse = callback => members.forEach(callback);
      only.traverseVisible = () => undefined;
      const before = renderer.getRenderTarget();
      renderer.setRenderTarget(mirror.getRenderTarget());
      const ready = renderer.compileAsync(only, camera, scene);
      renderer.setRenderTarget(before);
      return ready;
    },
    resize(canvasWidth: number, canvasHeight: number) {
      const shorter = Math.min(1, canvasHeight / canvasWidth), narrower = Math.min(1, canvasWidth / canvasHeight);
      mirror.getRenderTarget().setSize(Math.round(TARGET * narrower), Math.round(TARGET * shorter));
      drawnAt = -Infinity;
    },
    update(camera: THREE.Camera) {
      const { x, z } = camera.position;
      const presence = (1 - THREE.MathUtils.smoothstep(z, -24, -16)) * (1 - THREE.MathUtils.smoothstep(Math.abs(x), 7.4, 9));
      mirror.visible = presence > .01;
      material.uniforms.presence.value = presence;
    },
    dispose() { geometry.dispose(); mask.dispose(); mirror.dispose(); },
  };
}
