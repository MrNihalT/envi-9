import type * as THREE from "three";
import { LANTERN, PILLARS, pillarZ } from "./estateLayout";
import { HALL_DOOR, YARD_DOOR } from "./loopDirector";
import { patchMaterial } from "./materialPatch";
import { gustAt } from "./wind";

/**
 * Brightness of one flame, 1 on average. Slow layered waves, never random numbers per frame, and nothing that could be
 * seen as flashing. The same number drives a lamp's light, its glass, its halo and its pool on the floor.
 */
export const flicker = (time: number, seed: number) =>
  1 + .028 * Math.sin(time * 6.1 + seed * 12.9) + .02 * Math.sin(time * 9.7 + seed * 78.2 + Math.sin(time * 2.9 + seed)) + .022 * Math.sin(time * 2.3 + seed * 37.7);
/** A lamp about to fail: once every eleven seconds or so it sinks and catches again within half a second. */
const failing = (time: number) => { const at = time % 11.3; return at < .55 ? 1 - .75 * Math.sin(at / .55 * Math.PI) ** 2 : 1; };
const gutter = (away: number) => away < 14 ? 1 - .35 * gustAt(away) : 1;

/** Courtyard lanterns, two per pillar: left, then right. */
export const yardFlames = { value: new Array<number>(PILLARS.count * 2).fill(1) };
const FAILING = 7;
export function updateYardFlames(time: number) {
  for (let i = 0; i < yardFlames.value.length; i++) yardFlames.value[i] = flicker(time, i + 1) * gutter(Math.abs(pillarZ(i >> 1) - YARD_DOOR.z)) * (i === FAILING ? failing(time) : 1);
}

/** The last three pairs of hall lanterns, from z -85 on: left, then right. */
const HALL_FIRST = -85, HALL_STEP = 8;
export const hallFlames = { value: new Array<number>(6).fill(1) };
export function updateHallFlames(time: number) {
  for (let i = 0; i < 6; i++) hallFlames.value[i] = flicker(time, i + 31) * gutter(Math.abs(HALL_FIRST - (i >> 1) * HALL_STEP - HALL_DOOR.z));
}
/** Lets the glass (or the halo picture) of the hall's last lanterns follow their flames. All other lamps burn evenly. */
export function addHallFlames(material: THREE.Material) {
  patchMaterial(material, "hall-flames", shader => {
    shader.uniforms.hallFlames = hallFlames;
    shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\nuniform float hallFlames[ 6 ];\nvarying float vFlame;`)
      .replace("#include <begin_vertex>", /* glsl */`#include <begin_vertex>
      {
        vec4 lamp = vec4( 0.0, 0.0, 0.0, 1.0 );
        #ifdef USE_INSTANCING
          lamp = instanceMatrix * lamp;
        #endif
        lamp = modelMatrix * lamp;
        float pair = floor( ( ${HALL_FIRST.toFixed(1)} - lamp.z ) / ${HALL_STEP.toFixed(1)} + 0.5 );
        vFlame = pair >= 0.0 && pair <= 2.0 && abs( lamp.x ) > 6.0 ? hallFlames[ int( pair ) * 2 + ( lamp.x > 0.0 ? 1 : 0 ) ] : 1.0;
      }`);
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vFlame;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vFlame;")
      .replace("vec3 outgoingLight = reflectedLight.indirectDiffuse;", "vec3 outgoingLight = reflectedLight.indirectDiffuse * vFlame;");
  });
}
/** In the courtyard: reads the flame of the lantern on pillar `bay`, left (-1) or right (1). */
export const YARD_FLAMES = `uniform float flames[ ${PILLARS.count * 2} ];\nfloat flameOf( float bay, float side ) { return flames[ int( bay ) * 2 + ( side > 0.0 ? 1 : 0 ) ]; }\n`;
export const LANTERN_GLASS = `abs( abs( vPlace.x ) - ${LANTERN.x.toFixed(2)} ) < 0.4 && vPlace.y < 4.5`;
