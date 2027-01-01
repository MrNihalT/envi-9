import * as THREE from "three";
import { FEATURES } from "./features";

/** Both worlds are developed like one film: three's ACES curve, in a slot of its own where the base grade can be set. */
const SLOT = "vec3 CustomToneMapping( vec3 color ) { return color; }";
const FILM = /* glsl */`vec3 CustomToneMapping( vec3 color ) {
  vec3 film = ACESFilmicToneMapping( color );
  ${FEATURES.baseGrade ? /* glsl */`
  // Linear light here: the curve bends around a middle grey of 0.18, and only the darks turn a little cooler.
  float luma = dot( film, vec3( 0.2126, 0.7152, 0.0722 ) );
  film *= mix( 1.0, clamp( pow( max( luma, 1e-4 ) / 0.18, 0.06 ), 0.8, 1.06 ), 1.0 );
  film *= mix( vec3( 0.97, 1.0, 1.06 ), vec3( 1.0 ), smoothstep( 0.0, 0.16, luma ) );` : ""}
  return film;
}`;

/** Call before anything compiles. Only renderers that ask for `CustomToneMapping` see it, so the games keep their look. */
export function sharedToneMapping(): THREE.ToneMapping {
  const chunk = THREE.ShaderChunk.tonemapping_pars_fragment;
  if (chunk.includes(SLOT)) THREE.ShaderChunk.tonemapping_pars_fragment = chunk.replace(SLOT, FILM);
  return THREE.ShaderChunk.tonemapping_pars_fragment.includes(FILM) ? THREE.CustomToneMapping : THREE.ACESFilmicToneMapping;
}

/** At the back door both rooms are exposed alike. Each has its own exposure farther in. */
export const DOOR_EXPOSURE = 1.3;
