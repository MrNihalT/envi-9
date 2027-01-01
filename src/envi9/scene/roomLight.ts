import * as THREE from "three";
import { LANTERN, MOON } from "./estateLayout";

/**
 * What metal and wet stone have to reflect: a tiny stand-in of each place, photographed once in all directions. Without it
 * iron and brass have nothing around them and look like dark plastic. Desktop only: three makes
 * these no smaller than 256 pixels, which costs a weak phone most of a second at the start and a third of its frame rate.
 */
function photograph(renderer: THREE.WebGLRenderer, build: (add: (geometry: THREE.BufferGeometry, colour: THREE.Color, x: number, y: number, z: number) => void) => void) {
  const room = new THREE.Scene(), parts: { dispose(): void }[] = [];
  build((geometry, colour, x, y, z) => {
    const material = new THREE.MeshBasicMaterial({ color: colour, side: THREE.DoubleSide, toneMapped: false }), mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    room.add(mesh); parts.push(geometry, material);
  });
  const camera = new PMREM(renderer), tone = renderer.toneMapping;
  renderer.toneMapping = THREE.NoToneMapping;
  const target = camera.fromScene(room, .035, .1, 100);
  renderer.toneMapping = tone;
  camera.dispose();
  parts.forEach(part => part.dispose());
  return target;
}
const PMREM = THREE.PMREMGenerator;
const colour = (hex: number, strength = 1) => new THREE.Color(hex).multiplyScalar(strength);

/** Night courtyard seen from the middle of the walk: dark sky, the moon ahead to the right, amber lanterns on both sides. */
export const estateSurroundings = (renderer: THREE.WebGLRenderer) => photograph(renderer, add => {
  add(new THREE.SphereGeometry(60, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), colour(0x46597a, .5), 0, 0, 0);
  add(new THREE.SphereGeometry(58, 24, 6, 0, Math.PI * 2, Math.PI * .4, Math.PI * .1), colour(0x6b7f9c, .6), 0, 0, 0);
  add(new THREE.CircleGeometry(60, 24).rotateX(-Math.PI / 2), colour(0x1b222b, .5), 0, -1.7, 0);
  const moon = new THREE.Vector3(...MOON).normalize();
  add(new THREE.SphereGeometry(3.4, 12, 8), colour(0xcfe0f5, 26), moon.x * 50, moon.y * 50, moon.z * 50);
  for (const side of [-1, 1]) {
    add(new THREE.BoxGeometry(.5, 8, 70), colour(0x252b33, .5), side * 10.5, 2.4, 0);
    for (let i = -3; i <= 3; i++) add(new THREE.BoxGeometry(.45, .8, .45), colour(0xffb96b, 22), side * LANTERN.x, 1.6, i * 7 + 3.5);
  }
});

/** The hall: dark stone, warm lanterns along both walls, the chandeliers' row overhead. */
export const hallSurroundings = (renderer: THREE.WebGLRenderer) => photograph(renderer, add => {
  add(new THREE.BoxGeometry(17, 11, 60), colour(0x2b2c26, .55), 0, 3.6, 0);
  for (const side of [-1, 1]) for (let i = -3; i <= 3; i++) add(new THREE.BoxGeometry(.4, .7, .4), colour(0xffa95a, 16), side * 7.3, 2.2, i * 8 + 4);
  for (let i = -2; i <= 2; i++) add(new THREE.BoxGeometry(1.4, .25, 1.4), colour(0xffb36c, 7), 0, 5.2, i * 12);
});
