import * as T from "three";
import type { Workshop } from "./meshWorkshop";

export function loadBookingFace() {
  const texture = new T.TextureLoader().load(new URL("./joker-booking-face.webp", import.meta.url).href);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

/** Project the supplied portrait onto a shallow relief that turns with the head. */
export function makeBookingFace(shop: Workshop, head: T.Group, art: T.Texture) {
  const portrait = shop.joint(head);
  portrait.position.set(0, .115, -.04);
  portrait.rotation.y = Math.PI;
  const backing = shop.parts(portrait);
  backing.add(shop.orb, shop.surface(0x2b392a, .89), [0, .088, -.043], [.133, .182, .111]);
  backing.add(shop.sleeve, shop.surface(0x938b76, .85), [0, -.134, -.013], [.053, .19, .052]);
  backing.build();

  const relief = shop.geometry(new T.PlaneGeometry(.446, .446, 26, 26));
  const vertices = relief.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const nose = .023 * Math.exp(-((x / .035) ** 2 + ((y + .044) / .046) ** 2));
    const curve = .166 - .082 * (x / .22) ** 2 - .022 * (y / .223) ** 2;
    vertices.setZ(i, curve + nose);
  }
  relief.computeVertexNormals();
  relief.computeBoundingSphere();
  const face = new T.Mesh(relief, shop.flat(0xffffff, { map: art, alphaTest: .34, toneMapped: false }));
  face.position.y = .077;
  portrait.add(face);
  return portrait;
}
