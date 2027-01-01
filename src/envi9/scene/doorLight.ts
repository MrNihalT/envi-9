import * as THREE from "three";
import { MOON } from "./estateLayout";
import { HALL_DOOR } from "./loopDirector";
import { patchMaterial } from "./materialPatch";
import { air } from "./storm";

const float = (value: number) => value.toFixed(4);
/** The back doorway: left jamb (where the hinge is), width and height. */
export const DOORWAY = { left: HALL_DOOR.x - 1.4, width: 2.8, height: 4.95, z: HALL_DOOR.z };
/** Radians the door stands open. Written once per frame by the hall, read by everything the door's gap lights. */
export const doorAngle = { value: 0 };
/** 0..1, the thin line of cold light under the door while it is still shut. */
export const underDoor = { value: 0 };

const ray = new THREE.Vector3(...MOON).normalize(), across = ray.x / -ray.z, climb = ray.y / -ray.z;
/**
 * Cold light on a point of the hall, straight from the door's angle: x = the sky's soft share through the gap, y = moonlight,
 * whose shadow edge is the free side of the door and sweeps over the floor as it opens.
 */
export const DOOR_LIGHT = /* glsl */`
uniform float doorAngle;
uniform float underDoor;
vec2 doorLight( vec3 at ) {
  float inside = at.z - ${float(DOORWAY.z)};
  if ( inside < 0.0 ) return vec2( 0.0 );
  float slit = underDoor * ( 1.6 * exp( -inside * 2.2 ) + 7.0 * exp( -inside * 9.0 ) ) * smoothstep( 1.5, 1.1, abs( at.x - ${float(DOORWAY.left + DOORWAY.width / 2)} ) );
  if ( doorAngle < 0.002 ) return vec2( slit, 0.0 );
  float gap = ${float(DOORWAY.width)} * ( 1.0 - cos( doorAngle ) ) + 0.04 * smoothstep( 0.0, 0.1, doorAngle );
  vec2 off = vec2( at.x - ( ${float(DOORWAY.left + DOORWAY.width)} - gap * 0.5 ), inside );
  float reach = dot( off, off ) + 2.0;
  float sky = gap * ( inside + 0.35 ) / ( reach * sqrt( reach ) );
  // Follow the moonlight back to the doorway, then past the open door.
  float side = at.x + ${float(across)} * inside - ${float(DOORWAY.left)}, high = at.y + ${float(climb)} * inside, soft = 0.03 + 0.05 * inside;
  float shut = ${float(DOORWAY.width)} * ( cos( doorAngle ) - ${float(across)} * sin( doorAngle ) );
  float moon = smoothstep( shut - soft, shut + soft, side ) * smoothstep( ${float(DOORWAY.width)} + soft, ${float(DOORWAY.width)} - soft, side ) * smoothstep( ${float(DOORWAY.height)} + soft, ${float(DOORWAY.height)} - soft, high );
  return vec2( sky + slit, moon );
}`;

/** The hall floor near the back door: dry at the posters, damp from z -90, and lit by whatever the open door lets in. */
export function addDoorWeather(material: THREE.MeshStandardMaterial, options: { damp: boolean; moon: boolean; spill: boolean }) {
  const { damp, moon, spill } = options;
  patchMaterial(material, `door-weather-${damp}-${moon}-${spill}`, shader => {
    Object.assign(shader.uniforms, { doorAngle, underDoor, moonlight: air.moon });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vDoorPlace;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvDoorPlace = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vDoorPlace;\nuniform float moonlight;\n${DOOR_LIGHT}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + (damp ? /* glsl */`
      {
        vec2 p = vDoorPlace.xz;
        float uneven = sin( p.x * 1.9 + sin( p.y * 1.3 ) * 1.6 ) * sin( p.y * 2.3 + sin( p.x * 2.9 ) ) * 0.25 + sin( p.x * 6.1 + p.y * 4.7 ) * sin( p.y * 7.3 - p.x * 3.1 ) * 0.1 + 0.5;
        // Nearer the door the wet closes in on the middle of the way in.
        float weight = 0.72 * smoothstep( -89.0, -101.5, p.y ) * mix( 1.0, 0.55, smoothstep( 2.0, 7.0, abs( p.x - ${float(HALL_DOOR.x)} ) ) );
        float soaked = smoothstep( 0.4, 0.6, weight + ( 0.5 - uneven ) * 0.5 );
        diffuseColor.rgb *= mix( 1.0, 0.65, soaked );
        roughnessFactor = mix( roughnessFactor, 0.26, soaked * 0.9 );
      }` : ""))
      .replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\n" + (moon || spill ? /* glsl */`
      {
        vec2 cold = doorLight( vDoorPlace );
        irradiance += ${spill ? "vec3( 0.34, 0.56, 0.86 ) * cold.x * 5.0" : "vec3( 0.0 )"} + ${moon ? "vec3( 0.4, 0.57, 0.85 ) * cold.y * moonlight * 5.5" : "vec3( 0.0 )"};
      }` : ""));
  });
}
