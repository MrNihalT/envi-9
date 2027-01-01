import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { YARD } from "./estateLayout";

/** Only what stands on this layer shows up in the standing water. */
const REFLECTED = 1, TARGET = 512;

/**
 * The picture upside down in the courtyard's standing water (sharpest quality only). three's `Reflector` draws it; the
 * cobble shader reads it where water stands, so there is no extra surface lying on the stones.
 */
export function createYardMirror(scene: THREE.Scene) {
  const geometry = new THREE.PlaneGeometry(YARD.wallX * 2, 60);
  const mirror = new Reflector(geometry, { textureWidth: TARGET, textureHeight: TARGET, multisample: 0 });
  mirror.rotation.x = -Math.PI / 2;
  mirror.updateMatrixWorld();
  const picture = { value: mirror.getRenderTarget().texture }, matrix = { value: new THREE.Matrix4() };
  const local = (mirror.material as THREE.ShaderMaterial).uniforms.textureMatrix.value as THREE.Matrix4, back = mirror.matrixWorld.clone().invert();
  const reflect = mirror.onBeforeRender as unknown as (renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) => void;
  const lastPose = new THREE.Matrix4();
  let drawnAt = -Infinity, members: THREE.Object3D[] = [];
  return {
    picture, matrix,
    include(objects: THREE.Object3D[]) {
      members = objects;
      objects.forEach(object => object.traverse(child => child.layers.enable(REFLECTED)));
      scene.traverse(object => { if ((object as THREE.Light).isLight) object.layers.enable(REFLECTED); });
    },
    /** Draws it again when the camera has moved, otherwise four times a second for the flames. */
    draw(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, force = false) {
      camera.updateMatrixWorld();
      const now = performance.now();
      if (!force && lastPose.equals(camera.matrixWorld) && now - drawnAt < 250) return;
      lastPose.copy(camera.matrixWorld); drawnAt = now;
      mirror.getReflectionCamera(camera).layers.set(REFLECTED);
      reflect.call(mirror, renderer, scene, camera);
      matrix.value.copy(local).multiply(back);
    },
    /** The mirror picture needs its own versions of the materials; asking early keeps the first step outside smooth. */
    compile(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
      const only = new THREE.Object3D();
      only.traverse = callback => members.forEach(member => member.traverse(callback));
      only.traverseVisible = () => undefined;
      renderer.setRenderTarget(mirror.getRenderTarget());
      const ready = renderer.compileAsync(only, camera, scene);
      renderer.setRenderTarget(null);
      return ready;
    },
    resize(width: number, height: number) { mirror.getRenderTarget().setSize(Math.round(TARGET * Math.min(1, width / height)), Math.round(TARGET * Math.min(1, height / width))); drawnAt = -Infinity; },
    dispose() { geometry.dispose(); mirror.dispose(); },
  };
}
