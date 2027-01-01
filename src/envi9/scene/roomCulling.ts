import * as THREE from "three";
import { DOOR_NORTH_Z, HALL_DOOR } from "./wings";

/**
 * The building is a chain of closed rooms: the grounds, the hall behind the front door, and two side rooms behind their
 * doorways. So the camera's room decides what can be seen, and the rest of the building only through a door. What no door
 * shows is left out of every pass (picture, mirror, glow). Layers are used, so each object's own `visible` stays its own.
 */
type Door = { corners: THREE.Vector3[]; middle: THREE.Vector3; axis: "x" | "z"; at: number };
/** Doors are taken a little larger than they are, so nothing is dropped too early. */
const SPARE = .5;
const frontDoor: Door = { axis: "z", at: -20.2, middle: new THREE.Vector3(0, 4, -20.2), corners: [[-3.9, -.4], [3.9, -.4], [3.9, 10.2], [-3.9, 10.2]].map(([x, y]) => new THREE.Vector3(x, y, -20.2)) };
const sideDoor = (x: number): Door => {
  const half = HALL_DOOR.width / 2 + SPARE;
  return { axis: "x", at: x, middle: new THREE.Vector3(x, 3, DOOR_NORTH_Z), corners: [[-half, -.4], [half, -.4], [half, HALL_DOOR.height + SPARE], [-half, HALL_DOOR.height + SPARE]].map(([z, y]) => new THREE.Vector3(x, y, DOOR_NORTH_Z + z)) };
};
const westDoor = sideDoor(-8.5), eastDoor = sideDoor(8.5);
const HALL = new THREE.Box3(new THREE.Vector3(-9.8, -2, -106), new THREE.Vector3(9.8, 12.6, -22.4));
/** From outside, a thing in the hall smaller than this share of its distance is a few pixels at most, behind the gate. */
const SPECK = .0022;

type Name = "hall" | "west" | "east";
type Item = { object: THREE.Object3D; box: THREE.Box3; middle: THREE.Vector3; radius: number; mask: number; hidden: boolean };

export function createRoomCulling(scene: THREE.Scene, skip: Iterable<THREE.Object3D>, distant: THREE.Object3D[]) {
  const skipped = new Set(skip), farAway = new Set(distant);
  const rooms: Record<Name, Item[]> = { hall: [], west: [], east: [] };
  scene.updateMatrixWorld(true);
  const collect = (object: THREE.Object3D) => {
    if (skipped.has(object)) return;
    if ((object as THREE.Mesh).isMesh || (object as THREE.Sprite).isSprite) {
      const box = new THREE.Box3().setFromObject(object), middle = box.getCenter(new THREE.Vector3());
      const room: Name | null = box.isEmpty() ? null : HALL.containsBox(box) || farAway.has(object) ? "hall" : Math.abs(middle.z - DOOR_NORTH_Z) > 22 ? null : box.max.x < -7.8 ? "west" : box.min.x > 7.8 ? "east" : null;
      if (room) rooms[room].push({ object, box, middle, radius: box.min.distanceTo(box.max) / 2, mask: object.layers.mask, hidden: false });
    }
    object.children.forEach(collect);
  };
  scene.children.forEach(collect);

  const planes = Array.from({ length: 4 }, () => new THREE.Plane());
  const far = new THREE.Vector3();
  const aim = (eye: THREE.Vector3, { corners, middle }: Door) => planes.forEach((plane, i) => {
    plane.setFromCoplanarPoints(eye, corners[i], corners[(i + 1) % 4]);
    if (plane.distanceToPoint(middle) < 0) plane.negate();
  });
  const inView = (box: THREE.Box3) => planes.every(({ normal, constant }) => {
    far.set(normal.x > 0 ? box.max.x : box.min.x, normal.y > 0 ? box.max.y : box.min.y, normal.z > 0 ? box.max.z : box.min.z);
    return normal.dot(far) + constant >= 0;
  });
  const show = (item: Item, visible: boolean) => {
    if (item.hidden !== visible) return;
    item.hidden = !visible;
    if (visible) item.object.layers.mask = item.mask;
    else { item.mask = item.object.layers.mask; item.object.layers.mask = 0; }
  };
  const all = (name: Name, visible: boolean) => rooms[name].forEach(item => show(item, visible));
  /** Shows what of a room can be seen through a door. Close to the door the view opens too fast to be worth measuring. */
  const through = (name: Name, door: Door, eye: THREE.Vector3, keep?: (item: Item) => boolean) => {
    if (Math.abs(eye[door.axis] - door.at) < 2.5) { all(name, true); return; }
    aim(eye, door);
    for (const item of rooms[name]) show(item, inView(item.box) && (!keep || keep(item)));
  };
  const culling = {
    update(camera: THREE.Camera) {
      const eye = camera.position;
      if (eye.z > frontDoor.at) {
        all("west", false); all("east", false);
        through("hall", frontDoor, eye, item => item.radius / item.middle.distanceTo(eye) > SPECK && !(eye.z > 2 && farAway.has(item.object)));
      } else if (Math.abs(eye.x) < 8.5) {
        all("hall", true);
        through("west", westDoor, eye); through("east", eastDoor, eye);
      } else {
        const west = eye.x < 0, door = west ? westDoor : eastDoor;
        all(west ? "west" : "east", true);
        through("hall", door, eye); through(west ? "east" : "west", door, eye);
      }
    },
    /** Shadows are drawn with the same layers, so a frame that redraws them needs every caster. */
    showAll() { (Object.keys(rooms) as Name[]).forEach(name => all(name, true)); },
    /** Dev only. */
    hidden: () => Object.fromEntries(Object.entries(rooms).map(([name, items]) => [name, `${items.filter(item => item.hidden).length}/${items.length}`])),
  };
  return culling;
}
