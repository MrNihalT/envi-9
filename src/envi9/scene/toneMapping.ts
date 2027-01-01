import * as THREE from "three";

/** Both worlds are developed like one film: three's ACES curve, in a slot of its own where the base grade can be set. */
const SLOT = "vec3 CustomToneMapping( vec3 color ) { return color; }";
const FILM = /* glsl */`vec3 CustomToneMapping( vec3 color ) { return ACESFilmicToneMapping( color ); }`;

/** Call before anything compiles. Only renderers that ask for `CustomToneMapping` see it, so the games keep their look. */
export function sharedToneMapping(): THREE.ToneMapping {
  const chunk = THREE.ShaderChunk.tonemapping_pars_fragment;
  if (chunk.includes(SLOT)) THREE.ShaderChunk.tonemapping_pars_fragment = chunk.replace(SLOT, FILM);
  return THREE.ShaderChunk.tonemapping_pars_fragment.includes(FILM) ? THREE.CustomToneMapping : THREE.ACESFilmicToneMapping;
}

/** At the back door both rooms are exposed alike. Each has its own exposure farther in. */
export const DOOR_EXPOSURE = 1.3;
