/**
 * Measurements of the courtyard, shared by the scene and by scripts/bake-estate-light.mjs, so the baked light cannot drift
 * away from the building. Metres; the visitor walks from z 6 toward the far door. Plain numbers only: Node reads this file.
 */
export const YARD = {
  /** Inner faces of the long walls, and their height */
  wallX: 10.35, wallHeight: 8.4, wallNear: 15, wallFar: -61,
  /** Floor plate */
  floorNear: 15.5, floorFar: -71.5,
  /** Far building: middle of its wall, and the plane its doorway stands in */
  endZ: -62, frontZ: -57.65,
};
export const PILLARS = { x: 9.1, first: 9, step: 7, count: 10, width: .85, depth: .95, height: 5.7, baseWidth: 1.35, baseDepth: 1.45, baseHeight: .56 };
export const pillarZ = (index: number) => PILLARS.first - index * PILLARS.step;
/** One lantern hangs on the inner side of every pillar. */
export const LANTERN = { x: 8.27, y: 3.35 };
/** Half the span of an arch and its height at that point, from foot to crown. */
export const ARCH: [number, number][] = [[-9.1, 5.5], [-8.2, 7.1], [-5, 9.1], [0, 11.7], [5, 9.1], [8.2, 7.1], [9.1, 5.5]];
/** Direction toward the moon: ahead of the visitor, to the right, 33 degrees up. Sky, shadows and beams all use it. */
export const MOON: [number, number, number] = [.42, .545, -.727];
/** Bays of the right wall whose window stands open to the moon, as pillar numbers: the window is between this one and the next. */
export const OPEN_BAYS = [0, 2, 4];
export const WINDOW = { bottom: 1.75, height: 5, width: 2.9 };
/** Baked pictures keep the square root of the lantern light, divided by this. */
export const BAKED_LIGHT = .3;
