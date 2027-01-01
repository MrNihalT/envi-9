import * as THREE from "three";
import { AIR, ground } from "./airFog";
import { seeded } from "./asylumTextures";
import { LAMP_GLSL } from "./estateSurface";
import { YARD } from "./estateLayout";
import { addOverSky } from "./lightBeams";
import { YARD_DOOR } from "./loopDirector";
import { air } from "./storm";
import { GUST, gustExit } from "./wind";

const float = (value: number) => value.toFixed(3);
/** Drops fill a box that goes along with the visitor; what leaves it on one side comes back in on the other. */
const BOX = [17, 9, 20] as const, SPEED = 9, LENGTH = .35, WIDTH = .016;
/** It rains between the two doors only, and stops a little before each of them. */
const NEAR = YARD_DOOR.z - .7, FAR = YARD.frontZ + .7;

const inBox = /* glsl */`
uniform vec3 corner;
uniform float fogDensity;
uniform float lowFog;
varying float vSeen;
${AIR}
const vec3 BOX = vec3( ${BOX.map(float).join(", ")} );
/** 0 at the edges of the box and outside the courtyard, so nothing ever appears or vanishes in view. */
float within( vec3 rest, vec3 at ) {
  vec3 edge = smoothstep( vec3( 0.0 ), vec3( 1.2, 0.6, 2.5 ), min( rest, BOX - rest ) );
  return edge.x * edge.z * smoothstep( ${float(NEAR)}, ${float(NEAR - 1)}, at.z ) * smoothstep( ${float(FAR)}, ${float(FAR + 1)}, at.z ) * smoothstep( ${float(YARD.wallX)}, ${float(YARD.wallX - .5)}, abs( at.x ) );
}`;
const rainVertex = /* glsl */`
attribute vec4 drop; // start in the box (0..1) and a number of its own
uniform float airTime;
uniform float storm;
uniform float pixel; // size of one pixel, one metre away
varying vec2 vUv;
varying vec3 vTint;
${inBox}
${LAMP_GLSL}
${GUST}
void main() {
  vUv = uv;
  // Six degrees off the vertical; the gust at the back door leans it further in.
  float lean = 0.105 + 0.12 * gustAt( 0.0 );
  vec3 fall = normalize( vec3( lean * 0.55, -1.0, lean * 0.84 ) );
  float pace = ${float(SPEED)} * ( 0.85 + 0.3 * drop.w );
  vec3 rest = mod( drop.xyz * BOX + fall * pace * airTime - corner, BOX ), at = corner + rest;
  vec3 toEye = cameraPosition - at;
  float apart = length( toEye );
  vec3 side = normalize( cross( fall, toEye ) );
  // Never thinner than a pixel: a far streak gets fainter instead of flickering, and none fills the view.
  float thin = ${float(WIDTH)}, wide = max( thin, pixel * apart * 1.5 );
  vec3 place = at + side * position.x * wide - fall * position.y * ${float(LENGTH)};
  float bay = lampBay( at.z );
  vec3 left = at - lampPlace( bay, -1.0 ), right = at - lampPlace( bay, 1.0 );
  float lit = 1.0 / ( 1.0 + dot( left, left ) * 0.5 ) + 1.0 / ( 1.0 + dot( right, right ) * 0.5 );
  vTint = vec3( 0.68, 0.82, 1.0 ) + vec3( 1.0, 0.62, 0.3 ) * lit * 2.6;
  vSeen = within( rest, at ) * step( drop.w, storm ) * sqrt( thin / wide ) * smoothstep( 0.9, 2.2, apart ) * ( 1.0 - yardAir( at, fogDensity, lowFog ) ) * smoothstep( 0.0, 0.25, at.y );
  gl_Position = vSeen > 0.002 ? projectionMatrix * viewMatrix * vec4( place, 1.0 ) : vec4( 2.0, 2.0, 2.0, 1.0 );
}`;
const rainFragment = /* glsl */`
uniform float opacity;
varying vec2 vUv; varying vec3 vTint; varying float vSeen;
void main() {
  float across = 1.0 - abs( vUv.x * 2.0 - 1.0 ), along = smoothstep( 0.0, 0.3, vUv.y ) * smoothstep( 1.0, 0.55, vUv.y );
  gl_FragColor = vec4( vTint, opacity * across * along * vSeen );
}`;
const dustVertex = /* glsl */`
attribute vec4 drop;
uniform float airTime;
uniform float pixel;
${inBox}
void main() {
  vec3 drift = ( fract( drop.wyx * vec3( 7.3, 5.1, 9.7 ) ) - vec3( 0.5, 0.35, 0.5 ) ) * 0.16 * airTime + vec3( sin( airTime * 0.4 + drop.w * 40.0 ), cos( airTime * 0.3 + drop.w * 60.0 ), 0.0 ) * 0.2;
  vec3 rest = mod( drop.xyz * BOX + drift - corner, BOX ), at = corner + rest;
  float apart = distance( cameraPosition, at );
  vSeen = within( rest, at ) * smoothstep( 1.0, 2.5, apart ) * ( 1.0 - yardAir( at, fogDensity, lowFog ) );
  gl_PointSize = clamp( 0.05 / ( pixel * apart ), 1.5, 9.0 );
  gl_Position = projectionMatrix * viewMatrix * vec4( at, 1.0 );
}`;
const dustFragment = /* glsl */`
uniform float opacity; varying float vSeen;
void main() { float r = length( gl_PointCoord - 0.5 ) * 2.0; if ( r > 1.0 ) discard; gl_FragColor = vec4( vec3( 0.91, 0.82, 0.63 ), opacity * vSeen * ( 1.0 - r * r ) ); }`;

/** Rain and floating dust for the courtyard. Each is one draw; all movement happens on the graphics chip. */
export function createRain(scene: THREE.Scene, { drops, dust }: { drops: number; dust: number }) {
  const random = seeded(7177), fog = scene.fog as THREE.FogExp2, corner = { value: new THREE.Vector3(-BOX[0] / 2, 0, 0) }, pixel = { value: .001 };
  const starts = (count: number) => Float32Array.from({ length: count * 4 }, random);
  const shared = { corner, pixel, airTime: air.time, storm: air.storm, fogDensity: { value: fog.density }, lowFog: ground.yard, gustExit };
  const quad = new THREE.PlaneGeometry(1, 1), streaks = new THREE.InstancedBufferGeometry();
  streaks.index = quad.index;
  streaks.setAttribute("position", quad.attributes.position); streaks.setAttribute("uv", quad.attributes.uv);
  streaks.setAttribute("drop", new THREE.InstancedBufferAttribute(starts(Math.max(drops, 1)), 4));
  streaks.instanceCount = drops;
  const rainMaterial = new THREE.ShaderMaterial({ uniforms: { ...shared, opacity: { value: .18 } }, vertexShader: rainVertex, fragmentShader: rainFragment, side: THREE.DoubleSide, toneMapped: false });
  const points = new THREE.BufferGeometry();
  points.setAttribute("position", new THREE.BufferAttribute(new Float32Array(dust * 3), 3)); points.setAttribute("drop", new THREE.BufferAttribute(starts(dust), 4));
  const dustMaterial = new THREE.ShaderMaterial({ uniforms: { ...shared, opacity: { value: .4 } }, vertexShader: dustVertex, fragmentShader: dustFragment, toneMapped: false });
  addOverSky(rainMaterial); addOverSky(dustMaterial);
  const rain = new THREE.Mesh(streaks, rainMaterial), motes = new THREE.Points(points, dustMaterial), group = new THREE.Group();
  for (const object of [rain, motes]) { object.frustumCulled = false; object.renderOrder = 6; group.add(object); }
  return {
    group,
    /** How many streaks fall; the quality level decides. */
    setDrops(count: number) { streaks.instanceCount = Math.min(count, streaks.attributes.drop.count); },
    update(camera: THREE.PerspectiveCamera, height: number, settle: number) {
      const { x, z } = camera.position;
      // Seen from the hall, the box waits behind the doorway.
      corner.value.set(x - BOX[0] / 2, 0, Math.min(z + 1.5, NEAR) - BOX[2]);
      pixel.value = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.max(1, height);
      shared.fogDensity.value = fog.density;
      rain.visible = air.storm.value > .01 && streaks.instanceCount > 0;
      // Lighter once there is text to read in front of it.
      rainMaterial.uniforms.opacity.value = .34 - .12 * settle;
    },
    dispose() { quad.dispose(); streaks.dispose(); points.dispose(); rainMaterial.dispose(); dustMaterial.dispose(); },
  };
}
