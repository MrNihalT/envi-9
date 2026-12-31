import * as THREE from "three";

/** The walls, towers and full hall that the moon's shadow has to cover (world units). */
const EXTERIOR = new THREE.Box3(new THREE.Vector3(-28.5, 0, -34), new THREE.Vector3(28.5, 33, 14));
const HALL = new THREE.Box3(new THREE.Vector3(-9.2, 0, -102.4), new THREE.Vector3(9.2, 11.5, -20));
/** The old shadow area ended here, partway down the hall. Used to compare the far hall on its own. */
const HALL_NEAR_HALF = new THREE.Box3(new THREE.Vector3(-9.2, 0, -70), new THREE.Vector3(9.2, 11.5, -20));

/**
 * Fits the moon's shadow camera around the building instead of a fixed 100 x 100 area. The light keeps its
 * direction; it only backs away so that the tallest tower stays in front of the shadow camera.
 */
export function fitMoonShadow(moon: THREE.DirectionalLight, wholeHall: boolean) {
  const back = moon.position.clone().normalize();
  moon.position.addScaledVector(back, 25);
  const view = new THREE.Matrix4().lookAt(moon.position, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)).setPosition(moon.position).invert();
  const bounds = EXTERIOR.clone().applyMatrix4(view).union((wholeHall ? HALL : HALL_NEAR_HALF).clone().applyMatrix4(view));
  const camera = moon.shadow.camera;
  camera.left = bounds.min.x - .5;
  camera.right = bounds.max.x + .5;
  camera.bottom = bounds.min.y - .5;
  camera.top = bounds.max.y + .5;
  camera.near = Math.max(.5, -bounds.max.z - 1);
  camera.far = -bounds.min.z + 1;
  camera.updateProjectionMatrix();
  moon.shadow.mapSize.set(2048, 2048);
  // The filter takes five samples per pixel; a wider radius turns them into visible grain.
  moon.shadow.radius = 2;
  moon.shadow.bias = -.0003;
  moon.shadow.normalBias = .04;
}

/** A soft dark rectangle: full strength inside, fading to nothing at the edge of the plane. */
export function contactShadowTexture(size = 64) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const pixels = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = Math.abs((x + .5) / size * 2 - 1), dy = Math.abs((y + .5) / size * 2 - 1);
    const outside = Math.hypot(Math.max(0, dx - .45), Math.max(0, dy - .45)) / .55;
    const strength = 1 - THREE.MathUtils.smootherstep(outside, 0, 1);
    pixels.data[(y * size + x) * 4 + 3] = Math.round(255 * strength);
  }
  ctx.putImageData(pixels, 0, 0);
  return new THREE.CanvasTexture(canvas);
}

export type ContactSpot = { position: THREE.Vector3; width: number; height: number; wallSide?: -1 | 1; end?: boolean };

/** One instanced draw for every contact shadow on a kind of surface. Floor spots lie flat, wall spots face the hall. */
export function contactShadows(spots: ContactSpot[], texture: THREE.Texture, opacity: number) {
  const material = new THREE.MeshBasicMaterial({ map: texture, color: 0x040706, transparent: true, opacity, depthWrite: false, toneMapped: false });
  const geometry = new THREE.PlaneGeometry(1, 1);
  const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
  const flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  const upright = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  spots.forEach(({ position, width, height, wallSide, end }, index) => {
    const turn = end ? upright.identity() : wallSide ? upright.setFromAxisAngle(up, -wallSide * Math.PI / 2) : flat;
    mesh.setMatrixAt(index, new THREE.Matrix4().compose(position, turn, new THREE.Vector3(width, height, 1)));
  });
  mesh.computeBoundingSphere();
  // Above the floor and wall surfaces, below murals and stains (renderOrder 2).
  mesh.renderOrder = 1;
  return { mesh, dispose: () => { mesh.dispose(); geometry.dispose(); material.dispose(); } };
}
