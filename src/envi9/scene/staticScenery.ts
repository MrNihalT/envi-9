import * as THREE from "three";

/** The side rooms (west and east) stay apart from the hall, so a closed room can be left out of the picture. */
const roomSide = ({ x, z }: THREE.Vector3) => Math.abs(x) > 9 && z < -60 && z > -115 ? Math.sign(x) : 0;

/** Instance fixed opaque props in local groups so the camera can still cull distant scenery. */
export function batchStaticScenery(scene: THREE.Scene, props: THREE.Mesh[]) {
  const box = new THREE.BoxGeometry();
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 8);
  const batches = new Map<string, THREE.Mesh<THREE.BoxGeometry | THREE.CylinderGeometry, THREE.Material>[]>();
  for (const mesh of props) {
    const { geometry, material, position } = mesh;
    if (mesh.parent !== scene || Array.isArray(material) || material.transparent || !mesh.visible) continue;
    if (!(geometry instanceof THREE.BoxGeometry || geometry instanceof THREE.CylinderGeometry)) continue;
    const key = [geometry.type, material.id, mesh.castShadow, mesh.receiveShadow, Math.floor(position.x / 24), Math.floor(position.z / 22), roomSide(position)].join("/");
    const batch = batches.get(key) ?? [];
    batch.push(mesh as THREE.Mesh<typeof geometry, THREE.Material>);
    batches.set(key, batch);
  }

  const instances: THREE.InstancedMesh[] = [];
  const matrix = new THREE.Matrix4();
  const size = new THREE.Matrix4();
  for (const batch of batches.values()) {
    if (batch.length < 2) continue;
    const first = batch[0];
    const group = new THREE.InstancedMesh(first.geometry instanceof THREE.BoxGeometry ? box : cylinder, first.material, batch.length);
    group.castShadow = first.castShadow;
    group.receiveShadow = first.receiveShadow;
    let thin = true;
    batch.forEach((mesh, index) => {
      if (mesh.geometry instanceof THREE.BoxGeometry) {
        const { width, height, depth } = mesh.geometry.parameters;
        size.makeScale(width, height, depth);
        const [, middle, long] = [width, height, depth].sort((a, b) => a - b);
        if (middle > .3 && long > .6) thin = false;
      } else {
        const { radiusTop, height } = mesh.geometry.parameters;
        size.makeScale(radiusTop, height, radiusTop);
        if (radiusTop > .15 && height > .6) thin = false;
      }
      mesh.updateMatrix();
      group.setMatrixAt(index, matrix.multiplyMatrices(mesh.matrix, size));
      scene.remove(mesh);
    });
    // Rails and lamp bars are too small to hold back a blurred light (see bloom.ts).
    group.userData.thin = thin;
    group.computeBoundingSphere();
    scene.add(group);
    instances.push(group);
  }

  return () => {
    instances.forEach(group => group.dispose());
    box.dispose();
    cylinder.dispose();
  };
}
