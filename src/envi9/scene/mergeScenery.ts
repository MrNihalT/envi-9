import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Joins fixed meshes that share a material into one draw: spikes, caps, vines, window arches, and the bars of each gate
 * leaf (`parent` is the thing that moves, so a leaf stays one moving part). Equal boxes are instanced before this; what is
 * left here has too many different shapes for instancing. `section` names the part of the site a mesh is joined within, so
 * the camera can still leave sections out; null keeps the mesh as it is.
 */
export function mergeScenery(parent: THREE.Object3D, section: (mesh: THREE.Mesh, middle: THREE.Vector3) => string | null) {
  const middle = new THREE.Vector3();
  const groups = new Map<string, THREE.Mesh[]>();
  for (const child of parent.children) {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || (mesh as THREE.InstancedMesh).isInstancedMesh || mesh.children.length || Array.isArray(mesh.material) || !mesh.visible) continue;
    mesh.updateMatrix();
    // Some shapes carry their place in their points, so `position` alone does not say where they are.
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const part = section(mesh, mesh.geometry.boundingBox!.getCenter(middle).applyMatrix4(mesh.matrix));
    if (part === null) continue;
    // A mirrored copy would need its triangles turned over.
    if (mesh.matrix.determinant() <= 0) continue;
    const attributes = Object.entries(mesh.geometry.attributes).map(([name, { itemSize }]) => name + itemSize).sort().join();
    const key = [part, mesh.material.id, mesh.castShadow, mesh.receiveShadow, mesh.renderOrder, mesh.layers.mask, !!mesh.geometry.index, attributes].join("/");
    const group = groups.get(key) ?? [];
    group.push(mesh);
    groups.set(key, group);
  }
  const made: THREE.BufferGeometry[] = [];
  for (const meshes of groups.values()) {
    if (meshes.length < 2) continue;
    const parts = meshes.map(mesh => mesh.geometry.clone().applyMatrix4(mesh.matrix));
    const geometry = mergeGeometries(parts);
    parts.forEach(part => part.dispose());
    if (!geometry) continue;
    const [first] = meshes, merged = new THREE.Mesh(geometry, first.material);
    merged.castShadow = first.castShadow; merged.receiveShadow = first.receiveShadow;
    merged.renderOrder = first.renderOrder; merged.layers.mask = first.layers.mask;
    // Joined small parts are still thin: light shines past them (see bloom.ts).
    merged.userData.thin = true;
    made.push(geometry);
    meshes.forEach(mesh => parent.remove(mesh));
    parent.add(merged);
  }
  return () => made.forEach(geometry => geometry.dispose());
}
