import * as T from "three";
import { CELL, falseCall, type Run } from "./model";
import type { Vec, Workshop } from "./meshWorkshop";

type Place = (x: number, y: number, z: number, width: number, height: number, depth: number, color: number) => void;
type Glow = (x: number, z: number, color: number, size: number) => void;
const steel = 0x485454;
const rivet = 0x736f64;
const moss = 0x455851;
const shadow = 0x272e34;
const brass = 0x9b7848;
const iron = 0x1e272d;
const paint = 0x9c9a76;

/** Wall fixtures sit behind the collision footprint or against the outside of the walking lanes. */
export function dressWard(place: Place, glow: Glow) {
  const x = 7 * CELL;
  // Holding reaches the occupied cell through two stone ribs and an emergency-light alcove.
  for (const zIndex of [3.0, 4.54, 5.7]) {
    const z = zIndex * CELL;
    for (const side of [-1, 1]) {
      place(x + side * 1.21, 1.18, z, .18, 2.34, .33, moss);
      place(x + side * 1.145, 2.04, z, .29, .15, .43, steel);
      place(x + side * 1.13, .13, z, .32, .26, .49, iron);
      place(x + side * 1.30, .22, z, .05, .06, .53, brass);
    }
    for (let i = 0; i < 6; i++) {
      place(x - .75 + i * .30, .015, z + .18, .135, .02, .42, i % 2 ? iron : paint);
    }
  }
  const hallWall = 6.5 * CELL;
  for (const zIndex of [5, 7, 8]) {
    const z = zIndex * CELL;
    place(hallWall + .063, 1.97, z, .114, 1.44, 1.28, iron);
    place(hallWall + .119, 1.97, z, .027, 1.33, 1.13, steel);
    place(hallWall + .140, 1.97, z, .029, 1.14, .986, shadow);
    for (const i of [-2, -1, 0, 1, 2]) place(hallWall + .17, 1.97, z + i * .181, .052, 1.08, .054, iron);
    for (const y of [1.49, 2.45]) place(hallWall + .205, y, z, .04, .067, 1.04, rivet);
    for (const sign of [-1, 1]) place(hallWall + .174, 2.21, z + sign * .45, .046, .032, .032, brass);
  }

  // Rails, service conduit and ventilation boxes run along the upper walls.
  for (const side of [-1, 1]) {
    for (const zIndex of [5, 6, 7, 8, 9, 10, 11, 12]) {
      const z = zIndex * CELL;
      const wall = x + side * 1.24;
      for (const layer of [0, 1]) {
        const sy = 2.96 + layer * .14;
        place(wall, sy, z, .087, .085, CELL, layer === 0 ? moss : steel);
        place(wall, sy, z - .72, .145, .146, .106, iron);
      }
      if (zIndex % 2 === 0) {
        place(wall, 2.83, z + .22, .12, .28, .29, 0x3c4946);
        place(wall - side * .071, 2.82, z + .22, .021, .18, .20, shadow);
      }
    }
  }
  const north = .5 * CELL;
  place(x, .48, north + .49, 1.81, .19, .73, shadow);
  place(x, .594, north + .49, 1.75, .11, .71, moss);
  place(x - .53, .68, north + .43, .55, .064, .53, 0x797576);
  place(x + .26, .655, north + .51, .68, .026, .57, 0x5d6556);
  for (const side of [-1, 1]) {
    place(x + side * .76, .24, north + .49, .13, .48, .62, iron);
    place(x + side * .265, .26, north + .50, .054, .52, .62, shadow);
  }
  // Restraint rings and a small barred window can be seen beyond the gate.
  place(x, 2.377, north + .048, 1.78, .992, .087, iron);
  place(x, 2.37, north + .097, 1.62, .83, .022, 0x536c71);
  for (let i = 0; i < 9; i++) {
    const px = x + (i - 4) * .177;
    place(px, 2.37, north + .138, .038, .84, .034, shadow);
    place(px + .019, 2.37, north + .157, .013, .80, .018, steel);
  }
  for (const y of [2.12, 2.62]) place(x, y, north + .175, 1.68, .044, .045, moss);
  for (const side of [-1, 1]) {
    const px = x + side * 1.75;
    place(px, 1.37, north + .073, .31, .58, .13, steel);
    for (const y of [.87, 1.22, 1.47]) place(px, y, north + .15, .095, .15, .063, shadow);
    place(px, 1.501, north + .176, .075, .065, .052, brass);
  }
  glow(x, 1.45 * CELL, 0x4baab0, 4.4);
  glow(x, 3.75 * CELL, 0x884e7a, 3.8);

  // A separate red call light gives the decoy destination its own visual signature.
  place(falseCall.x - .81, 2.35, falseCall.z - .92, .43, .51, .31, iron);
  place(falseCall.x - .81, 2.36, falseCall.z - .73, .31, .36, .11, 0x914c54);
  for (const lower of [-.12, .12]) place(falseCall.x - .81, 2.35 + lower, falseCall.z - .66, .34, .035, .07, steel);
  glow(falseCall.x, falseCall.z, 0x764953, 4.3);

  // Floor drains, chipped metal and a garaged exit sign break up the repeated tiles.
  for (const [wx, wz] of [[x - .77, 4.64 * CELL], [x + .73, 7.85 * CELL], [12.2 * CELL, 4.62 * CELL], [2 * CELL, 13 * CELL]]) {
    place(wx, .02, wz, .46, .024, .40, iron);
    for (let i = 0; i < 6; i++) place(wx + (i - 2.5) * .064, .034, wz, .025, .012, .36, steel);
  }
  place(1.5 * CELL, 2.25, 13.48 * CELL, 2.32, .20, .08, shadow);
  for (const width of [-.78, .78]) {
    place(CELL + width, .41, 13.23 * CELL, .13, .12, .20, brass);
    place(CELL + width, .29, 13.23 * CELL, .17, .12, .22, steel);
  }
}

function gateArch(shop: Workshop, parent: T.Object3D, x: number, z: number) {
  const group = shop.joint(parent, [x, 0, z]);
  const limestone = shop.surface(0x6a7060, .90);
  const shade = shop.surface(0x3b4743, .91);
  const ledge = shop.parts(group);
  const stoneCount = 13;
  for (let i = 0; i < stoneCount; i++) {
    const a = i * Math.PI / stoneCount + .013;
    const b = (i + 1) * Math.PI / stoneCount - .013;
    const inner = 1.05;
    const outer = i === 6 ? 1.275 : 1.223;
    ledge.panel([
      [Math.cos(a) * inner, 2.18 + Math.sin(a) * .77],
      [Math.cos(a) * outer, 2.18 + Math.sin(a) * .97],
      [Math.cos(b) * outer, 2.18 + Math.sin(b) * .97],
      [Math.cos(b) * inner, 2.18 + Math.sin(b) * .77],
    ], i % 4 ? limestone : shade, [0, 0, -.19], .38, .011);
  }
  for (const side of [-1, 1]) {
    ledge.add(shop.rounded, shade, [side * 1.18, 1.09, 0], [.17, 2.18, .40]);
    for (let i = 0; i < 3; i++) {
      ledge.add(shop.rounded, limestone, [side * 1.162, .41 + i * .68, .196], [.19, .62, .072]);
    }
  }
  ledge.build();
}

export function createCellGate(shop: Workshop, parent: T.Object3D) {
  const x = 7 * CELL;
  gateArch(shop, parent, x, 3.0 * CELL + .11);
  gateArch(shop, parent, x, 5.71 * CELL);
  const gate = shop.joint(parent, [x, 0, 3.0 * CELL]);
  const ironFinish = shop.surface(iron, .67, .15);
  const highlight = shop.surface(steel, .63, .17);
  const brassFinish = shop.surface(brass, .52, .27);
  const cross = shop.parts(gate);
  for (const y of [.20, 1.17, 2.21, 2.68]) {
    cross.add(shop.rounded, ironFinish, [0, y, .01], [2.35, .118, .123]);
    cross.add(shop.rounded, highlight, [0, y + .027, .081], [2.35, .037, .017]);
    for (const x of [-1.09, -.86, -.63, -.40, -.17, .06, .29, .52, .75, .98]) {
      cross.add(shop.bead, brassFinish, [x, y, .09], [.018, .018, .012]);
    }
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * .211;
    cross.add(shop.barrel, highlight, [x, 1.39, .006], [.039, 2.72, .046]);
    cross.add(shop.rounded, brassFinish, [x, .31, .006], [.086, .101, .101]);
  }
  cross.add(shop.rounded, highlight, [.71, 1.14, .095], [.27, .39, .10]);
  cross.add(shop.rounded, ironFinish, [.71, 1.14, .155], [.216, .32, .025]);
  cross.add(shop.ring, brassFinish, [.71, 1.177, .174], [.055, .055, .055]);
  cross.add(shop.rounded, brassFinish, [.71, 1.117, .175], [.034, .066, .019]);
  const locked = shop.flat(0xe69a66);
  const open = shop.flat(0xbfe195);
  const indicator = new T.Mesh(shop.bead, locked);
  indicator.scale.set(.032, .013, .014);
  indicator.position.set(.71, 1.281, .171);
  gate.add(indicator);
  cross.build();
  return {
    draw(unlocked: boolean, dt: number, reduced: boolean) {
      gate.position.y = T.MathUtils.lerp(gate.position.y, unlocked ? 3.12 : 0, reduced ? 1 : 1 - Math.exp(-6.2 * dt));
      indicator.material = unlocked ? open : locked;
    },
  };
}

export function createKey(shop: Workshop, parent: T.Object3D) {
  const display = shop.joint(parent);
  const key = shop.joint(display, [0, 1.24, .055]);
  const ironFinish = shop.surface(iron, .73);
  const green = shop.surface(0x526052, .79);
  const velvet = shop.surface(0x59364e, .85);
  const gold = shop.surface(0xd7ae65, .36, .27);
  const bevel = shop.surface(0xffd680, .38, .23, { emissive: 0x6f3c11, emissiveIntensity: .54 });
  const board = shop.parts(display);
  board.add(shop.rounded, green, [0, .432, 0], [.69, .864, .65]);
  board.add(shop.rounded, ironFinish, [0, .82, .00], [.88, .17, .65]);
  board.add(shop.rounded, gold, [0, .913, .00], [.77, .035, .58]);
  board.add(shop.rounded, velvet, [0, .939, .015], [.69, .043, .48]);
  for (const x of [-.27, .27]) {
    board.add(shop.rounded, gold, [x, .872, .336], [.035, .026, .015]);
    board.add(shop.bead, gold, [x, .931, .207], [.019, .009, .020]);
  }
  board.build();
  const blade = shop.parts(key);
  blade.add(shop.ring, bevel, [-.196, .014, 0], [.134, .119, .21]);
  blade.add(shop.rounded, gold, [.044, -.010, 0], [.298, .059, .033]);
  blade.add(shop.rounded, bevel, [.063, .014, .017], [.273, .017, .016]);
  blade.add(shop.rounded, gold, [.194, -.049, .0], [.039, .099, .030]);
  blade.add(shop.rounded, gold, [.128, -.043, .0], [.042, .081, .032]);
  blade.add(shop.rounded, bevel, [.068, -.034, 0], [.026, .055, .032]);
  blade.add(shop.rounded, gold, [-.098, -.006, 0], [.052, .082, .044]);
  blade.build();
  return { draw(time: number, reduced: boolean, collected: boolean) {
    key.visible = !collected;
    key.rotation.set(.16, reduced ? -.16 : Math.sin(time * 1.25) * .48, -.23);
    key.position.y = 1.19 + (reduced ? 0 : Math.sin(time * 1.85) * .045);
  } };
}

export function createIntercom(shop: Workshop, parent: T.Object3D) {
  const housing = shop.joint(parent, [0, 0, -.57]);
  const dark = shop.surface(iron, .70);
  const green = shop.surface(moss, .77, .18);
  const brassFinish = shop.surface(brass, .64, .19);
  const grille = shop.surface(steel, .73);
  const warm = shop.flat(0xffc58a);
  const greenLight = shop.flat(0xccefa3);
  const plate = shop.parts(housing);
  plate.add(shop.rounded, dark, [0, .050, 0], [.56, .10, .48]);
  plate.add(shop.taper, grille, [0, .53, 0], [.107, .93, .11]);
  plate.add(shop.rounded, dark, [0, 1.09, 0], [.72, .52, .27]);
  plate.add(shop.rounded, green, [0, 1.09, .141], [.61, .44, .035]);
  plate.add(shop.rounded, dark, [-.159, 1.135, .163], [.229, .224, .024]);
  for (let i = 0; i < 7; i++) {
    plate.add(shop.rounded, grille, [-.158, 1.073 + i * .024, .181], [.205, .010, .022]);
  }
  plate.add(shop.rounded, brassFinish, [.160, 1.086, .173], [.112, .172, .055]);
  plate.link(shop.barrel, brassFinish, [.160, 1.061, .204], [.160, 1.151, .265], .017);
  plate.add(shop.bead, grille, [.160, 1.151, .265], [.034, .025, .027]);
  for (const x of [-.235, .235]) for (const y of [.91, 1.29]) {
    plate.add(shop.bead, brassFinish, [x, y, .173], [.013, .013, .010]);
  }
  const pipe: Vec[] = [[.10, .02, .044], [.13, .41, .026], [.13, .84, .012], [.202, .91, .042]];
  plate.line(dark, pipe, .051);
  plate.build();
  const lamp = new T.Mesh(shop.bead, warm);
  lamp.scale.set(.042, .015, .013);
  lamp.position.set(.160, 1.24, .189);
  housing.add(lamp);
  return { draw(run: Run) {
    lamp.material = run.tricked ? greenLight : warm;
  } };
}
