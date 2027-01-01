import * as THREE from "three";
import { patchMaterial } from "./materialPatch";

const DIRECT = "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );";
/**
 * Thin things that glow when a light stands behind them: paper and wax. Every light that reaches the material adds its share,
 * brightest when it shines straight through toward the eye. Call after all other changes to the material's lights.
 */
export function addTranslucency(material: THREE.MeshStandardMaterial, strength: number) {
  patchMaterial(material, `through-${strength}`, shader => {
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin)
      .replaceAll(DIRECT, /* glsl */`${DIRECT}
      {
        vec3 bent = normalize( directLight.direction + geometryNormal * 0.35 );
        float back = pow( clamp( dot( geometryViewDir, - bent ), 0.0, 1.0 ), 4.0 ) + 0.35 * clamp( - dot( geometryNormal, directLight.direction ), 0.0, 1.0 );
        reflectedLight.directDiffuse += directLight.color * BRDF_Lambert( material.diffuseContribution ) * back * ${(strength * 4).toFixed(3)};
      }`);
  });
}

/** Candle wax: lit from inside by its own flame, so it is bright at the wick and nearly plain at the foot. */
export function waxMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: 0xcdb78f, roughness: .6, emissive: 0xff9a45 });
  patchMaterial(material, "wax", shader => {
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying float vUp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvUp = uv.y;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vUp;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 0.12 + 1.5 * pow( vUp, 3.0 );");
  });
  return material;
}
