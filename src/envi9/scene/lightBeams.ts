import * as THREE from "three";
import { seeded } from "./asylumTextures";

/**
 * Adds colour and leaves the canvas's own alpha alone. The canvas is see-through with the sky picture behind it, so
 * ordinary additive blending would also make the sky darker wherever a glow overlaps it.
 */
export function addOverSky(material: THREE.Material) {
  material.transparent = true;
  material.depthWrite = false;
  material.blending = THREE.CustomBlending;
  material.blendSrc = THREE.SrcAlphaFactor;
  material.blendDst = THREE.OneFactor;
  material.blendSrcAlpha = THREE.ZeroFactor;
  material.blendDstAlpha = THREE.OneFactor;
  return material;
}

/** Breaks up the slow gradients, which would otherwise show as bands in the dark. */
export const DITHER = /* glsl */`
float dither() { return fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5; }
`;

const beamVertex = /* glsl */`
varying vec3 vWorld;
varying vec3 vOut;
varying vec3 vAxis;
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4( position, 1.0 );
  vWorld = world.xyz;
  vOut = normalize( mat3( modelMatrix ) * normal );
  vAxis = normalize( modelMatrix[ 1 ].xyz );
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}
`;
const beamFragment = /* glsl */`
uniform vec3 color;
uniform float opacity;
uniform float floorY;
uniform float fogDensity;
uniform sampler2D streaks;
varying vec3 vWorld;
varying vec3 vOut;
varying vec3 vAxis;
varying vec2 vUv;
varying float vDepth;
${DITHER}
void main() {
  vec3 toEye = cameraPosition - vWorld;
  float distanceToEye = length( toEye );
  // Bright where the cone is seen face-on, nothing at its outline. The axis part of the view is ignored, so looking
  // along the beam does not switch it off.
  vec3 sideways = normalize( toEye - vAxis * dot( toEye, vAxis ) );
  float facing = abs( dot( normalize( vOut ), sideways ) );
  float edge = smoothstep( 0.0, 0.85, facing );
  edge *= edge;
  float along = vUv.y;
  float source = along * along * 0.75 + along * 0.25;
  source *= smoothstep( 1.0, 0.68, along );
  float ground = smoothstep( floorY, floorY + 1.5, vWorld.y );
  // Two still layers of streaks, a wide one and a fine one.
  float streak = 0.72 + 0.4 * texture2D( streaks, vec2( vUv.x * 2.0, 0.25 ) ).r + 0.18 * texture2D( streaks, vec2( vUv.x * 7.0, 0.75 ) ).r;
  float near = smoothstep( 0.4, 3.2, distanceToEye );
  float fog = exp( -fogDensity * fogDensity * vDepth * vDepth * 2.0 );
  float strength = opacity * edge * source * ground * streak * near * fog;
  gl_FragColor = vec4( color, max( 0.0, strength + dither() / 255.0 * step( 0.0005, strength ) ) );
  #include <colorspace_fragment>
}
`;

function streakTexture() {
  const width = 64, data = new Uint8Array(width * 2 * 4), random = seeded(389);
  for (let row = 0; row < 2; row++) {
    const values = Array.from({ length: width }, random);
    for (let x = 0; x < width; x++) {
      const soft = row ? values[x] : (values[(x + width - 2) % width] + values[(x + width - 1) % width] + values[x] * 2 + values[(x + 1) % width] + values[(x + 2) % width]) / 6;
      data.set([soft * 255, 0, 0, 255], (row * width + x) * 4);
    }
  }
  const texture = new THREE.DataTexture(data, width, 2);
  texture.wrapS = THREE.RepeatWrapping;
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** The scene's fog thickens in the wings; every beam and glow reads the same value. */
export function createBeams(scene: THREE.Scene) {
  const streaks = streakTexture(), made: THREE.ShaderMaterial[] = [];
  const fogDensity = { value: .005 };
  return {
    fogDensity,
    material(color: number, opacity: number, floorY = .13) {
      const material = new THREE.ShaderMaterial({
        uniforms: { color: { value: new THREE.Color(color) }, opacity: { value: opacity }, floorY: { value: floorY }, streaks: { value: streaks }, fogDensity },
        vertexShader: beamVertex, fragmentShader: beamFragment, side: THREE.DoubleSide, toneMapped: false,
      });
      addOverSky(material);
      made.push(material);
      return material;
    },
    /** Call before drawing. */
    update() { fogDensity.value = (scene.fog as THREE.FogExp2 | null)?.density ?? 0; },
    dispose() { streaks.dispose(); made.forEach(material => material.dispose()); },
  };
}
export type Beams = ReturnType<typeof createBeams>;

export type GlowSpot = { position: THREE.Vector3; size: number; strength: number };

const glowVertex = /* glsl */`
attribute vec4 spot; // position, size
attribute float strength;
varying vec2 vPoint;
varying float vStrength;
uniform float fogDensity;
void main() {
  vPoint = position.xy * 2.0;
  vec4 view = viewMatrix * vec4( spot.xyz, 1.0 );
  float depth = -view.z;
  // Pulled toward the camera so the wall behind a lantern does not slice the glow, and shrunk to match.
  float pull = min( spot.w * 0.45, depth * 0.5 );
  view.xyz *= ( depth - pull ) / depth;
  view.xy += position.xy * spot.w * ( depth - pull ) / depth;
  vStrength = strength * exp( -fogDensity * fogDensity * depth * depth * 2.0 ) * smoothstep( 1.0, 4.0, depth );
  gl_Position = projectionMatrix * view;
}
`;
const glowFragment = /* glsl */`
uniform vec3 color;
uniform float opacity;
varying vec2 vPoint;
varying float vStrength;
${DITHER}
void main() {
  float r = length( vPoint );
  if ( r > 1.0 ) discard;
  float falloff = ( 1.0 - r ) * ( 1.0 - r );
  float strength = opacity * vStrength * ( falloff * falloff * 0.55 + falloff * 0.45 );
  gl_FragColor = vec4( color, max( 0.0, strength + dither() / 255.0 * step( 0.0005, strength ) ) );
  #include <colorspace_fragment>
}
`;

/** One draw for every halo: camera-facing discs with a bright core and a long falloff. */
export function lanternGlows(spots: GlowSpot[], beams: Beams, opacity: number) {
  const plane = new THREE.PlaneGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.setAttribute("position", plane.attributes.position);
  geometry.setAttribute("spot", new THREE.InstancedBufferAttribute(new Float32Array(spots.flatMap(({ position: p, size }) => [p.x, p.y, p.z, size])), 4));
  geometry.setAttribute("strength", new THREE.InstancedBufferAttribute(new Float32Array(spots.map(spot => spot.strength)), 1));
  geometry.instanceCount = spots.length;
  const material = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(0xffa14f) }, opacity: { value: opacity }, fogDensity: beams.fogDensity },
    vertexShader: glowVertex, fragmentShader: glowFragment, toneMapped: false,
  });
  addOverSky(material);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  return { mesh, dispose() { plane.dispose(); geometry.dispose(); material.dispose(); } };
}

/** Warm light spilling from the asylum doorway along the entrance path: a wide faint beam and the pool it leaves on the slabs. */
const BEAM = .17, POOL = .42;
export function doorwayLight(beams: Beams) {
  const from = new THREE.Vector3(0, 4.2, -20.2), to = new THREE.Vector3(0, .3, -5.5);
  const direction = from.clone().sub(to), length = direction.length();
  const cone = new THREE.CylinderGeometry(2.7, 4.6, length, 32, 1, true);
  const beamMaterial = beams.material(0xffb469, BEAM, .1);
  const beam = new THREE.Mesh(cone, beamMaterial);
  beam.position.copy(from).add(to).multiplyScalar(.5);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  beam.renderOrder = 4;
  const poolGeometry = new THREE.PlaneGeometry(12.4, 17);
  const poolMaterial = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(0xffa55a) }, opacity: { value: POOL }, fogDensity: beams.fogDensity },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }",
    fragmentShader: /* glsl */`
      uniform vec3 color; uniform float opacity; varying vec2 vUv; ${DITHER}
      void main() {
        float away = 1.0 - vUv.y; // 0 at the doorway
        float across = abs( vUv.x * 2.0 - 1.0 ) / mix( 0.62, 1.0, away );
        float strength = opacity * pow( 1.0 - away, 1.4 ) * smoothstep( 0.0, 0.05, away ) * ( 1.0 - smoothstep( 0.35, 1.0, across ) );
        gl_FragColor = vec4( color, max( 0.0, strength + dither() / 255.0 * step( 0.0005, strength ) ) );
        #include <colorspace_fragment>
      }`,
    toneMapped: false,
  });
  addOverSky(poolMaterial);
  const pool = new THREE.Mesh(poolGeometry, poolMaterial);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, .105, -11.4);
  const group = new THREE.Group();
  group.add(beam, pool);
  return {
    group,
    /** Gone well before the camera walks through the beam and under the arch. */
    update(cameraZ: number) {
      const visible = THREE.MathUtils.smoothstep(cameraZ, -4, 9);
      group.visible = visible > .01;
      beamMaterial.uniforms.opacity.value = BEAM * visible;
      poolMaterial.uniforms.opacity.value = POOL * visible;
    },
    dispose() { cone.dispose(); poolGeometry.dispose(); poolMaterial.dispose(); },
  };
}
