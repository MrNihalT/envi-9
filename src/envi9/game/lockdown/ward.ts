import * as T from "three";
import type { Level } from "./level";
import { CELL } from "./space";
import type { Run } from "./model";
import type { Vec, Workshop } from "./meshWorkshop";

const steel = 0x485454;
const moss = 0x455851;
const brass = 0x9b7848;
const iron = 0x1e272d;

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

export function createCellGate(shop: Workshop, parent: T.Object3D, level: Level) {
  const task = level.stops.find(stop => stop.kind === "G")!;
  const x = task.x, z = Math.floor(task.id / level.width) * CELL;
  const still = shop.joint(parent);
  gateArch(shop, still, x, z + .11);
  const gate = shop.joint(still, [x, 0, z]);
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
    root: still,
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
  const bevel = shop.surface(0xffd680, .38, .23, .22);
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

/** The fuse cabinet that feeds the cell gate and the dark wings. */
export function createRelay(shop: Workshop, parent: T.Object3D) {
  const root = shop.joint(parent), dark = shop.surface(0x141823), green = shop.surface(0x59766b), gold = shop.surface(0x9c744a, .5, .2);
  const lit = shop.surface(0xecba73, .5, 0, 1.6);
  const body = shop.parts(root);
  body.add(shop.rounded, dark, [0, .52, 0], [.84, 1.04, .77]);
  body.add(shop.rounded, green, [0, .99, .05], [.83, .18, .70], [.23, 0, 0]);
  body.add(shop.cube, lit, [0, 1.1, .17], [.42, .05, .22], [.23, 0, 0]);
  for (const x of [-.22, .22]) body.add(shop.barrel, gold, [x, 1.16, -.14], [.07, .17, .07]);
  for (const x of [-.3, 0, .3]) body.add(shop.rounded, gold, [x, .6, .39], [.2, .5, .03]);
  body.build();
  const lever = shop.joint(root, [.3, 1.05, .1]);
  const arm = shop.parts(lever);
  arm.link(shop.barrel, gold, [0, 0, 0], [0, .3, 0], .025);
  arm.add(shop.orb, shop.surface(0xb0473f, .5), [0, .33, 0], [.06, .06, .06]);
  arm.build();
  return { draw(on: boolean) { lever.rotation.x = on ? 1.0 : -.6; } };
}
/** The master switch for the cameras in the Security Office. */
export function createConsole(shop: Workshop, parent: T.Object3D) {
  const root = shop.joint(parent), dark = shop.surface(0x1d2731), blue = shop.surface(0x3c546d), screen = shop.surface(0x9ccaff, .4, 0, 1.5);
  const body = shop.parts(root);
  body.add(shop.rounded, blue, [0, .45, 0], [1.2, .9, .68]);
  body.add(shop.rounded, dark, [0, .95, .05], [1.16, .12, .6], [.3, 0, 0]);
  body.add(shop.rounded, dark, [0, 1.3, -.2], [.98, .56, .1]);
  body.add(shop.cube, screen, [0, 1.3, -.145], [.86, .44, .01]);
  for (let i = 0; i < 5; i++) body.add(shop.bead, i % 2 ? screen : shop.surface(0xd98452, .4, 0, 1.2), [-.4 + i * .2, 1.01, .16], [.035, .02, .035]);
  body.build();
  const on = shop.flat(0xff8d7a), off = shop.flat(0xb4f0a0);
  const lamp = new T.Mesh(shop.bead, on);
  lamp.scale.set(.05, .05, .05); lamp.position.set(.42, 1.64, -.2); root.add(lamp);
  return { draw(done: boolean) { lamp.material = done ? off : on; } };
}
/** A camera on a bracket. The head turns; its light is green while it is off, red when it has seen someone. */
export function createCamera(shop: Workshop, parent: T.Object3D) {
  const root = shop.joint(parent), dark = shop.surface(0x20272f, .6, .2), pale = shop.surface(0x8b979c, .5, .2), glass = shop.surface(0x101820, .2, .3);
  const mount = shop.parts(root);
  mount.add(shop.rounded, dark, [0, .05, .26], [.2, .28, .06]);
  mount.link(shop.barrel, dark, [0, .05, .25], [0, 0, 0], .03);
  mount.build();
  const head = shop.joint(root);
  head.rotation.order = "YXZ";
  const body = shop.parts(head);
  body.add(shop.rounded, pale, [0, 0, -.06], [.17, .15, .36]);
  body.add(shop.rounded, dark, [0, .085, -.09], [.2, .025, .42]);
  body.link(shop.barrel, glass, [0, 0, -.23], [0, 0, -.29], .058);
  body.build();
  const lights = { calm: shop.flat(0x7cc9ff), seen: shop.flat(0xff5b4a), off: shop.flat(0x3b4a45) };
  const lamp = new T.Mesh(shop.bead, lights.calm);
  lamp.scale.set(.022, .022, .022); lamp.position.set(.06, .04, -.245); head.add(lamp);
  return {
    root,
    draw(turn: number, state: keyof typeof lights) { head.rotation.set(-.38, turn, 0); lamp.material = lights[state]; },
  };
}
/** The garage shutter: it glows green once both are allowed through. */
export function createExit(shop: Workshop, parent: T.Object3D, turn: number) {
  const root = shop.joint(parent, [Math.sin(turn) * .6, 0, Math.cos(turn) * .6]), frame = shop.surface(0x8ce7d3, .5, 0, 1.3), slab = shop.surface(0x354d52, .8, .1), rib = shop.surface(0x27393d, .8, .1);
  root.rotation.y = turn;
  const body = shop.parts(root);
  for (const x of [-.84, .84]) body.add(shop.cube, frame, [x, 1.27, .52], [.125, 2.54, .15]);
  body.add(shop.cube, frame, [0, 2.55, .52], [1.77, .14, .15]);
  body.add(shop.cube, slab, [0, 1.25, .63], [1.51, 2.49, .12]);
  for (let i = 0; i < 7; i++) body.add(shop.cube, rib, [0, .25 + i * .34, .56], [1.5, .05, .03]);
  body.build();
}
export function createCard(shop: Workshop, parent: T.Object3D) {
  const root = shop.joint(parent), dark = shop.surface(0x232a33), gold = shop.surface(0x9c744a, .5, .2);
  const stand = shop.parts(root);
  stand.add(shop.rounded, dark, [0, .43, 0], [.61, .85, .62]);
  stand.add(shop.rounded, gold, [0, .86, 0], [.70, .075, .64]);
  stand.build();
  const card = shop.joint(root, [0, 1.16, 0]);
  const face = shop.parts(card);
  face.add(shop.cube, shop.surface(0xf3c9ff, .6, 0, .9), [0, 0, 0], [.29, .43, .03]);
  for (const side of [-1, 1]) face.add(shop.cube, shop.surface(0x5f3979), [0, 0, side * .017], [.13, .13, .01], [0, 0, Math.PI / 4]);
  face.build();
  return { draw(time: number, reduced: boolean, taken: boolean) {
    card.visible = !taken;
    card.rotation.set(0, reduced ? 0 : time * .9, -.21);
  } };
}
