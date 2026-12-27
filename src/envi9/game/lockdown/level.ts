import { at, CELL, tileOf, type Point, type Tile } from "./space.ts";

/**
 * A level is data: a plan, named rooms, furniture, tasks, patrols, lighting and limits. `compile` turns it into the
 * tables that the rules, the 3D scene and the map all read, so a new level needs no engine change.
 */
export type Side = "n" | "e" | "s" | "w";
export type RoomStyle = "ward" | "clinic" | "holding" | "records" | "vault" | "gallery" | "works" | "laundry" | "rotunda" |
  "kitchen" | "security" | "garage" | "storage" | "entrance" | "chapel" | "boiler";
export type Wing = "north" | "middle" | "south" | "gallery";
export type RoomDef = { name: string; rect: readonly [x0: number, z0: number, x1: number, z1: number]; style: RoomStyle; wing: Wing; dark?: boolean; quiet?: boolean };
export type PropKind = "desk" | "locker" | "shelf" | "evidence" | "breaker" | "bed" | "cabinet" | "washer" | "stove" | "pew" | "crate" |
  "boiler" | "car" | "monitors" | "bench" | "altar" | "sink";
export type PropDef = readonly [kind: PropKind, x: number, z: number, side: Side];
export type TaskKind = "K" | "F" | "S" | "L" | "G" | "X" | "c";
export type Contract = "story" | "blackout";
/** A camera on the wall at `side` of a tile, sweeping by `sweep` radians each way. */
export type CameraDef = { at: Tile; side: Side; sweep: number; period: number };
export type LevelDef = {
  night: number; title: string; idea: string;
  map: MapDef;
  /** Main tasks in order. The garage is always last. */
  tasks: readonly ("K" | "F" | "S" | "G" | "X")[];
  /** Small changes to Batman's habits tonight; 1 leaves him as he is. */
  batman?: { pace?: number; sight?: number; notice?: number; hearing?: number; /** Chance of choosing the round nearer the Joker, 0 to 1. */ hunch?: number };
  /** Which symbol on the plan holds the cell key tonight. */
  keyAt: "K" | "R";
  cards: readonly Tile[];
  /** Batman picks one of these loops by the seed, and another each time he finishes one. */
  patrols: readonly (readonly Tile[])[];
  orderlies?: readonly (readonly Tile[])[];
  cameras?: readonly CameraDef[];
  /** Doorways that may close when Harley is freed. */
  shutters?: readonly Tile[];
  /** Rooms that stay dark until the relay is on. */
  dark?: readonly string[];
  /** Fixed limits; otherwise they are worked out from the shortest walk. */
  limits?: Record<Contract, number>;
};
export type MapDef = {
  plan: readonly string[];
  rooms: readonly RoomDef[];
  props: readonly PropDef[];
  /** Hinged doors, by doorway tile. */
  doors: readonly Tile[];
  /** Where the intercom sends Batman. */
  call: Tile;
  keyRooms: Partial<Record<"K" | "R", string>>;
  /** Fine placement of a stand inside its tile, in metres. */
  nudge?: Record<string, Tile>;
};

export type Task = Point & { kind: TaskKind; name: string; id: number; room: string };
export type Solid = { x: number; z: number; w: number; d: number; h: number };
export type Prop = Solid & { kind: PropKind; turn: number; room: number };
export type Door = Point & { id: number; tile: number; axis: "x" | "z" };
/** An area of open floor: a named room, or the few tiles of a doorway between rooms. */
export type Region = { name: string; style: RoomStyle; wing: Wing; tiles: number[]; doorway: boolean; dark: boolean; rect: readonly [number, number, number, number] };
export type Portal = { a: number; b: number; ax: number; az: number; bx: number; bz: number; tile: number };
export type Level = LevelDef & {
  plan: readonly string[]; width: number; height: number;
  stops: Task[]; start: Point; cell: Point; call: Point;
  regions: Region[]; regionAt: Int16Array; portals: Portal[];
  walls: Uint8Array; solids: Solid[]; near: Solid[][]; props: Prop[]; doors: Door[];
  cameraSpots: (Point & { base: number; yaw: number; sweep: number; period: number })[];
};

export const RELAY = "F";
const TASK_NAMES: Record<TaskKind, string> = {
  F: "Restore cell power", K: "Take the Cell 09 key", L: "Send a false call to West Ward", S: "Switch off the cameras",
  G: "Unlock Cell 09", X: "Escape with Harley", c: "Collect calling card",
};
/** Footprints, in metres: width along the wall, depth from it, height. */
export const PROP_SIZE: Record<PropKind, readonly [w: number, d: number, h: number]> = {
  desk: [1.34, .62, .72], locker: [1.75, .62, 2.06], shelf: [2.2, .5, 2.6], evidence: [1.57, .62, .96], breaker: [1.74, .24, 1.9],
  bed: [1.9, .72, .62], cabinet: [1.2, .5, 1.9], washer: [1.7, .7, 1.05], stove: [1.8, .66, .98], pew: [1.9, .5, .95], crate: [1.1, .8, .9],
  boiler: [1.8, .85, 2.3], car: [2.3, .95, 1.3], monitors: [1.9, .6, 1.5], bench: [1.7, .46, .5], altar: [1.7, .6, 1.05], sink: [1.2, .5, 1.0],
};
/** Low cover: solid, and tall enough to hide a crouching player only. */
export const COVER = { size: 2, height: 1.12 };
const STAND: Partial<Record<TaskKind, readonly [w: number, d: number, dz: number, h: number]>> = {
  K: [.88, .65, 0, .94], F: [.84, .77, 0, 1.1], L: [.72, .38, -.57, 1.3], c: [.7, .64, 0, .86], S: [1.2, .7, 0, 1.1],
};
const TURN: Record<Side, number> = { n: 0, e: -Math.PI / 2, s: Math.PI, w: Math.PI / 2 };
const STEP: Record<Side, Tile> = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };

export function compile(def: LevelDef): Level {
  const { plan, rooms, call, nudge = {} } = def.map;
  const width = plan[0].length, height = plan.length;
  const tileAt = (x: number, z: number) => plan[z]?.[x] ?? "#";
  const open = (x: number, z: number) => tileAt(x, z) !== "#";
  const walls = new Uint8Array(width * height);
  const regionAt = new Int16Array(width * height).fill(-1);
  const regions: Region[] = rooms.map(room => ({ ...room, tiles: [], doorway: false, dark: !!def.dark?.includes(room.name) }));
  for (let z = 0; z < height; z++) for (let x = 0; x < width; x++) {
    const id = z * width + x;
    if (!open(x, z)) { walls[id] = 1; continue; }
    if (tileAt(x, z) === "G") continue;
    const room = rooms.findIndex(({ rect: [x0, z0, x1, z1] }) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
    regionAt[id] = room;
    if (room >= 0) regions[room].tiles.push(id);
  }
  // Whatever is open but in no room is a doorway. Touching doorway tiles form one region.
  for (let id = 0; id < walls.length; id++) {
    if (walls[id] || regionAt[id] >= 0) continue;
    const x = id % width, z = (id - x) / width;
    const next = [id - 1, id + 1, id - width, id + width].map(n => regionAt[n]).filter(n => n >= 0);
    const owner = regions[next[0]] ?? regions[0];
    const doorway: Region = { name: owner.name, style: owner.style, wing: owner.wing, tiles: [], doorway: true, dark: false, rect: [x, z, x, z] };
    const queue = [id];
    regionAt[id] = regions.length;
    for (const tile of queue) {
      doorway.tiles.push(tile);
      if (plan[z][x] === "G") break;
      for (const n of [tile - 1, tile + 1, tile - width, tile + width]) {
        if (walls[n] || regionAt[n] !== -1 || tileAt(n % width, Math.floor(n / width)) === "G") continue;
        regionAt[n] = regions.length; queue.push(n);
      }
    }
    const xs = doorway.tiles.map(n => n % width), zs = doorway.tiles.map(n => Math.floor(n / width));
    doorway.rect = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    regions.push(doorway);
  }

  // Openings between regions, with neighbouring tile edges joined into one wide portal.
  const portals: Portal[] = [];
  for (const [dx, dz] of [[1, 0], [0, 1]]) {
    const lines = dx ? width : height, along = dx ? height : width;
    for (let line = 0; line < lines - 1; line++) {
      let last: Portal | null = null;
      for (let i = 0; i < along; i++) {
        const x = dx ? line : i, z = dx ? i : line;
        const a = regionAt[z * width + x], b = regionAt[(z + dz) * width + x + dx];
        if (a < 0 || b < 0 || a === b) { last = null; continue; }
        const px = (x + (dx ? .5 : -.5)) * CELL, pz = (z + (dz ? .5 : -.5)) * CELL;
        if (last && last.a === a && last.b === b) { last.bx = dx ? px : px + CELL; last.bz = dz ? pz : pz + CELL; continue; }
        last = { a, b, ax: px, az: pz, bx: dx ? px : px + CELL, bz: dz ? pz : pz + CELL, tile: regions[a].doorway ? z * width + x : (z + dz) * width + x + dx };
        portals.push(last);
      }
    }
  }

  const roomName = (x: number, z: number) => {
    const found = rooms.find(({ rect: [x0, z0, x1, z1] }) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
    return found?.name ?? regions[regionAt[z * width + x]]?.name ?? "";
  };
  const stops: Task[] = [], solids: Solid[] = [];
  let start = at(1, 1), cell = at(1, 1);
  plan.forEach((row, z) => [...row].forEach((symbol, x) => {
    if (symbol === "@") start = at(x, z);
    if (symbol === "H") cell = at(x, z);
    if (symbol === "o") solids.push({ ...at(x, z), w: COVER.size, d: COVER.size, h: COVER.height });
    const kind = symbol === "R" ? "K" : symbol as TaskKind;
    if (!TASK_NAMES[kind]) return;
    if ((symbol === "K" || symbol === "R") && symbol !== def.keyAt) return;
    if (symbol === "S" && !def.tasks.includes("S")) return;
    if (symbol === "c" && !def.cards.some(([cx, cz]) => cx === x && cz === z)) return;
    const [nx, nz] = nudge[`${x},${z}`] ?? [0, 0];
    // The gate is used from the hallway, just outside its collision tile.
    const point = { x: x * CELL + nx, z: z * CELL + nz + (kind === "G" ? .56 * CELL : 0) };
    stops.push({ ...point, kind, name: TASK_NAMES[kind], id: z * width + x, room: kind === "G" ? "Holding" : roomName(x, z) });
    const stand = STAND[kind];
    if (stand) solids.push({ x: point.x, z: point.z + stand[2], w: stand[0], d: stand[1], h: stand[3] });
  }));
  const props = def.map.props.map(([kind, x, z, side]): Prop => {
    const [w, d, h] = PROP_SIZE[kind], [sx, sz] = STEP[side];
    const reach = CELL / 2 - d / 2 - .03;
    return {
      kind, turn: TURN[side], x: x * CELL + sx * reach, z: z * CELL + sz * reach,
      w: sx ? d : w, d: sx ? w : d, h, room: regionAt[z * width + x],
    };
  });
  solids.push(...props);
  // Each tile lists the solids that reach into it, so collision never scans the whole map.
  const near: Solid[][] = Array.from({ length: walls.length }, () => []);
  for (const solid of solids) {
    const x0 = Math.floor((solid.x - solid.w / 2) / CELL + .5), x1 = Math.floor((solid.x + solid.w / 2) / CELL + .5);
    const z0 = Math.floor((solid.z - solid.d / 2) / CELL + .5), z1 = Math.floor((solid.z + solid.d / 2) / CELL + .5);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) near[z * width + x]?.push(solid);
  }
  const doors = def.map.doors.map(([x, z], id): Door => ({ ...at(x, z), id, tile: z * width + x, axis: open(x - 1, z) || open(x + 1, z) ? "z" : "x" }));
  // Unrotated, a camera looks north; one on the north wall looks south.
  const cameraSpots = (def.cameras ?? []).map(({ at: [x, z], side, sweep, period }) => {
    const [sx, sz] = STEP[side], base = Math.atan2(sx, sz);
    return { x: (x + sx * .4) * CELL, z: (z + sz * .4) * CELL, base, yaw: base, sweep, period };
  });
  return { ...def, cameraSpots, plan, width, height, stops, start, cell, call: at(call[0], call[1]), regions, regionAt, portals, walls, solids, near, props, doors };
}

/** The turn that puts a prop's back to the nearest wall: south first, then west, east and north. */
export function wallBeside(level: Pick<Level, "walls" | "width">, spot: Point) {
  const x = tileOf(spot.x), z = tileOf(spot.z), wall = (dx: number, dz: number) => level.walls[(z + dz) * level.width + x + dx];
  return wall(0, 1) ? 0 : wall(-1, 0) ? -Math.PI / 2 : wall(1, 0) ? Math.PI / 2 : Math.PI;
}
