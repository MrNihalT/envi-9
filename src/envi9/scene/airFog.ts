import * as THREE from "three";
import { HALL_DOOR, loop, smoothstep, YARD_DOOR } from "./loopDirector";
import { patchMaterial } from "./materialPatch";

const float = (value: number) => value.toFixed(3);
/** How quickly the ground layer thins out with height, per metre. */
const FALLOFF = .25;
/** Ground fog: in the courtyard it is always there; into the hall it creeps through the open back door. */
export const ground = { yard: { value: 0 }, hall: { value: 0 } };

/**
 * One description of the air for both worlds. An even haze that thickens with distance, and a layer over the ground whose
 * density falls off with height, added up along the whole line of sight so that it holds still while the camera moves.
 */
export const AIR = /* glsl */`
float groundLayer( vec3 from, vec3 to ) {
  float k = ${float(FALLOFF)} * ( max( to.y, 0.0 ) - max( from.y, 0.0 ) );
  return length( to - from ) * exp( -${float(FALLOFF)} * max( from.y, 0.0 ) ) * ( abs( k ) > 0.001 ? ( 1.0 - exp( -k ) ) / k : 1.0 );
}
/** Share of what is at 'to' that is lost in the air. Seen through the back door, only the air outside counts. */
float yardAir( vec3 to, float density, float low ) {
  vec3 from = cameraPosition;
  if ( from.z > ${float(YARD_DOOR.z)} ) {
    if ( to.z >= ${float(YARD_DOOR.z)} ) return 0.0;
    from += ( to - from ) * ( from.z - ${float(YARD_DOOR.z)} ) / ( from.z - to.z );
  }
  float far = distance( from, to ) * density;
  return 1.0 - exp( -far * far - low * groundLayer( from, to ) );
}
`;

/** Replaces the plain fog of every material in the scene that has one. Call before anything is compiled. */
export function addAir(scene: THREE.Object3D, world: "yard" | "hall") {
  const seen = new Set<THREE.Material>();
  scene.traverse(object => {
    const material = (object as THREE.Mesh).material as THREE.Material & { fog?: boolean } | undefined;
    if (!material || Array.isArray(material) || seen.has(material) || !material.fog || (material as THREE.ShaderMaterial).isShaderMaterial) return;
    seen.add(material);
    patchMaterial(material, `air-${world}`, shader => {
      shader.uniforms.lowFog = ground[world];
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAir;")
        .replace("#include <fog_vertex>", "#include <fog_vertex>\nvAir = cameraPosition + transpose( mat3( viewMatrix ) ) * mvPosition.xyz;");
      shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAir;\nuniform float lowFog;\n${AIR}`)
        .replace("#include <fog_fragment>", world === "yard" ? /* glsl */`
        #ifdef USE_FOG
          gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, yardAir( vAir, fogDensity, lowFog ) );
        #endif` : /* glsl */`
        #include <fog_fragment>
        if ( lowFog > 0.0005 && vAir.z < -84.0 && vAir.z > ${float(HALL_DOOR.z)} ) {
          // Only the last metres of the hall hold any.
          vec3 from = cameraPosition;
          if ( from.z > -84.0 ) from += ( vAir - from ) * ( from.z + 84.0 ) / ( from.z - vAir.z );
          float near = smoothstep( -86.0, -99.0, vAir.z );
          gl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( 0.115, 0.16, 0.2 ), 1.0 - exp( -lowFog * near * groundLayer( from, vAir ) ) );
        }`);
    });
  });
}

const night = new THREE.Color(0x101923), dusk = new THREE.Color(0x896e75);
/** Thicker the deeper the visitor walks in, and in the last metres it takes the colour of the evening beyond the far door. */
export function updateYardAir(fog: THREE.FogExp2) {
  // The page has jumped to the top while the visitor still walks to the far door: the evening air stays.
  const at = loop.phase === "return" ? 1 : loop.courtyard, inside = smoothstep(at, 0, .5), ending = smoothstep(at, .85, 1);
  fog.density = .018 + .012 * inside - .012 * ending;
  ground.yard.value = .03 + .02 * inside - .025 * ending;
  fog.color.copy(night).lerp(dusk, ending * .55);
}
export const updateHallAir = () => { ground.hall.value = .05 * loop.backDoor; };
