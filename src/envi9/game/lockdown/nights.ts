import { compile, type Level, type LevelDef, type MapDef } from "./level.ts";

const OLD_WARD: MapDef = {
  plan: [
    "###############",
    "#....#.H.#....#",
    "#.....#.#.....#",
    "#.#...#G#.#...#",
    "#..c.....L..K.#",
    "#.....#.#.....#",
    "###.###.###.###",
    "#.....#.#.....#",
    "#...#.#.#...#.#",
    "#..F.......c..#",
    "#.....#.#.....#",
    "###.###.###.###",
    "#.....#@......#",
    "#X..c.........#",
    "###############",
  ],
  rooms: [
    { name: "West Ward", rect: [1, 1, 5, 5], style: "ward", wing: "north" },
    { name: "Cell 09", rect: [6, 1, 8, 2], style: "holding", wing: "north" },
    { name: "Holding", rect: [6, 4, 8, 5], style: "holding", wing: "north" },
    { name: "Records", rect: [9, 1, 13, 5], style: "records", wing: "north" },
    { name: "Maintenance", rect: [1, 7, 5, 10], style: "works", wing: "middle" },
    { name: "Main Hall", rect: [6, 7, 8, 10], style: "gallery", wing: "gallery" },
    { name: "East Hall", rect: [9, 7, 13, 10], style: "security", wing: "middle" },
    { name: "Garage", rect: [1, 12, 5, 13], style: "garage", wing: "south" },
    { name: "Entrance", rect: [6, 12, 13, 13], style: "entrance", wing: "south" },
  ],
  props: [
    ["locker", 1, 8, "w"], ["locker", 13, 9, "e"], ["locker", 5, 2, "e"], ["locker", 5, 3, "e"],
    ["desk", 2, 10, "s"], ["desk", 4, 10, "s"], ["desk", 10, 2, "s"], ["desk", 12, 5, "s"], ["desk", 4, 13, "s"], ["desk", 1, 12, "w"],
    ["shelf", 13, 2, "e"], ["shelf", 13, 3, "e"], ["shelf", 13, 4, "e"], ["shelf", 13, 5, "e"],
    ["breaker", 1, 7, "w"], ["breaker", 1, 9, "w"], ["breaker", 1, 10, "w"],
    ["bed", 2, 1, "n"], ["bed", 4, 1, "n"],
  ],
  doors: [],
  call: [3, 4],
  keyRooms: { K: "Records" },
  // Stands sit beside the walking line, so nobody has to squeeze round them.
  nudge: { "4,13": [0, .92], "3,4": [-.95, -.85], "11,9": [.4, .92], "3,9": [0, -.85] },
};
const ARKHAM: MapDef = {
  plan: [
    "###############################",
    "#......#.....#.H.#.....#......#",
    "#......#...c.#...#.....#...K..#",
    "#..oo........##G##..R.........#",
    "#......#.o.o.#...#.....#.oo...#",
    "#....c.#...........o.o.#......#",
    "#......#.....#...#.....#......#",
    "###.######.####.####.######.###",
    "#.......o..#.....#...L........#",
    "#.....o......#.....#....o.....#",
    "###.#####.####.#.####.####.####",
    "#......#....v.....#....v......#",
    "#....o.#.c..#..........#...o..#",
    "#.F.........#..o..#....#.o....#",
    "#..o...#.......o..#.oo......S.#",
    "#......v..o.#.....#....#......#",
    "#......#....#.....#....#......#",
    "####.#####.###.#.###.######.###",
    "#.....o......#...#............#",
    "#..........#.......#....o.....#",
    "###.######.####.####.#####.####",
    "#......#.....#...#.....#......#",
    "#...o..#.o.......#...o...o....#",
    "#X...........#.........#...o..#",
    "#..o...#...c.#.@.#.c...#....c.#",
    "#......#.....v...#.....#......#",
    "###############################",
  ],
  rooms: [
    { name: "West Ward", rect: [1, 1, 6, 6], style: "ward", wing: "north" },
    { name: "Infirmary", rect: [8, 1, 12, 6], style: "clinic", wing: "north" },
    { name: "Cell 09", rect: [14, 1, 16, 2], style: "holding", wing: "north" },
    { name: "Holding", rect: [14, 4, 16, 6], style: "holding", wing: "north" },
    { name: "Records", rect: [18, 1, 22, 6], style: "records", wing: "north" },
    { name: "Evidence Vault", rect: [24, 1, 29, 6], style: "vault", wing: "north" },
    { name: "North Gallery", rect: [1, 8, 29, 9], style: "gallery", wing: "gallery" },
    { name: "Maintenance", rect: [1, 11, 6, 16], style: "works", wing: "middle" },
    { name: "Laundry", rect: [8, 11, 11, 16], style: "laundry", wing: "middle" },
    { name: "Rotunda", rect: [13, 11, 17, 16], style: "rotunda", wing: "middle" },
    { name: "Kitchen", rect: [19, 11, 22, 16], style: "kitchen", wing: "middle" },
    { name: "Security Office", rect: [24, 11, 29, 16], style: "security", wing: "middle" },
    { name: "South Gallery", rect: [1, 18, 29, 19], style: "gallery", wing: "gallery" },
    { name: "Garage", rect: [1, 21, 6, 25], style: "garage", wing: "south" },
    { name: "Storage", rect: [8, 21, 12, 25], style: "storage", wing: "south" },
    { name: "Entrance Hall", rect: [14, 21, 16, 25], style: "entrance", wing: "south" },
    { name: "Chapel", rect: [18, 21, 22, 25], style: "chapel", wing: "south" },
    { name: "Boiler Room", rect: [24, 21, 29, 25], style: "boiler", wing: "south" },
  ],
  props: [
    ["bed", 2, 1, "n"], ["bed", 4, 1, "n"], ["bed", 6, 1, "n"], ["bed", 1, 6, "s"], ["bed", 5, 6, "s"], ["cabinet", 1, 4, "w"],
    ["bed", 9, 1, "n"], ["bed", 11, 1, "n"], ["cabinet", 12, 6, "s"], ["sink", 8, 2, "w"], ["desk", 8, 6, "s"], ["cabinet", 12, 4, "e"],
    ["bench", 16, 6, "e"],
    ["shelf", 18, 1, "n"], ["shelf", 19, 1, "n"], ["shelf", 20, 1, "n"], ["shelf", 21, 1, "n"], ["shelf", 22, 1, "n"], ["shelf", 22, 4, "e"], ["desk", 18, 6, "s"], ["locker", 22, 6, "s"],
    ["evidence", 25, 1, "n"], ["shelf", 29, 1, "e"], ["shelf", 29, 2, "e"], ["shelf", 29, 4, "e"], ["shelf", 29, 5, "e"], ["evidence", 25, 6, "s"], ["locker", 28, 1, "n"], ["shelf", 29, 6, "s"],
    ["bench", 5, 8, "n"], ["bench", 13, 8, "n"], ["locker", 25, 8, "n"], ["bench", 23, 9, "s"], ["bench", 29, 8, "e"],
    ["breaker", 1, 11, "w"], ["breaker", 1, 13, "w"], ["breaker", 1, 15, "w"], ["desk", 6, 16, "s"], ["locker", 4, 11, "n"], ["crate", 2, 16, "s"],
    ["washer", 8, 11, "n"], ["washer", 10, 11, "n"], ["washer", 8, 16, "s"], ["washer", 11, 16, "s"], ["sink", 11, 13, "e"],
    ["bench", 13, 16, "s"], ["bench", 17, 11, "n"], ["bench", 13, 13, "w"], ["bench", 17, 16, "s"],
    ["stove", 19, 11, "n"], ["stove", 20, 11, "n"], ["sink", 22, 12, "e"], ["cabinet", 19, 15, "w"], ["cabinet", 22, 16, "s"], ["desk", 19, 16, "s"],
    ["monitors", 29, 12, "e"], ["monitors", 29, 15, "e"], ["locker", 25, 11, "n"], ["locker", 27, 11, "n"], ["desk", 25, 16, "s"], ["desk", 29, 16, "s"],
    ["bench", 8, 19, "s"], ["bench", 22, 18, "n"], ["crate", 29, 18, "e"], ["bench", 1, 18, "w"],
    ["car", 5, 25, "s"], ["car", 1, 21, "w"], ["crate", 6, 21, "n"], ["locker", 6, 24, "e"], ["crate", 3, 25, "s"],
    ["shelf", 8, 21, "n"], ["shelf", 12, 21, "n"], ["shelf", 8, 25, "s"], ["shelf", 9, 25, "s"], ["crate", 11, 25, "s"], ["crate", 8, 24, "w"],
    ["bench", 14, 24, "w"], ["bench", 16, 25, "e"], ["desk", 16, 21, "e"],
    ["altar", 20, 25, "s"], ["pew", 18, 21, "n"], ["pew", 19, 21, "n"], ["pew", 22, 21, "n"], ["pew", 22, 24, "e"], ["cabinet", 22, 25, "s"],
    ["boiler", 25, 25, "s"], ["boiler", 27, 25, "s"], ["boiler", 29, 22, "e"], ["breaker", 24, 21, "n"], ["crate", 28, 21, "n"],
  ],
  doors: [[7, 3], [23, 3], [10, 7], [20, 7], [27, 7], [7, 13], [12, 14], [18, 12], [23, 14], [9, 10], [21, 10], [10, 17], [20, 17], [3, 20], [20, 20], [7, 23], [17, 23], [23, 22]],
  call: [3, 5],
  keyRooms: { K: "Evidence Vault", R: "Records" },
};

/** Batman's rounds on the big map. Between them they pass through every room. */
const ROUNDS: LevelDef["patrols"] = [
  [[20, 8], [20, 5], [27, 5], [27, 9], [14, 9], [15, 5], [10, 5], [10, 9]],
  [[14, 9], [14, 12], [10, 13], [4, 12], [4, 18], [16, 18], [16, 12], [20, 13], [21, 9]],
  [[16, 18], [27, 18], [27, 15], [27, 9], [21, 9], [21, 12], [16, 12]],
  [[10, 9], [3, 9], [3, 2], [10, 5], [15, 5], [20, 5], [20, 9]],
  [[16, 18], [10, 18], [10, 23], [3, 22], [3, 18], [14, 18], [20, 18], [20, 23], [26, 22], [26, 18]],
  [[15, 18], [15, 22], [20, 22], [20, 18], [14, 16], [14, 9], [9, 9], [9, 15], [10, 18]],
];
const EAST_BEAT = [[26, 9], [26, 13], [27, 18], [20, 18], [20, 13], [21, 9]] as const;
const WEST_BEAT = [[4, 9], [10, 9], [9, 14], [10, 18], [4, 18], [4, 14]] as const;
const CAMERAS: LevelDef["cameras"] = [
  { at: [15, 18], side: "n", sweep: .85, period: 9 },
  { at: [22, 8], side: "n", sweep: .8, period: 8 },
  { at: [24, 1], side: "n", sweep: .5, period: 7 },
  { at: [29, 11], side: "n", sweep: .55, period: 8.5 },
];

export const NIGHTS: LevelDef[] = [
  {
    night: 1, title: "Old Ward", batman: { pace: .92, sight: .92 }, idea: "Find the key, free Harley, reach the garage.",
    map: OLD_WARD, tasks: ["K", "G", "X"], keyAt: "K", cards: [[3, 4], [11, 9], [4, 13]],
    patrols: [
      [[11, 8], [11, 4], [8, 4], [7, 8], [6, 9], [3, 9], [3, 4], [7, 4], [7, 9]],
      [[11, 4], [11, 9], [11, 13], [7, 13], [3, 12], [3, 9], [7, 8]],
      [[3, 4], [3, 9], [3, 12], [7, 12], [7, 8], [7, 4], [4, 2]],
      [[3, 9], [3, 2], [7, 4], [11, 2], [11, 8], [10, 12], [7, 9]],
    ],
    limits: { story: 195, blackout: 165 },
  },
  {
    night: 2, title: "Visiting Hours", batman: { hunch: .4 }, idea: "A much bigger building, and low cover to crouch behind.",
    map: ARKHAM, tasks: ["K", "G", "X"], keyAt: "R", cards: [[11, 2], [9, 12], [19, 24]], patrols: ROUNDS,
  },
  {
    night: 3, title: "Evidence Night", batman: { hunch: .7, pace: 1.1, sight: 1.06 }, idea: "The key is in the Evidence Vault. An orderly walks the east side, and vents are quicker than doors.",
    map: ARKHAM, tasks: ["K", "G", "X"], keyAt: "K", cards: [[5, 5], [19, 24], [28, 24]], patrols: ROUNDS,
    orderlies: [EAST_BEAT],
  },
  {
    night: 4, title: "Lights Out", batman: { hunch: .8, pace: 1.1, sight: 1.15 }, idea: "Whole wings stay dark until the relay is back on. Dark hides you, and a flashlight gives you away.",
    map: ARKHAM, tasks: ["K", "F", "G", "X"], keyAt: "R", cards: [[5, 5], [9, 12], [28, 24]], patrols: ROUNDS,
    orderlies: [EAST_BEAT],
    dark: ["West Ward", "Infirmary", "Holding", "Records", "Evidence Vault", "Laundry", "Kitchen", "Storage", "Chapel", "Boiler Room"],
  },
  {
    night: 5, title: "Eyes Everywhere", batman: { hunch: .4 }, idea: "Cameras watch the way to the key. The security console switches them all off.",
    map: ARKHAM, tasks: ["K", "S", "G", "X"], keyAt: "K", cards: [[11, 2], [11, 24], [19, 24]], patrols: ROUNDS,
    orderlies: [EAST_BEAT, WEST_BEAT], cameras: CAMERAS,
  },
  {
    night: 6, title: "Last Laugh", batman: { hunch: .4, sight: .95, notice: .9 }, idea: "Everything at once. When the cell opens, shutters fall and the way out changes.",
    map: ARKHAM, tasks: ["K", "S", "F", "G", "X"], keyAt: "K", cards: [[5, 5], [11, 24], [28, 24]], patrols: ROUNDS,
    orderlies: [EAST_BEAT, WEST_BEAT], cameras: CAMERAS,
    dark: ["Records", "Evidence Vault", "Storage", "Boiler Room", "Chapel"],
    shutters: [[3, 10], [9, 10], [14, 10], [4, 17], [10, 17], [14, 17], [3, 20], [10, 20]],
  },
];
/** Works out a night's tables once. */
const built = new Map<number, Level>();
export function levelFor(night: number) {
  const def = NIGHTS.find(item => item.night === night) ?? NIGHTS[0];
  let level = built.get(def.night);
  if (!level) { level = compile(def); built.set(def.night, level); }
  return level;
}
