import * as T from "three";
import type { Level } from "./level";
import type { Workshop } from "./meshWorkshop";
import { hangsAcross } from "./nav";
import { CELL } from "./space";
import type { Run } from "./state";

const LEAF = { width: 1.16, height: 3.12 };
/** One leaf, drawn from its hinge towards +x. The ribbed glass lets light through but no detail. */
function leaf(shop: Workshop, parent: T.Object3D) {
  const wood = shop.surface(0x4a3341, .82), panel = shop.surface(0x5d4350, .8), brass = shop.surface(0x9c744a, .5, .25), glass = shop.surface(0x7fa097, .35, 0, .25);
  const w = LEAF.width, h = LEAF.height, parts = shop.parts(parent);
  parts.add(shop.cube, wood, [w / 2, h / 2, 0], [w, h, .07]);
  for (const side of [-1, 1]) {
    const z = side * .038;
    parts.add(shop.cube, panel, [w / 2, .62, z], [w - .26, .82, .02]);
    parts.add(shop.cube, brass, [w / 2, .13, z], [w - .1, .2, .014]);
    parts.add(shop.cube, panel, [w / 2, 2.06, z], [w - .3, 1.34, .02]);
    parts.add(shop.cube, glass, [w / 2, 2.06, z + side * .008], [w - .46, 1.18, .014]);
    for (const x of [-.18, 0, .18]) parts.add(shop.cube, wood, [w / 2 + x, 2.06, z + side * .016], [.025, 1.18, .014]);
    parts.add(shop.cube, brass, [w - .12, 1.2, z + side * .012], [.09, .36, .02]);
    parts.link(shop.barrel, brass, [w - .12, 1.08, z + side * .055], [w - .12, 1.32, z + side * .055], .018);
  }
  for (const y of [.35, 1.55, 2.75]) parts.add(shop.barrel, brass, [0, y, 0], [.05, .16, .05]);
  parts.build();
}
function shutter(shop: Workshop, parent: T.Object3D) {
  const steel = shop.surface(0x6b7672, .6, .2), dark = shop.surface(0x2b3436, .7), stripe = shop.surface(0xd9a441, .6, 0, .35);
  const parts = shop.parts(parent);
  parts.add(shop.cube, dark, [0, 1.58, 0], [2.36, 3.16, .06]);
  for (let i = 0; i < 12; i++) parts.add(shop.cube, steel, [0, .34 + i * .25, 0], [2.34, .17, .1]);
  parts.add(shop.cube, stripe, [0, .12, 0], [2.36, .2, .13]);
  for (let i = -3; i <= 3; i++) parts.add(shop.cube, dark, [i * .34, .12, 0], [.12, .205, .134], [0, 0, .5]);
  parts.build();
}

/** Hinged doors, and the shutters that fall on the last night. Only drawing: the rules decide what is open. */
export function createDoorways(shop: Workshop, scene: T.Object3D, level: Level) {
  const place = (tile: number) => {
    const root = shop.joint(scene, [tile % level.width * CELL, 0, Math.floor(tile / level.width) * CELL]);
    root.rotation.y = hangsAcross(level, tile) ? 0 : Math.PI / 2;
    return root;
  };
  // Every leaf and every shutter shares one model.
  const copies = (build: (shop: Workshop, parent: T.Object3D) => void) => {
    const model = new T.Group();
    build(shop, model);
    return (parent: T.Object3D) => { parent.add(model.clone(true)); };
  };
  const hang = level.doors.length ? copies(leaf) : null, roll = level.shutters?.length ? copies(shutter) : null;
  const doors = level.doors.map(door => {
    const root = place(door.tile);
    const hinges = [-1, 1].map(side => {
      const hinge = shop.joint(root, [side * 1.17, 0, 0]);
      hinge.rotation.y = side < 0 ? 0 : Math.PI;
      hang!(hinge);
      return hinge;
    });
    return { root, hinges, region: level.regionAt[door.tile] };
  });
  const shutters = (level.shutters ?? []).map(([x, z]) => {
    const tile = z * level.width + x, root = place(tile), slab = shop.joint(root);
    roll!(slab);
    slab.position.y = LEAF.height;
    return { root, slab, tile, region: level.regionAt[tile] };
  });
  return {
    draw(run: Run, visible: ReadonlySet<number>, dt: number, reduced: boolean) {
      doors.forEach(({ root, hinges, region }, i) => {
        root.visible = visible.has(region);
        if (!root.visible) return;
        // Ease at both ends, so the leaves settle against the wall.
        const swing = T.MathUtils.smoothstep(run.doors[i].swing, 0, 1) * 1.54;
        hinges[0].rotation.y = -swing; hinges[1].rotation.y = Math.PI + swing;
      });
      for (const { root, slab, tile, region } of shutters) {
        const down = run.sealed.has(tile);
        const goal = down ? 0 : LEAF.height + .1;
        slab.position.y = reduced || !down ? goal : Math.max(goal, slab.position.y - dt * 4.2);
        root.visible = down && visible.has(region);
      }
    },
  };
}
