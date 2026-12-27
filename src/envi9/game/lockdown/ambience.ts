import type { RoomStyle } from "./level";
import type { SurfaceName } from "./surfaces";

/** The quiet background of each kind of room: a hum, a breath of air and one small sound that comes and goes. */
export type Murmur = "drip" | "tick" | "beep" | "steam" | "creak" | "organ" | "buzz" | "clank";
export type Ambience = { hum: number; humLevel: number; air: number; airLevel: number; murmur: Murmur; every: number };
export const AMBIENCE: Record<RoomStyle, Ambience> = {
  ward: { hum: 60, humLevel: .010, air: 420, airLevel: .010, murmur: "creak", every: 9 },
  clinic: { hum: 120, humLevel: .008, air: 1500, airLevel: .006, murmur: "beep", every: 3.2 },
  holding: { hum: 50, humLevel: .016, air: 260, airLevel: .012, murmur: "buzz", every: 6 },
  records: { hum: 60, humLevel: .005, air: 700, airLevel: .006, murmur: "tick", every: 1 },
  vault: { hum: 48, humLevel: .017, air: 240, airLevel: .009, murmur: "tick", every: 2 },
  gallery: { hum: 60, humLevel: .008, air: 340, airLevel: .014, murmur: "drip", every: 7 },
  works: { hum: 100, humLevel: .021, air: 520, airLevel: .011, murmur: "buzz", every: 4 },
  laundry: { hum: 82, humLevel: .016, air: 1900, airLevel: .012, murmur: "drip", every: 2.4 },
  rotunda: { hum: 55, humLevel: .006, air: 300, airLevel: .016, murmur: "creak", every: 11 },
  kitchen: { hum: 118, humLevel: .013, air: 900, airLevel: .007, murmur: "drip", every: 3.4 },
  security: { hum: 240, humLevel: .006, air: 2600, airLevel: .006, murmur: "beep", every: 4.6 },
  garage: { hum: 45, humLevel: .014, air: 230, airLevel: .017, murmur: "drip", every: 4.4 },
  storage: { hum: 60, humLevel: .004, air: 380, airLevel: .009, murmur: "creak", every: 7 },
  entrance: { hum: 60, humLevel: .006, air: 480, airLevel: .013, murmur: "tick", every: 1.4 },
  chapel: { hum: 98, humLevel: .008, air: 300, airLevel: .010, murmur: "organ", every: 8 },
  boiler: { hum: 66, humLevel: .026, air: 620, airLevel: .020, murmur: "steam", every: 5 },
};
/** How a sole sounds on each floor: pitch of the thud, brightness of the scuff, and how much of each. */
export type Tread = { thud: number; thudLevel: number; scuff: number; scuffLevel: number; ring?: number };
const HARD: Tread = { thud: 92, thudLevel: .8, scuff: 2600, scuffLevel: 1 };
export const TREADS: Partial<Record<SurfaceName, Tread>> = {
  checks: HARD, glazed: { ...HARD, scuff: 3400 }, marble: { ...HARD, thud: 84, scuff: 3000, scuffLevel: 1.15 },
  planks: { thud: 124, thudLevel: 1.35, scuff: 900, scuffLevel: .6 }, concrete: { thud: 70, thudLevel: .9, scuff: 1300, scuffLevel: .9 },
  grate: { thud: 104, thudLevel: .6, scuff: 3800, scuffLevel: .8, ring: 620 }, carpet: { thud: 62, thudLevel: .7, scuff: 420, scuffLevel: .5 },
};
export const treadOn = (floor: SurfaceName) => TREADS[floor] ?? HARD;
