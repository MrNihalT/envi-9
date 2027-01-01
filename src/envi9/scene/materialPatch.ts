import type * as THREE from "three";

type Shader = Parameters<THREE.Material["onBeforeCompile"]>[0];

/**
 * Adds one more change to a material's shader. Assigning `onBeforeCompile` directly would silently drop the changes made
 * before it; here they run in the order they were added, and `key` keeps materials with different changes apart.
 */
export function patchMaterial(material: THREE.Material, key: string, change: (shader: Shader, renderer: THREE.WebGLRenderer) => void) {
  const patched = Object.prototype.hasOwnProperty.call(material, "onBeforeCompile");
  const before = material.onBeforeCompile, beforeKey = material.customProgramCacheKey;
  const earlierKey = patched ? beforeKey.call(material) : "";
  material.onBeforeCompile = function (shader, renderer) {
    if (patched) before.call(material, shader, renderer);
    change(shader, renderer);
  };
  material.customProgramCacheKey = () => `${earlierKey}|${key}`;
  material.needsUpdate = true;
}
