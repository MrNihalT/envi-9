import * as THREE from "three";
import { AIR, ground } from "./airFog";
import { BAKED_LIGHT, LANTERN, PILLARS } from "./estateLayout";
import { FEATURES } from "./features";
import { LANTERN_GLASS, YARD_FLAMES, yardFlames } from "./flicker";
import { patchMaterial } from "./materialPatch";
import { air } from "./storm";

const float = (value: number) => value.toFixed(4);
/** Linear colour of a lantern (#ffb96b) and its strength. All twenty burn at their own pillar; none follows the visitor. */
export const LAMP_COLOUR = new THREE.Color(0xffb96b), LAMP_POWER = 23;
export const LAMP_GLSL = /* glsl */`
const vec3 LAMP = vec3( ${float(LAMP_COLOUR.r)}, ${float(LAMP_COLOUR.g)}, ${float(LAMP_COLOUR.b)} ) * ${float(LAMP_POWER)};
float lampBay( float z ) { return clamp( floor( ( ${float(PILLARS.first)} - z ) / ${float(PILLARS.step)} + 0.5 ), 0.0, ${float(PILLARS.count - 1)} ); }
vec3 lampPlace( float bay, float side ) { return vec3( side * ${float(LANTERN.x)}, ${float(LANTERN.y)}, ${float(PILLARS.first)} - bay * ${float(PILLARS.step)} ); }
`;
/** How wet the ground is by depth: soaked from the back door on, drying out over the last metres before the far door. */
export const WET_GLSL = "float wetAt( float z ) { return mix( 1.0, 0.2, smoothstep( -34.0, -56.0, z ) ); }\n";

export const PLACE_VERTEX_HEAD = "varying vec3 vPlace;\nvarying vec3 vFacing;\n";
export const PLACE_VERTEX = /* glsl */`
{
  vec4 placed = vec4( transformed, 1.0 );
  vec3 facing = objectNormal;
  #ifdef USE_INSTANCING
    placed = instanceMatrix * placed;
    facing = mat3( instanceMatrix ) * facing;
  #endif
  vPlace = ( modelMatrix * placed ).xyz;
  vFacing = mat3( modelMatrix ) * facing;
}
`;

export type EstateLook = {
  /** Lanterns worked out per pixel: the nearest pair, or the nearest two pairs */
  lamps: 2 | 4;
  /** Picture of the baked light for this surface; its fields lie next to each other along `uv1` x */
  baked?: THREE.Texture;
  /** How readily rain shows on it, 0..1 */
  soaks?: number;
  moss?: boolean;
  /** Repeats of the colour picture per metre. Laid on in world space, because boxes stretch their own coordinates. */
  mapScale?: number;
  /** Cards and stains: no rain on them and no shade at the foot */
  plain?: boolean;
  /** Lantern glass: as bright as its own flame */
  glass?: boolean;
};

/** Everything lit in the courtyard shares this: fixed lanterns, rain-dark stone, and shade where things meet the ground. */
export function addEstateLook(material: THREE.MeshStandardMaterial, look: EstateLook) {
  const { lamps, baked, soaks = 0, moss = false, mapScale = .25, plain = false, glass = false } = look;
  patchMaterial(material, `estate-${lamps}-${!!baked}-${soaks}-${moss}-${mapScale}-${plain}-${glass}`, shader => {
    if (baked) shader.uniforms.bakedLight = { value: baked };
    shader.uniforms.storm = air.storm;
    shader.uniforms.flames = yardFlames;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\n" + PLACE_VERTEX_HEAD + (baked ? "attribute vec2 bakeUv;\nvarying vec2 vBake;\n" : ""))
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n" + PLACE_VERTEX + (baked ? "vBake = bakeUv;\n" : ""));
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float storm;\n${PLACE_VERTEX_HEAD}${baked ? BAKED_HEAD : ""}${LAMP_GLSL}${YARD_FLAMES}${WET_GLSL}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + (plain || baked ? "" : weather(soaks, moss)))
      .replace("#include <lights_fragment_begin>", lights(lamps, !!baked))
      .replace("#include <aomap_fragment>", "#include <aomap_fragment>\n" + (plain ? "" : baked ? "{ float open = bakedField( 2.0 ); reflectedLight.indirectDiffuse *= open; reflectedLight.indirectSpecular *= open; }"
        : "{ float open = mix( 0.5, 1.0, smoothstep( 0.0, 1.2, vPlace.y ) ); reflectedLight.indirectDiffuse *= open; reflectedLight.indirectSpecular *= open; }"));
    if (glass && FEATURES.flicker) shader.fragmentShader = shader.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\nif ( ${LANTERN_GLASS} ) totalEmissiveRadiance *= flameOf( lampBay( vPlace.z ), vPlace.x );\n${OLD_PANES}`);
    if (!plain) shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", /* glsl */`
      #ifdef USE_MAP
      {
        vec3 side = abs( vFacing );
        vec2 at = side.y > max( side.x, side.z ) ? vPlace.xz : side.x > side.z ? vPlace.zy : vPlace.xy;
        diffuseColor *= texture2D( map, at * ${float(mapScale)} );
      }
      #endif`);
  });
}

/** The tall windows of the far building: small leaded panes, no two equally clean, and darker toward the top. */
const OLD_PANES = /* glsl */`
else if ( vPlace.y > 5.5 ) {
  vec2 pane = vec2( vPlace.x * 2.9 + 0.5, vPlace.y * 1.9 ), at = fract( pane ) - 0.5;
  float dirt = fract( sin( dot( floor( pane ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  float lead = smoothstep( 0.5, 0.43, abs( at.x ) ) * smoothstep( 0.5, 0.45, abs( at.y ) );
  float low = 1.0 - 0.5 * smoothstep( 0.0, 3.3, mod( vPlace.y - 6.1, 4.1 ) );
  float kept = mix( 0.25, 1.0, lead ) * ( 0.4 + 0.5 * dirt ) * low;
  totalEmissiveRadiance *= kept; diffuseColor.rgb *= kept;
}`;
/** The same glass in the halo picture: it follows the flame, and the air between dims it. */
export function addGlassHalo(material: THREE.Material, fog: THREE.FogExp2) {
  const density = { value: 0 };
  patchMaterial(material, "glass-halo", shader => {
    Object.assign(shader.uniforms, { flames: yardFlames, airDensity: density, lowFog: ground.yard });
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPlace;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
      {
        vec4 placed = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          placed = instanceMatrix * placed;
        #endif
        vPlace = ( modelMatrix * placed ).xyz;
      }`);
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vPlace;\nuniform float airDensity, lowFog;\n${AIR}${LAMP_GLSL}${YARD_FLAMES}`)
      .replace("vec3 outgoingLight = reflectedLight.indirectDiffuse;", `vec3 outgoingLight = reflectedLight.indirectDiffuse * ( 1.0 - yardAir( vPlace, airDensity, lowFog ) );
      if ( ${LANTERN_GLASS} ) outgoingLight *= flameOf( lampBay( vPlace.z ), vPlace.x );
      else outgoingLight *= 0.28;`);
  });
  return () => { density.value = fog.density; };
}

const BAKED_HEAD = /* glsl */`
uniform sampler2D bakedLight;
varying vec2 vBake;
float bakedField( float field ) { return texture2D( bakedLight, vec2( ( clamp( vBake.x, 0.002, 0.998 ) + field ) / 3.0, vBake.y ) ).r; }
`;

const weather = (soaks: number, moss: boolean) => /* glsl */`
{
  vec3 facing = normalize( vFacing );
  ${moss ? /* glsl */`
  float clump = sin( vPlace.x * 3.1 + vPlace.z * 2.3 ) * 0.5 + sin( vPlace.z * 5.7 - vPlace.y * 4.1 + vPlace.x * 1.7 ) * 0.5;
  float mossy = smoothstep( 1.5, 0.05, vPlace.y + clump * 0.35 ) * 0.55;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.052, 0.07, 0.03 ), mossy );` : ""}
  // Rain runs down in strands on upright faces and covers what lies flat.
  float strand = smoothstep( 0.1, 0.9, sin( ( vPlace.x + vPlace.z ) * 9.0 + sin( ( vPlace.x - vPlace.z ) * 3.7 ) * 2.0 ) * 0.5 + 0.5 );
  float rained = wetAt( vPlace.z ) * ${float(soaks)} * mix( 0.45 + 0.55 * strand, 1.0, smoothstep( 0.3, 0.8, facing.y ) );
  diffuseColor.rgb *= mix( 1.0, 0.66, rained );
  roughnessFactor = mix( roughnessFactor, 0.4, rained * 0.85 );
}
`;

/** The nearest lanterns as real lights, without adding any to the scene. Baked surfaces take only their shine from here. */
function lights(lamps: number, baked: boolean) {
  const begin = baked
    ? THREE.ShaderChunk.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );", "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= bakedField( 1.0 );")
    : "#include <lights_fragment_begin>";
  return /* glsl */`
  ${begin}
  {
    ${baked ? "vec3 kept = reflectedLight.directDiffuse;" : ""}
    float bay = lampBay( vPlace.z ), other = clamp( bay + ( vPlace.z > lampPlace( bay, 1.0 ).z ? -1.0 : 1.0 ), 0.0, ${float(PILLARS.count - 1)} );
    for ( int i = 0; i < ${lamps}; i ++ ) {
      float which = i < 2 ? bay : other;
      if ( i >= 2 && other == bay ) break;
      float lampSide = ( i == 0 || i == 2 ) ? -1.0 : 1.0;
      vec3 reach = lampPlace( which, lampSide ) - vPlace;
      float apart = dot( reach, reach );
      directLight.direction = normalize( ( viewMatrix * vec4( reach, 0.0 ) ).xyz );
      directLight.color = LAMP * flameOf( which, lampSide ) / max( apart, 0.5 ) * smoothstep( 196.0, 81.0, apart );
      directLight.visible = true;
      RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
    }
    ${baked ? /* glsl */`
    reflectedLight.directDiffuse = kept;
    // The baked pool follows the flames it mostly comes from.
    float lantern = bakedField( 0.0 ) * sqrt( mix( flameOf( bay, -1.0 ), flameOf( bay, 1.0 ), smoothstep( -5.0, 5.0, vPlace.x ) ) );
    reflectedLight.directDiffuse += lantern * lantern * ${float(BAKED_LIGHT)} * LAMP * BRDF_Lambert( material.diffuseContribution );` : ""}
  }
`;
}
