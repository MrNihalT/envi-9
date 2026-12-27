import * as T from "three";
import { COVER, wallBeside, type Level, type PropKind, type Region, type RoomStyle } from "./level";
import { CEILING as H, RoomBuilder, roomMaterial, type Lamp } from "./masonry";
import { CELL, nextRandom } from "./space";
import { paintSurfaces, type SignText, type SurfaceName } from "./surfaces";

const BLACK = 0x141823, BRASS = 0x9c744a, STEEL = 0x485454, IRON = 0x1e272d, WOOD = 0x664354, RIVET = 0x736f64, SHADOW = 0x272e34;
export const GLOW = { purple: 0xb364dc, gold: 0xecba73, cyan: 0x8ce7d3, red: 0xff8d7a, white: 0xe8f1e4, green: 0xb4f0a0, amber: 0xffb469, blue: 0x9ccaff };

type Look = {
  floor: SurfaceName; floorTint: number; wall: SurfaceName; wallTint: number; ceiling: number;
  dado: number; rail: number; accent: string; lamp: number; power: number; fixture: "strip" | "pendant" | "cage"; every: number; flicker?: number; code: string;
};
/** What makes each kind of room recognisable without its sign: floor, wall, colour of light and type of lamp. */
export const LOOKS: Record<RoomStyle, Look> = {
  ward: { floor: "checks", floorTint: 0x9fb0a4, wall: "masonry", wallTint: 0xb2a68c, ceiling: 0x515657, dado: 0x39534e, rail: BRASS, accent: "#e8a49a", lamp: 0xffb9a0, power: 1.5, fixture: "strip", every: 3, code: "PATIENTS" },
  clinic: { floor: "glazed", floorTint: 0xc3d6cf, wall: "glazed", wallTint: 0xb9cfc6, ceiling: 0x6a7371, dado: 0x6f9a90, rail: 0xb9c7c0, accent: "#a5f0dc", lamp: 0xc4ffee, power: 2, fixture: "strip", every: 2, flicker: .5, code: "TREATMENT" },
  holding: { floor: "concrete", floorTint: 0x8f8b9a, wall: "masonry", wallTint: 0x9cb9a8, ceiling: 0x4c5052, dado: 0x455851, rail: 0x7b6a52, accent: "#ed96d9", lamp: 0xe48fd0, power: 1.9, fixture: "cage", every: 2, code: "CELL 09 / RESTRICTED" },
  records: { floor: "planks", floorTint: 0xa88aa0, wall: "masonry", wallTint: 0xa19cb9, ceiling: 0x4d4b57, dado: 0x463c52, rail: BRASS, accent: "#e79cfa", lamp: 0xd9a2ff, power: 1.9, fixture: "pendant", every: 3, code: "CASE FILES" },
  vault: { floor: "marble", floorTint: 0xb6aa98, wall: "brick", wallTint: 0xa99a82, ceiling: 0x4e4a45, dado: 0x4a4236, rail: 0xc79b52, accent: "#f9d79a", lamp: 0xffd58c, power: 2.1, fixture: "pendant", every: 3, code: "EVIDENCE" },
  gallery: { floor: "checks", floorTint: 0x9cb9a8, wall: "masonry", wallTint: 0x9cb9a8, ceiling: 0x515657, dado: 0x39534e, rail: BRASS, accent: "#9ceecc", lamp: 0x8ff0d6, power: 1.75, fixture: "strip", every: 3, code: "MAIN CORRIDOR" },
  works: { floor: "grate", floorTint: 0xb9a37c, wall: "brick", wallTint: 0xb0a07e, ceiling: 0x4a4a42, dado: 0x4d4b3a, rail: 0x867459, accent: "#eccc87", lamp: 0xffb65c, power: 2, fixture: "cage", every: 3, flicker: .6, code: "AUXILIARY POWER" },
  laundry: { floor: "glazed", floorTint: 0x9fb8c6, wall: "glazed", wallTint: 0xa4bdc9, ceiling: 0x5a646a, dado: 0x4d7488, rail: 0xb5c3c8, accent: "#a9dcf5", lamp: 0xa6dcff, power: 1.9, fixture: "strip", every: 3, code: "LINEN / STEAM" },
  rotunda: { floor: "marble", floorTint: 0xc2c4b4, wall: "masonry", wallTint: 0xaab3a4, ceiling: 0x565d5c, dado: 0x34504b, rail: 0xc09a58, accent: "#d7ef92", lamp: 0xd9ffb8, power: 1.9, fixture: "pendant", every: 2, code: "CENTRAL HALL" },
  kitchen: { floor: "checks", floorTint: 0xd0b79c, wall: "glazed", wallTint: 0xcdbb9d, ceiling: 0x65605a, dado: 0x8c4f42, rail: 0xc3c8c2, accent: "#ffbe9e", lamp: 0xffd9a8, power: 2, fixture: "strip", every: 3, code: "STAFF ONLY" },
  security: { floor: "carpet", floorTint: 0x5f7690, wall: "masonry", wallTint: 0x8ea2b8, ceiling: 0x474f59, dado: 0x2e4157, rail: 0x7f93a6, accent: "#9cc9ff", lamp: 0x8fc0ff, power: 1.9, fixture: "strip", every: 3, code: "CAMERA CONTROL" },
  garage: { floor: "concrete", floorTint: 0x8d9a90, wall: "brick", wallTint: 0x8f9d90, ceiling: 0x424a48, dado: 0x29423a, rail: 0xc39a45, accent: "#89ebc4", lamp: 0x9dffd2, power: 1.8, fixture: "cage", every: 3, code: "EXIT / BOTH REQUIRED" },
  storage: { floor: "planks", floorTint: 0x9c8567, wall: "brick", wallTint: 0xa38f72, ceiling: 0x4a443d, dado: 0x55452f, rail: 0x7d6242, accent: "#e5c08a", lamp: 0xffcb8f, power: 1.6, fixture: "pendant", every: 3, flicker: .5, code: "SUPPLIES" },
  entrance: { floor: "marble", floorTint: 0xb0a7b0, wall: "masonry", wallTint: 0xa9a0ad, ceiling: 0x53515a, dado: 0x4a2f42, rail: 0xc09a58, accent: "#f0b6cf", lamp: 0xffc3d3, power: 1.8, fixture: "pendant", every: 2, code: "VISITORS" },
  chapel: { floor: "planks", floorTint: 0x7c6156, wall: "masonry", wallTint: 0xa99cb6, ceiling: 0x3f3a49, dado: 0x4b3347, rail: 0xb98f4c, accent: "#e3b8ff", lamp: 0xc79bff, power: 1.6, fixture: "pendant", every: 3, code: "QUIET PLEASE" },
  boiler: { floor: "grate", floorTint: 0x9c7a66, wall: "brick", wallTint: 0x9d7b69, ceiling: 0x40332f, dado: 0x4b2d26, rail: 0x8c5b3a, accent: "#ff9d78", lamp: 0xff8a52, power: 2.1, fixture: "cage", every: 3, flicker: .5, code: "HOT SURFACES" },
};
const WING_LINES = { north: 0xb68cbb, middle: 0xc79b58, south: 0x7fb08a, gallery: 0x6c9074 } as const;
const BINDERS = [0x74646e, 0x5a686d, 0x9a786d, 0x817d65, 0x665878];

/** Furniture, drawn in its own frame: the wall is behind (-z) and the room in front (+z). */
const PROPS: Record<PropKind, (b: RoomBuilder, w: number, d: number, rand: () => number) => void> = {
  desk(b, w, d, rand) {
    b.box(0, .33, 0, w - .08, .66, d - .05, WOOD); b.box(0, .68, 0, w, .085, d, BRASS);
    for (const s of [-1, 1]) b.box(s * w * .37, .34, d / 2 - .01, .09, .69, .035, BLACK);
    b.box(-.3, .77, -.02, .34, .09, .25, BINDERS[Math.floor(rand() * 5)], { turn: .2 }); b.box(.34, .735, .04, .3, .02, .22, 0xd8cdb0, { turn: -.3 });
    b.box(.05, .84, -.16, .05, .24, .05, BLACK); b.box(.05, .98, -.1, .2, .08, .18, 0x3f6b52); b.box(.05, .935, -.1, .15, .015, .13, GLOW.gold, { glow: 2.2, skip: "" });
  },
  locker(b, w, d) {
    b.box(0, 1.03, 0, w, 2.06, d, 0x495650);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * w / 3;
      b.box(x, 1.05, d / 2, w / 3 - .05, 1.84, .03, 0x5b6a63);
      for (let k = 0; k < 3; k++) b.box(x, 1.62 + k * .08, d / 2 + .018, w / 3 - .22, .025, .012, BLACK);
      b.box(x + w / 9, 1.05, d / 2 + .03, .035, .16, .03, BRASS);
    }
  },
  shelf(b, w, d, rand) {
    b.box(0, 1.31, -d / 2 + .05, w, 2.54, .08, 0x292633);
    for (const s of [-1, 1]) b.box(s * (w / 2 - .04), 1.28, 0, .08, 2.52, d, 0x5e4d63);
    for (const y of [.32, .91, 1.5, 2.09]) {
      b.box(0, y, 0, w - .1, .07, d, 0x665569, { skip: "lrk" });
      for (let i = 0; i < 7; i++) {
        if (rand() < .16) continue;
        const h = .32 + rand() * .13;
        b.box((i - 3) * (w - .3) / 7, y + .035 + h / 2, .05, (w - .3) / 7 - .035, h, d * .6, BINDERS[Math.floor(rand() * 5)], { skip: "kb" });
      }
    }
    b.box(0, 2.57, 0, w + .04, .13, d + .03, 0x4a3a56);
  },
  evidence(b, w, d) {
    b.box(0, .47, 0, w - .1, .94, d - .08, 0x382e3b); b.box(0, .93, 0, w, .06, d, 0xc79b52);
    for (const s of [-1, 1]) b.box(s * w * .35, .49, d / 2 - .03, .1, .81, .035, BRASS);
    b.box(-.42, 1.04, 0, .3, .17, .24, 0x8a7c5a, { turn: .3 }); b.box(.1, 1.0, .05, .4, .1, .26, 0x5d3b45, { turn: -.2 }); b.box(.52, 1.09, -.04, .16, .26, .16, 0x3f5a63);
    b.box(0, 1.62, -d / 2 + .05, w * .8, .09, .1, BLACK); b.box(0, 1.565, -d / 2 + .06, w * .66, .02, .06, GLOW.gold, { glow: 2.4, skip: "" });
  },
  breaker(b, w, d) {
    b.box(0, 1.3, 0, w, 1.15, d - .04, 0x393a30); b.box(0, 1.3, .02, w - .2, .97, d, 0x5a6051);
    for (const x of [-.52, 0, .52]) {
      b.box(x, 1.3, d / 2 + .03, .3, .5, .05, 0x272d29); b.box(x, 1.38, d / 2 + .06, .16, .12, .055, BRASS);
      b.box(x, 1.58, d / 2 + .06, .1, .05, .025, x ? GLOW.gold : GLOW.red, { glow: 2.6, skip: "" });
    }
    for (const y of [2.14, 2.39, 2.64]) b.box(0, y, -.03, CELL, .1, .13, y > 2.6 ? 0x867459 : 0x535a50, { skip: "lr" });
  },
  bed(b, w, d) {
    b.box(0, .3, 0, w, .1, d, STEEL); b.box(0, .43, .02, w - .1, .17, d - .08, 0xb9b8a4); b.box(-w / 2 + .3, .55, .02, .42, .1, d - .2, 0xd8d5c4);
    b.box(.25, .53, .02, w - .85, .05, d - .04, 0x6c7f86);
    for (const s of [-1, 1]) { b.box(s * (w / 2 - .03), .5, 0, .06, 1, .05, IRON); b.box(s * (w / 2 - .03), .8, 0, .05, .06, d, IRON); b.box(s * (w / 2 - .03), .15, d / 2 - .06, .06, .3, .05, IRON); }
  },
  cabinet(b, w, d) {
    b.box(0, .95, 0, w, 1.9, d, 0x8b9a93);
    for (const s of [-1, 1]) {
      b.box(s * w / 4, 1.35, d / 2, w / 2 - .08, .95, .02, 0x35494f); b.box(s * w / 4, .45, d / 2, w / 2 - .08, .7, .02, 0x74857e); b.box(s * .05, .95, d / 2 + .02, .03, .2, .03, BRASS);
      for (const y of [1.15, 1.5]) for (const x of [-.12, .02, .14]) b.box(s * w / 4 + x, y, d / 2 + .015, .08, .17, .01, [0x7fae9c, 0xb98a72, 0xc8c39a][Math.round((x + .12) * 7)] ?? 0xb98a72);
    }
  },
  washer(b, w, d) {
    b.box(0, .52, 0, w, 1.04, d, 0xb4c0c2); b.box(0, 1.0, .02, w - .04, .1, d, 0x6f8a96);
    for (const s of [-1, 1]) {
      b.box(s * w / 4, .5, d / 2, .56, .56, .04, 0x7d8d93); b.box(s * w / 4, .5, d / 2 + .02, .4, .4, .03, 0x22323b); b.box(s * w / 4 + .22, 1.0, d / 2 + .03, .07, .05, .02, GLOW.blue, { glow: 2.4, skip: "" });
    }
  },
  stove(b, w, d) {
    b.box(0, .45, 0, w, .9, d, 0x7f8586); b.box(0, .93, 0, w + .02, .06, d + .02, 0x33383b);
    for (const s of [-1, 1]) { b.box(s * w / 4, .42, d / 2, w / 2 - .16, .5, .03, 0x2b3033); b.box(s * w / 4, .7, d / 2 + .04, w / 2 - .22, .04, .04, 0xc3c8c2); b.drum(s * w / 4, 1.06, -.02, .2, .2, s < 0 ? 0xa05a43 : 0x9aa19f, { sides: 9 }); }
    b.box(0, 2.35, -.02, w, .5, d, 0x8d9494); b.box(0, 2.08, .02, w + .1, .08, d + .08, 0x5f6767);
  },
  pew(b, w, d) {
    b.box(0, .42, .04, w, .07, d - .1, 0x5b3d33); b.box(0, .68, -d / 2 + .06, w, .56, .07, 0x6b4a3d); b.box(0, .97, -d / 2 + .06, w + .04, .06, .12, 0x7d5946);
    for (const s of [-1, 1]) b.box(s * (w / 2 - .04), .42, 0, .08, .84, d, 0x4a312a);
  },
  crate(b, w, d, rand) {
    b.box(0, .44, 0, w, .88, d, 0x7d6546, { tile: "planks" });
    for (const y of [.08, .8]) b.box(0, y, 0, w + .04, .1, d + .04, 0x5b4831);
    if (rand() < .6) b.box(.12, 1.08, -.04, w * .55, .4, d * .7, 0x6d583d, { tile: "planks", turn: .25 });
  },
  boiler(b, w, d) {
    b.drum(0, 1.25, 0, d * .47, 2.1, 0x8a5a45, { sides: 12 });
    for (const y of [.5, 1.3, 2.05]) b.drum(0, y, 0, d * .49, .08, 0x4a2f27, { sides: 12 });
    b.box(0, .12, 0, w * .6, .24, d, IRON); b.box(0, .85, d / 2 - .03, .46, .36, .08, IRON); b.box(0, .85, d / 2 + .015, .34, .22, .02, GLOW.amber, { glow: 3, skip: "" });
    b.drum(-w * .34, 1.6, -.1, .09, 3.2, 0x7c6656, { sides: 7 }); b.drum(w * .36, 1.7, -.1, .07, 3.4, 0x6d5a4c, { sides: 7 }); b.drum(0, 2.75, -.1, .1, 1.1, 0x7c6656, { sides: 7 });
  },
  car(b, w, d) {
    b.box(0, .52, 0, w, .5, d, 0x5b2f63); b.box(-.1, .95, 0, w * .56, .42, d - .14, 0x37424e); b.box(-.1, 1.19, 0, w * .5, .06, d - .1, 0x5b2f63);
    for (const s of [-1, 1]) { b.drum(s * w * .32, .27, d / 2 - .02, .27, .001, BLACK, { sides: 10 }); b.box(s * w * .32, .27, d / 2 - .01, .42, .5, .1, 0x181b20); b.box(s * w * .32, .27, d / 2 + .045, .2, .2, .02, 0x99a09c); }
    b.box(w / 2, .55, .28, .03, .12, .18, GLOW.gold, { glow: 1.4, skip: "" }); b.box(-w / 2, .55, .28, .03, .12, .18, GLOW.red, { glow: 1.2, skip: "" });
  },
  monitors(b, w, d, rand) {
    b.box(0, .4, 0, w, .8, d, 0x2f3b47); b.box(0, .82, .02, w + .05, .06, d + .04, 0x6c7f92); b.box(0, .87, .16, w - .4, .04, .2, 0x20282f);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 3; i++) {
      const x = (i - 1) * w / 3.1, y = 1.2 + row * .46;
      b.box(x, y, -.1, w / 3.3, .42, .22, 0x1d2329); b.box(x, y, .02, w / 3.3 - .08, .33, .02, rand() < .3 ? GLOW.green : GLOW.blue, { glow: 1.1, skip: "" });
    }
  },
  bench(b, w, d) {
    b.box(0, .44, 0, w, .08, d, 0x6f5140); b.box(0, .74, -d / 2 + .04, w, .3, .05, 0x7d5c48);
    for (const s of [-1, 1]) b.box(s * (w / 2 - .14), .22, 0, .07, .44, d - .06, IRON);
  },
  altar(b, w, d) {
    b.box(0, .5, 0, w, 1, d, 0x5a4356); b.box(0, 1.02, 0, w + .1, .07, d + .06, 0xb98f4c); b.box(0, .8, d / 2 + .01, .5, .5, .02, 0x8b3e54);
    for (const x of [-.6, -.42, .42, .6]) { b.box(x, 1.17, 0, .06, .24, .06, 0xe6dcc0); b.box(x, 1.32, 0, .035, .07, .035, GLOW.gold, { glow: 4, skip: "" }); }
    b.box(0, 2.3, -d / 2 + .06, 1.1, 1.5, .06, 0x3a2f49);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) b.box((i - 1) * .34, 1.75 + k * .35, -d / 2 + .1, .29, .3, .02, [GLOW.purple, GLOW.cyan, GLOW.gold, GLOW.red][(i * 2 + k) % 4], { glow: .8, skip: "" });
  },
  sink(b, w, d) {
    b.box(0, .42, 0, w, .84, d, 0x74857e); b.box(0, .9, 0, w + .04, .12, d + .03, 0xc8cfc8); b.box(0, .965, .03, w * .6, .01, d * .55, 0x3f4c4c);
    b.box(0, 1.1, -d / 2 + .1, .05, .26, .05, 0xc3c8c2); b.box(0, 1.22, -.04, .05, .04, .24, 0xc3c8c2); b.box(0, 1.75, -d / 2 + .02, .8, .7, .03, 0x7e989b);
  },
};
/** Low cover comes in the shape its room would have. All of it fills the same solid box. */
function cover(b: RoomBuilder, style: RoomStyle, rand: () => number) {
  const s = COVER.size, h = COVER.height;
  if (style === "chapel") {
    for (const z of [-.68, .02, .72]) { b.box(0, .45, z, s, .08, .5, 0x5b3d33); b.box(0, h / 2 + .06, z - .26, s, h - .12, .07, 0x6b4a3d); b.box(0, h - .03, z - .26, s, .06, .12, 0x7d5946); for (const x of [-1, 1]) b.box(x * (s / 2 - .04), .42, z - .02, .08, .84, .54, 0x4a312a); }
  } else if (style === "kitchen" || style === "clinic") {
    b.box(0, .48, 0, s - .08, .96, s - .08, style === "clinic" ? 0x86a49c : 0x8f8171); b.box(0, 1.04, 0, s, .12, s, 0xc3c8c2);
    for (const z of [-1, 1]) for (const x of [-.5, .5]) b.box(x, .5, z * (s / 2 - .03), .84, .74, .02, style === "clinic" ? 0x6f9086 : 0x776a5b, { skip: "" });
    if (style === "kitchen") { b.drum(-.4, 1.2, .2, .22, .2, 0xa05a43); b.drum(.45, 1.16, -.3, .3, .1, 0x9aa19f); } else { b.box(.3, 1.14, .1, .6, .08, .4, 0xd8d5c4); b.drum(-.5, 1.2, -.2, .09, .2, 0x7fae9c, { sides: 7 }); }
  } else if (style === "laundry") {
    b.box(0, .58, 0, s - .1, .8, s - .3, 0xb8b29a); b.box(0, 1.0, 0, s, .08, s - .2, 0x6f8a96); b.box(0, 1.07, 0, s - .3, .1, s - .5, 0xd4d9d6); b.box(.3, 1.14, .2, .8, .12, .6, 0xa7b9c4, { turn: .4 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * (s / 2 - .14), .1, z * (s / 2 - .24), .1, .2, .1, IRON);
  } else if (style === "boiler" || style === "works") {
    b.box(0, .1, 0, s, .2, s - .2, IRON);
    for (const z of [-.48, .48]) { b.drum(0, .64, z, .46, s - .06, z < 0 ? 0x7d5a48 : 0x5a6a5c, { lying: true, sides: 11 }); for (const x of [-.6, .6]) b.drum(x, .64, z, .475, .08, IRON, { lying: true, sides: 11 }); }
  } else if (style === "records" || style === "security" || style === "vault") {
    b.box(0, h / 2 - .04, 0, s - .06, h - .08, s - .06, style === "security" ? 0x3c4c5e : 0x54465c); b.box(0, h - .04, 0, s, .08, s, style === "vault" ? 0xc79b52 : 0x8b6c60);
    for (const z of [-1, 1]) for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { b.box((i - 1) * .62, .3 + k * .46, z * (s / 2 - .02), .56, .38, .02, style === "security" ? 0x54697f : 0x6d5b74, { skip: "" }); b.box((i - 1) * .62, .3 + k * .46, z * (s / 2 + .005), .16, .035, .03, BRASS, { skip: "" }); }
    b.box(-.3, h + .06, .2, .5, .12, .36, BINDERS[Math.floor(rand() * 5)], { turn: .5 });
  } else {
    // Crates and trunks suit every other room.
    const tint = style === "garage" ? 0x66705c : style === "ward" ? 0x7c6a63 : 0x7d6546;
    b.box(-.48, h / 2, -.46, 1.02, h, 1.06, tint, { tile: "planks" }); b.box(.52, h / 2 - .06, -.42, .94, h - .12, 1.12, 0x6d583d, { tile: "planks" });
    b.box(-.4, h / 2 - .1, .56, 1.16, h - .2, .86, 0x6a573f, { tile: "planks" }); b.box(.58, h / 2 - .03, .58, .82, h - .06, .82, tint, { tile: "planks" });
    for (const y of [.12, h - .16]) b.box(0, y, 0, s + .01, .09, s + .01, 0x4a3b29, { skip: "bt" });
  }
}

export type Rooms = ReturnType<typeof createRooms>;
export function createRooms(level: Level, renderer: T.WebGLRenderer, light = false) {
  const { width, regions, regionAt, walls, portals } = level;
  const random = { seed: 4021 + level.plan.length }, rand = () => nextRandom(random);
  // A doorway is drawn with the room it leads to, and very long rooms are cut so the camera can skip their far end.
  const batchOf = regions.map((region, i) => {
    if (!region.doorway) return i;
    const sides = portals.filter(p => p.a === i || p.b === i).map(p => p.a === i ? p.b : p.a).filter(n => !regions[n].doorway);
    return sides.find(n => regions[n].wing !== "gallery") ?? sides[0] ?? i;
  });
  const SPAN = 11;
  const chunk = (region: Region, x: number) => region.rect[2] - region.rect[0] > 14 ? Math.floor((x - region.rect[0]) / SPAN) : 0;
  const signs: { text: SignText; region: number; x: number; y: number; z: number; turn: number; width: number; tile: number }[] = [];
  const lamps: Lamp[] = [];

  /** Every opening gets a frame, and each side is signed with what lies beyond. */
  const addSign = (text: SignText, tile: number, x: number, y: number, z: number, turn: number, wide = 1.9) =>
    signs.push({ text, region: regionAt[tile], x, y, z, turn, width: wide, tile });
  const signFor = (region: Region): SignText => ({ text: region.name.toUpperCase(), sub: LOOKS[region.style].code, accent: LOOKS[region.style].accent });
  const gate = level.plan.findIndex(row => row.includes("G")) * width + (level.plan.find(row => row.includes("G"))?.indexOf("G") ?? 0);
  type Frame = { x: number; z: number; across: boolean; a: number; b: number; tile: number; vent: boolean };
  const frames: Frame[] = [];
  regions.forEach((region, i) => {
    if (!region.doorway || region.tiles[0] === gate) return;
    const own = portals.filter(p => p.a === i || p.b === i);
    if (own.length < 2) return;
    const tile = region.tiles[0], x = tile % width, z = (tile - x) / width;
    const across = Math.abs(own[0].ax - own[0].bx) > .1;
    const first = own.find(p => p.b === i) ?? own[0], second = own.find(p => p !== first)!;
    const other = (p: typeof first) => p.a === i ? p.b : p.a;
    frames.push({ x: x * CELL, z: z * CELL, across, a: other(first), b: other(second), tile, vent: level.plan[z][x] === "v" });
  });
  for (const p of portals) {
    if (regions[p.a].doorway || regions[p.b].doorway || Math.hypot(p.bx - p.ax, p.bz - p.az) > CELL * 1.2) continue;
    frames.push({ x: (p.ax + p.bx) / 2, z: (p.az + p.bz) / 2, across: p.az === p.bz, a: p.a, b: p.b, tile: p.tile, vent: false });
  }
  for (const frame of frames) {
    if (frame.vent) continue;
    // `a` lies towards the north or west. A sign over the opening names the room behind it.
    const off = .245, y = 2.92;
    const step = frame.across ? width : 1;
    const before = regionAt[frame.tile - step] === frame.a ? frame.tile - step : frame.tile, after = regionAt[frame.tile + step] === frame.b ? frame.tile + step : frame.tile;
    if (frame.across) { addSign(signFor(regions[frame.b]), before, frame.x, y, frame.z - off, Math.PI); addSign(signFor(regions[frame.a]), after, frame.x, y, frame.z + off, 0); }
    else { addSign(signFor(regions[frame.b]), before, frame.x - off, y, frame.z, -Math.PI / 2); addSign(signFor(regions[frame.a]), after, frame.x + off, y, frame.z, Math.PI / 2); }
  }
  for (const stop of level.stops) {
    if (stop.kind === "G") addSign({ text: "CELL 09", sub: "HOLDING / KEEP CLEAR", accent: "#ed96d9" }, stop.id + width, stop.x, 2.95, (Math.floor(stop.id / width) + .5) * CELL + .14, 0, 1.7);
    if (stop.kind === "L") addSign({ text: "INTERCOM", sub: "WEST WARD CALL LINE", accent: "#b3e3bf" }, stop.id, stop.x, 2.2, stop.z - .74, 0, 1.4);
    if (stop.kind === "K") addSign({ text: "CELL 09 KEY", sub: "SIGN OUT / NO CLOWNS", accent: "#f9c4d9" }, stop.id, stop.x, 2.3, stop.z - .1, 0, 1.3);
    if (stop.kind === "F") addSign({ text: "POWER RELAY", sub: "AUTHORISED STAFF", accent: "#eccc87" }, stop.id, stop.x, 2.3, stop.z - .1, 0, 1.3);
    if (stop.kind === "S") addSign({ text: "CAMERAS", sub: "MASTER SWITCH", accent: "#9cc9ff" }, stop.id, stop.x, 2.3, stop.z - .1, 0, 1.3);
    if (stop.kind === "X") {
      const turn = wallBeside(level, stop);
      addSign({ text: "WAY OUT", sub: "BOTH REQUIRED", accent: "#89ebc4" }, stop.id, stop.x + Math.sin(turn) * 1.1, 2.95, stop.z + Math.cos(turn) * 1.1, turn + Math.PI, 1.7);
    }
  }
  const surfaces = paintSurfaces(renderer, signs.map(item => item.text));

  const builders = new Map<string, { builder: RoomBuilder; room: number }>();
  const at = (tile: number) => {
    const room = batchOf[regionAt[tile]] ?? 0;
    const key = `${room}:${chunk(regions[room], tile % width)}`;
    let entry = builders.get(key);
    if (!entry) { entry = { builder: new RoomBuilder(surfaces), room }; builders.set(key, entry); }
    entry.builder.stand();
    return entry.builder;
  };

  // Light and contact shadow are baked at these cuts; phones keep the ones along the edges and fewer between.
  const FLOOR_CUTS = light ? [0, .15, .5, .85, 1] : [0, .14, .38, .62, .86, 1], WALL_CUTS = light ? [0, .15, .85, 1] : [0, .14, .5, .86, 1];
  const RISE = light ? [0, .14, .3, .75, 1] : [0, .13, .27, .62, .84, 1];
  for (let tile = 0; tile < walls.length; tile++) {
    if (regionAt[tile] < 0) continue;
    const x = tile % width, z = (tile - x) / width, wx = x * CELL, wz = z * CELL;
    const region = regions[regionAt[tile]], home = regions[batchOf[regionAt[tile]]], look = LOOKS[home.style], b = at(tile);
    const vent = level.plan[z][x] === "v";
    b.face([wx - CELL / 2, 0, wz + CELL / 2], [CELL, 0, 0], [0, 0, -CELL], look.floorTint, { tile: vent ? "grate" : look.floor }, FLOOR_CUTS, FLOOR_CUTS);
    const top = vent ? 1.02 : H;
    b.face([wx - CELL / 2, top, wz - CELL / 2], [CELL, 0, 0], [0, 0, CELL], look.ceiling, { tile: vent ? "grate" : "concrete" }, [0, .5, 1], [0, .5, 1]);
    if (vent) {
      // A square duct mouth in each wall it passes through; the wall above it is closed.
      const across = walls[tile - 1] !== 1;
      b.stand(wx, wz, across ? Math.PI / 2 : 0);
      for (const s of [-1, 1]) {
        b.box(0, (H + 1.02) / 2, s * (CELL / 2 - .02), CELL, H - 1.02, .04, look.wallTint, { tile: look.wall, skip: "lrtb" });
        b.box(0, 1.1, s * (CELL / 2 + .02), 2.3, .16, .12, 0x7d8a86, { skip: "" });
        for (const k of [-1, 1]) b.box(k * 1.12, .52, s * (CELL / 2 + .02), .12, 1.05, .12, 0x7d8a86);
        b.box(.78, 1.42, s * (CELL / 2 + .03), .34, .34, .02, GLOW.gold, { tile: "hazard", glow: .5, steady: true, skip: "" });
      }
      b.stand();
    }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = tile + dx + dz * width;
      if (walls[next] !== 1) continue;
      // Stand at the wall, looking into the room: +z is outward.
      b.stand(wx + dx * CELL / 2, wz + dz * CELL / 2, dz < 0 ? 0 : dz > 0 ? Math.PI : dx < 0 ? Math.PI / 2 : -Math.PI / 2);
      if (vent) { b.face([-CELL / 2, 0, 0], [CELL, 0, 0], [0, 1.02, 0], 0x6a7674, { tile: "grate" }); continue; }
      b.face([-CELL / 2, 0, 0], [CELL, 0, 0], [0, H, 0], look.wallTint, { tile: look.wall }, WALL_CUTS, RISE);
      const strip = (y: number, h: number, d: number, color: number, skip: string) => b.box(0, y, d / 2, CELL, h, d, color, { skip });
      strip(.48, .89, .03, look.dado, "lrkb"); strip(.95, .065, .06, look.rail, "lrk"); strip(.075, .15, .055, BLACK, "lrkb"); strip(3.42, .18, .08, look.dado, "lrkt");
      const pick = (x * 7 + z * 13 + dx * 3 + dz * 5 + 64) % 9;
      const free = !level.near[tile].length;
      if (home.wing === "gallery" && pick === 1 && free) {
        b.box(0, 1.85, .025, .87, 1.18, .05, 0x594536, { skip: "kb" });
        b.face([-.395, 1.3, .056], [.79, 0, 0], [0, 1.1, 0], 0xffffff, { tile: (x + z) % 2 ? "wanted" : "patient" });
      } else if (pick === 4 && home.style !== "vault") {
        b.box(0, 1.97, .05, 1.2, 1.3, .1, IRON); b.box(0, 1.97, .09, 1.05, 1.15, .06, 0x2c3f45, { skip: "kb" });
        for (let i = -2; i <= 2; i++) b.box(i * .2, 1.97, .15, .045, 1.15, .045, STEEL, { skip: "ktb" });
        for (const y of [1.55, 2.4]) b.box(0, y, .17, 1.1, .06, .04, RIVET, { skip: "k" });
      } else if (pick === 6 && free) {
        b.box(0, .5, .05, 1.0, .5, .07, 0x233b38); b.box(0, .74, .09, .98, .03, .03, 0x71857c); for (let i = 0; i < 4; i++) b.box(0, .34 + i * .1, .09, .86, .03, .02, SHADOW);
      }
      b.stand();
    }
    // Ceiling lamps, spaced from the room's own corner so each room keeps its rhythm.
    const [x0, z0, x1, z1] = home.rect;
    const lit = !region.doorway && (x - x0) % look.every === Math.min(1, (x1 - x0) >> 1) && (z - z0) % look.every === Math.min(1, (z1 - z0) >> 1);
    if (lit) {
      const flicker = look.flicker && rand() < .4 ? look.flicker : 0;
      if (look.fixture === "strip") {
        b.box(wx, H - .06, wz, 1.36, .12, .46, BLACK, { skip: "t" }); b.box(wx, H - .135, wz, 1.14, .04, .26, look.lamp, { glow: 3.2, skip: "t" });
      } else if (look.fixture === "pendant") {
        b.box(wx, H - .28, wz, .03, .56, .03, BLACK); b.box(wx, H - .6, wz, .56, .12, .56, look.rail, { skip: "" }); b.box(wx, H - .5, wz, .3, .1, .3, look.dado); b.box(wx, H - .685, wz, .34, .06, .34, look.lamp, { glow: 3.4, skip: "t" });
      } else {
        b.box(wx, H - .07, wz, .42, .14, .42, BLACK); b.box(wx, H - .24, wz, .22, .22, .22, look.lamp, { glow: 3.2, skip: "" });
        for (const [cx, cz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.box(wx + cx * .15, H - .26, wz + cz * .15, .022, .28, .022, IRON);
        b.box(wx, H - .4, wz, .34, .025, .34, IRON, { skip: "" });
      }
      lamps.push({ x: wx, y: H - (look.fixture === "pendant" ? .75 : .3), z: wz, color: look.lamp, power: look.power, reach: 6.4 + look.every * .5, region: regionAt[tile], flicker });
    }
    if (level.plan[z][x] === "o") { b.stand(wx, wz, Math.floor(rand() * 2) * Math.PI / 2); cover(b, home.style, rand); b.stand(); }
  }

  for (const prop of level.props) {
    const b = at(Math.round(prop.z / CELL) * width + Math.round(prop.x / CELL));
    b.stand(prop.x, prop.z, prop.turn);
    const wide = Math.max(prop.w, prop.d), deep = Math.min(prop.w, prop.d);
    PROPS[prop.kind](b, wide, deep, rand);
  }
  {
    // Cell 09: a bunk under a barred window.
    const b = at(Math.round(level.cell.z / CELL) * width + Math.round(level.cell.x / CELL));
    b.stand(level.cell.x, level.cell.z - CELL / 2);
    b.box(0, .48, .42, 1.81, .12, .62, SHADOW); b.box(0, .58, .42, 1.75, .1, .6, 0x797576); b.box(-.56, .67, .4, .5, .09, .46, 0xd8d5c4);
    for (const s of [-1, 1]) b.box(s * .8, .24, .42, .1, .48, .56, IRON);
    b.box(0, 2.38, .05, 1.78, .99, .09, IRON); b.box(0, 2.37, .1, 1.62, .83, .02, 0x6f9fb0, { glow: .55, steady: true, skip: "kb" });
    for (let i = -4; i <= 4; i++) b.box(i * .177, 2.37, .14, .04, .84, .034, SHADOW);
    for (const y of [2.12, 2.62]) b.box(0, y, .17, 1.68, .044, .045, STEEL);
  }
  for (const frame of frames) {
    if (frame.vent) continue;
    const b = at(frame.tile);
    b.stand(frame.x, frame.z, frame.across ? 0 : Math.PI / 2);
    const inner = regions[frame.a].wing === "gallery" ? frame.b : frame.a;
    const accent = Number.parseInt(LOOKS[regions[inner].style].accent.slice(1), 16);
    for (const s of [-1, 1]) {
      b.box(s * 1.25, 1.72, 0, .14, 3.44, .36, BLACK);
      for (const k of [-1, 1]) b.box(s * 1.2, 1.7, k * .185, .047, 3.3, .02, look(inner).rail, { skip: "tb" });
      b.box(s * 1.17, .32, 0, .03, .18, .3, accent, { glow: 1.6, steady: true, skip: "" });
    }
    b.box(0, 3.4, 0, CELL, .5, .4, BLACK, { skip: "t" });
    // The threshold carries its wing's colour, and matching chevrons point to it from the corridor.
    const line = WING_LINES[regions[inner].wing];
    for (const k of [-1, 1]) b.box(0, .012, k * .42, 2.2, .016, .09, line, { skip: "blrfk" });
  }
  function look(region: number) { return LOOKS[regions[region].style]; }
  // Coloured lines along the corridors: one per wing, on the side its rooms are.
  regions.forEach((region, i) => {
    if (region.doorway || region.wing !== "gallery") return;
    const wings = new Map<string, Set<number>>();
    for (const frame of frames) {
      if (frame.a !== i && frame.b !== i) continue;
      const wing = regions[frame.a === i ? frame.b : frame.a].wing;
      (wings.get(wing) ?? wings.set(wing, new Set()).get(wing)!).add(frame.tile);
    }
    let lane = 0;
    for (const wing of wings.keys()) {
      const color = WING_LINES[wing as keyof typeof WING_LINES], shift = (lane++ - (wings.size - 1) / 2) * .16;
      for (const tile of region.tiles) {
        const x = tile % width, z = (tile - x) / width, b = at(tile);
        const wide = region.rect[2] - region.rect[0] >= region.rect[3] - region.rect[1];
        if (level.plan[z][x] === "o") continue;
        if (wide ? z !== region.rect[1] : x !== Math.round((region.rect[0] + region.rect[2]) / 2)) continue;
        if (wide) b.box(x * CELL, .011, z * CELL + CELL / 2 + shift, CELL, .014, .075, color, { skip: "blrfk" });
        else b.box(x * CELL + shift, .011, z * CELL, .075, .014, CELL, color, { skip: "blrfk" });
      }
    }
  });
  for (const item of signs) {
    const b = at(item.tile);
    b.stand(item.x, item.z, item.turn);
    const h = item.width * .3125;
    b.box(0, item.y, -.02, item.width + .06, h + .06, .03, IRON, { skip: "" });
    b.face([-item.width / 2, item.y - h / 2, .002], [item.width, 0, 0], [0, h, 0], 0xffffff, { tile: surfaces.sign(item.text), glow: .85, steady: true });
  }

  const meshes: { mesh: T.Mesh; room: number; uniforms: ReturnType<typeof roomMaterial>["uniforms"]; regions: number[] }[] = [];
  const materials: T.Material[] = [];
  const group = new T.Group();
  const byRoom = new Map<number, ReturnType<typeof roomMaterial>>();
  for (const { builder, room } of builders.values()) {
    let paint = byRoom.get(room);
    if (!paint) { paint = roomMaterial(surfaces.texture); byRoom.set(room, paint); materials.push(paint.material); }
    const mesh = new T.Mesh(builder.bake(level, lamps, 1), paint.material);
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
    meshes.push({ mesh, room, uniforms: paint.uniforms, regions: batchOf.flatMap((owner, i) => owner === room ? [i] : []) });
  }
  return {
    group, lamps, batchOf, meshes,
    /** Shows only the rooms that can be seen, and sets how brightly each one is lit. */
    draw(visible: ReadonlySet<number>, time: number, still: boolean, light: (room: number) => { power: number; ambient: number }) {
      for (const { mesh, room, uniforms, regions: own } of meshes) {
        mesh.visible = own.some(region => visible.has(region));
        if (!mesh.visible) continue;
        const { power, ambient } = light(room);
        uniforms.uPower.value = power; uniforms.uAmbient.value = ambient;
        uniforms.uTime.value = time; uniforms.uFlicker.value = still ? 0 : 1;
      }
    },
    dispose() {
      meshes.forEach(({ mesh }) => mesh.geometry.dispose());
      materials.forEach(material => material.dispose());
      surfaces.texture.dispose();
      group.clear();
    },
  };
}
