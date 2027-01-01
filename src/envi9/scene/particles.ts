import * as THREE from "three";
import { seeded } from "./asylumTextures";
import { FEATURES } from "./features";
import { addOverSky } from "./lightBeams";
import { GUST, gustExit } from "./wind";

/** Inside faces of the hall; dust fades out before it reaches them. */
const HALL = { x: 7.9, floor: .15, ceiling: 9.4, front: -21.5, back: -100.6 };
/** The dust lives in a box that travels with the camera, `AHEAD` metres in front of it. The hall's full width is always covered. */
const BOX = new THREE.Vector3(HALL.x * 2, HALL.ceiling - HALL.floor, 22), AHEAD = 7;

const shared = /* glsl */`
attribute float seed;
uniform float time;
uniform float pixelsPerMetre; // on screen, one metre from the camera
uniform float maxSize;
uniform float fogDensity;
varying float vStrength;
float hash( float n ) { return fract( sin( n * 91.345 ) * 47453.5453 ); }
void place( vec3 at, float radius, float strength ) {
  vec4 view = viewMatrix * vec4( at, 1.0 );
  float depth = max( -view.z, 0.01 );
  float size = 2.0 * radius * pixelsPerMetre / depth;
  // Too small to draw evenly: keep a two-pixel dot and dim it instead, so distant specks do not twinkle.
  float shown = clamp( size, 2.0, maxSize );
  float share = min( 1.0, size / 2.0 );
  vStrength = strength * share * smoothstep( 0.7, 2.2, depth ) * exp( -fogDensity * fogDensity * depth * depth );
  gl_Position = vStrength > 0.004 ? projectionMatrix * view : vec4( 2.0, 2.0, 2.0, 1.0 );
  gl_PointSize = shown;
}
`;
const dustVertex = /* glsl */`
uniform vec3 boxCorner;
uniform float boxEnd;
uniform vec3 lamps[ LAMPS ];
${GUST}
${shared}
void main() {
  float a = hash( seed + 1.0 ), b = hash( seed + 2.0 ), c = hash( seed + 3.0 );
  vec3 drift = vec3( a - 0.5, ( b - 0.6 ) * 0.7, c - 0.5 ) * 0.09 * time;
  vec3 wobble = vec3( sin( time * ( 0.21 + a * 0.2 ) + seed ), sin( time * ( 0.17 + b * 0.2 ) + seed * 2.0 ), cos( time * ( 0.19 + c * 0.2 ) + seed * 3.0 ) ) * 0.16;
  vec3 size = vec3( ${BOX.toArray().map(v => v.toFixed(3)).join(", ")} );
  vec3 inBox = mod( position + drift + wobble - boxCorner, size );
  vec3 at = boxCorner + inBox;
  // The gust from the back door pushes the dust up the hall. Tied to the scroll, so it drifts back when the door closes.
  float away = max( 0.0, at.z - boxEnd );
  at += vec3( 0.25, 0.3 + 0.3 * a, 1.5 + b ) * gustAhead( away ) * exp( -away * 0.07 ) * WIND;
  // Every wrap happens at zero brightness.
  vec3 edge = smoothstep( vec3( 0.0 ), vec3( 0.7, 0.5, 4.0 ), min( inBox, size - inBox ) );
  float inside = edge.x * edge.y * edge.z * smoothstep( ${HALL.back.toFixed(1)}, ${(HALL.back + 1).toFixed(1)}, at.z ) * ( 1.0 - smoothstep( ${(HALL.front - 2).toFixed(1)}, ${HALL.front.toFixed(1)}, at.z ) );
  float nearest = 1e4;
  for ( int i = 0; i < LAMPS; i ++ ) { vec3 d = at - lamps[ i ]; nearest = min( nearest, dot( d, d ) ); }
  float lit = 0.03 + 0.9 * exp( -nearest * 0.1 ) + 0.3 * exp( -nearest * 0.03 );
  place( at, mix( 0.012, 0.03, a * b ), lit * inside * ( 0.55 + 0.45 * c ) );
}
`;
const emberVertex = /* glsl */`
${shared}
void main() {
  float a = hash( seed + 1.0 ), b = hash( seed + 2.0 );
  float turn = time / mix( 3.2, 5.6, a ) + b;
  float age = fract( turn ), life = seed + floor( turn ) * 7.31; // a new path each time round
  float side = hash( life ) - 0.5, reach = mix( 0.35, 1.0, hash( life + 4.0 ) );
  float height = 1.5 * reach * age * ( 1.35 - 0.35 * age );
  vec3 at = position + vec3( side * 0.5, height, 0.12 + 0.3 * age * hash( life + 5.0 ) );
  at.x += sin( age * ( 5.0 + 5.0 * a ) + life ) * 0.13 * age + side * 0.35 * age;
  float flicker = 0.68 + 0.32 * sin( time * ( 6.0 + 5.0 * b ) + life * 3.0 );
  float glow = smoothstep( 0.0, 0.08, age ) * pow( 1.0 - age, 1.5 ) * flicker;
  place( at, mix( 0.02, 0.038, a ) * ( 1.0 - 0.4 * age ), glow );
}
`;
const fragmentShader = /* glsl */`
uniform vec3 color;
uniform float opacity;
varying float vStrength;
void main() {
  float r = length( gl_PointCoord - 0.5 ) * 2.0;
  if ( r > 1.0 ) discard;
  float soft = 1.0 - r * r;
  gl_FragColor = vec4( color, vStrength * opacity * soft * soft );
  #include <colorspace_fragment>
}
`;

type Shared = { scene: THREE.Scene; time: { value: number } };

function points({ scene, time }: Shared, start: number[], count: number, color: number, opacity: number, maxSize: number, vertexShader: string, extra: Record<string, THREE.IUniform>, defines = {}) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(start, 3));
  geometry.setAttribute("seed", new THREE.Float32BufferAttribute(Array.from({ length: count }, (_, i) => i * 1.37 + .5), 1));
  const fog = scene.fog as THREE.FogExp2;
  const uniforms = {
    time, color: { value: new THREE.Color(color) }, opacity: { value: opacity }, pixelsPerMetre: { value: 1000 }, maxSize: { value: maxSize },
    fogDensity: { value: fog.density }, ...extra,
  };
  const material = new THREE.ShaderMaterial({ uniforms, defines, vertexShader, fragmentShader, toneMapped: false });
  addOverSky(material);
  const cloud = new THREE.Points(geometry, material);
  // The shader moves the points, so the geometry's own bounds say nothing about where they are.
  cloud.frustumCulled = false;
  cloud.renderOrder = 6;
  const buffer = new THREE.Vector2();
  cloud.onBeforeRender = (renderer, _scene, camera) => {
    const target = renderer.getRenderTarget();
    const height = target ? target.height : renderer.getDrawingBufferSize(buffer).y;
    uniforms.pixelsPerMetre.value = height / 2 * camera.projectionMatrix.elements[5];
    uniforms.maxSize.value = maxSize * height / 720;
    uniforms.fogDensity.value = fog.density;
  };
  return { cloud, uniforms, dispose() { geometry.dispose(); material.dispose(); } };
}

/** Dust hanging in the hall's lantern light, and a few embers off the gate lanterns. All motion happens in the shaders. */
export function createParticles(shared: Shared, hallLamps: THREE.Vector3[], gateLamps: THREE.Vector3[], mobile: boolean) {
  const random = seeded(1939);
  const dustCount = mobile ? 100 : 400;
  const boxCorner = new THREE.Vector3(-HALL.x, HALL.floor, 0);
  const dust = points(shared, Array.from({ length: dustCount }, () => [random() * BOX.x, random() * BOX.y, random() * BOX.z]).flat(), dustCount,
    0xffd8a2, mobile ? 2.2 : 2, 7, dustVertex, { boxCorner: { value: boxCorner }, boxEnd: { value: HALL.back }, gustExit, lamps: { value: hallLamps } }, { LAMPS: hallLamps.length, WIND: FEATURES.wind ? "1.0" : "0.0" });
  const emberCount = 40;
  const embers = mobile ? null : points(shared, Array.from({ length: emberCount }, (_, i) => {
    const lamp = gateLamps[i % gateLamps.length];
    return [lamp.x, lamp.y + .5, lamp.z + .12];
  }).flat(), emberCount, 0xff7a24, 4.5, 10, emberVertex, {});
  const group = new THREE.Group();
  group.add(dust.cloud);
  if (embers) group.add(embers.cloud);
  const forward = new THREE.Vector3();
  return {
    group,
    update(camera: THREE.Camera) {
      const { x, z } = camera.position;
      dust.cloud.visible = z < HALL.front + 6 && Math.abs(x) < 8.6;
      boxCorner.z = z + camera.getWorldDirection(forward).z * AHEAD - BOX.z / 2;
      // The lanterns hang on the outside of the gateposts: once the camera is under the arch they are behind it.
      if (embers) embers.cloud.visible = z > gateLamps[0].z + .5;
    },
    get visible() { return dust.cloud.visible || !!embers?.cloud.visible; },
    dispose() { dust.dispose(); embers?.dispose(); },
  };
}
