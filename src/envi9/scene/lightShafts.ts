import * as THREE from "three";
import { addOverSky, DITHER } from "./lightBeams";

/**
 * Light that falls through an opening into dusty air. The lit air is a slanted block: the opening, pushed along the light's
 * direction. For every pixel the shader works out how far the line of sight runs inside that block, so a shaft is exactly
 * as wide as the gap that lets it in, has no painted edges, and costs one plain box.
 */
export type Shaft = {
  middle: THREE.Vector3; across: THREE.Vector3; up: THREE.Vector3; into: THREE.Vector3;
  halfWidth: number; halfHeight: number;
  /** Direction of the light; any length */
  ray: THREE.Vector3;
  /** How deep it reaches into the room, and the floor it ends on */
  depth: number; floor: number;
  color: number; opacity: number;
  /** Bars in the opening, as shadows in the shaft: how many, and how dark */
  bars?: number;
  /** The camera walks through it: draws the far faces instead of the near ones */
  entered?: boolean;
  /** A wall to the left that stops it, as an x position. Then it is laid over the picture, whatever stands there. */
  wall?: number;
};

const vertexShader = /* glsl */`
uniform vec3 middle; uniform vec3 across; uniform vec3 up; uniform vec3 ray; uniform vec2 halfSize; uniform float depth; uniform float floorY;
varying vec3 vAt;
void main() {
  vAt = middle + across * position.x * 2.0 * halfSize.x + up * position.y * 2.0 * halfSize.y + ray * ( position.z + 0.5 ) * depth;
  vAt.y = max( vAt.y, floorY );
  gl_Position = projectionMatrix * viewMatrix * vec4( vAt, 1.0 );
}`;
const fragmentShader = /* glsl */`
uniform vec3 middle; uniform vec3 across; uniform vec3 up; uniform vec3 into; uniform vec3 ray; uniform vec2 halfSize;
uniform float depth; uniform float floorY; uniform float bars; uniform float wall; uniform vec3 color; uniform float opacity;
varying vec3 vAt;
${DITHER}
void between( float at, float slope, float low, float high, inout vec2 span ) {
  float safe = abs( slope ) < 1e-5 ? 1e-5 : slope;
  vec2 hit = ( vec2( low, high ) - at ) / safe;
  span = vec2( max( span.x, min( hit.x, hit.y ) ), min( span.y, max( hit.x, hit.y ) ) );
}
void main() {
  vec3 way = normalize( vAt - cameraPosition ), off = cameraPosition - middle;
  float deep = dot( off, into ), deeper = dot( way, into );
  vec3 flat_ = off - ray * deep, slant = way - ray * deeper;
  vec2 span = vec2( 0.0, 200.0 );
  between( deep, deeper, 0.0, depth, span );
  between( dot( flat_, across ), dot( slant, across ), -halfSize.x, halfSize.x, span );
  between( dot( flat_, up ), dot( slant, up ), -halfSize.y, halfSize.y, span );
  between( cameraPosition.y, way.y, floorY, 100.0, span );
  between( cameraPosition.x, way.x, wall, 1000.0, span );
  float inside = span.y - span.x;
  if ( inside <= 0.0 ) discard;
  float middleAt = ( span.x + span.y ) * 0.5;
  vec2 place = vec2( dot( flat_ + slant * middleAt, across ) / max( halfSize.x, 0.02 ), ( deep + deeper * middleAt ) / depth );
  // Fades toward its sides, so the wedge has no cut edge against a wall.
  float high = abs( dot( flat_ + slant * middleAt, up ) ) / halfSize.y;
  float soft = smoothstep( 1.0, 0.6, abs( place.x ) ) * smoothstep( 1.0, 0.55, high );
  float streak = 0.8 + 0.2 * sin( place.x * 9.0 + sin( place.x * 23.0 ) );
  if ( bars > 0.0 ) streak *= 1.0 - 0.45 * smoothstep( 0.72, 0.95, cos( place.x * 3.14159 * bars * 0.5 ) );
  // Brightest at the opening, and when looking toward the light.
  float facing = pow( clamp( dot( way, -normalize( ray ) ), 0.0, 1.0 ), 3.0 );
  float strength = opacity * 2.0 * soft * ( 1.0 - exp( -inside * 1.1 ) ) * ( 1.0 - 0.75 * place.y ) * streak * ( 0.75 + 0.6 * facing ) * smoothstep( 0.3, 2.5, span.y );
  gl_FragColor = vec4( color, max( 0.0, strength + dither() / 255.0 * step( 0.0005, strength ) ) );
  #include <colorspace_fragment>
}`;

export function createShaft(shaft: Shaft) {
  const into = shaft.into.clone().normalize(), ray = shaft.ray.clone().divideScalar(shaft.ray.dot(into));
  const uniforms = {
    middle: { value: shaft.middle.clone() }, across: { value: shaft.across.clone() }, up: { value: shaft.up.clone() }, into: { value: into }, ray: { value: ray },
    halfSize: { value: new THREE.Vector2(shaft.halfWidth, shaft.halfHeight) }, depth: { value: shaft.depth }, floorY: { value: shaft.floor }, bars: { value: shaft.bars ?? 0 }, wall: { value: shaft.wall ?? -1000 },
    color: { value: new THREE.Color(shaft.color) }, opacity: { value: shaft.opacity },
  };
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  // The slanted block may be a mirror image of the box, which turns its faces inside out.
  const mirrored = new THREE.Vector3().crossVectors(shaft.across, shaft.up).dot(ray) < 0;
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, toneMapped: false, depthTest: shaft.wall === undefined, side: !!shaft.entered !== mirrored ? THREE.BackSide : THREE.FrontSide });
  addOverSky(material);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  return {
    mesh,
    /** Opening from `left` to `right` along its width, in metres from `middle` as it was created, and its brightness. */
    set(left: number, right: number, opacity: number) {
      uniforms.middle.value.copy(shaft.middle).addScaledVector(shaft.across, (left + right) / 2);
      uniforms.halfSize.value.x = Math.max(0, (right - left) / 2);
      uniforms.opacity.value = opacity;
      mesh.visible = opacity > .0005 && right - left > .002;
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
