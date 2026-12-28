import assert from "node:assert/strict";
import test from "node:test";
import { levelFor, NIGHTS } from "../src/envi9/game/lockdown/nights.ts";
import { BODY, findRoute, fits, sightClear } from "../src/envi9/game/lockdown/nav.ts";
import { createPace, PACE } from "../src/envi9/game/lockdown/pace.ts";
import { at, heading, nextRandom } from "../src/envi9/game/lockdown/space.ts";
import { regionOf, visibleRegions } from "../src/envi9/game/lockdown/views.ts";

const levels = NIGHTS.map(({ night }) => levelFor(night));
const arkham = levels.find(level => level.width === 31);

/** Floor a grown-up can stand on: no walls, cover or gate, nothing inside the cell, and vents only when asked. */
function floor(level, vents) {
  const tiles = new Set();
  const cell = level.regions.find(region => region.name === "Cell 09")?.tiles ?? [];
  level.plan.forEach((row, z) => [...row].forEach((symbol, x) => { if (!"#oGH".includes(symbol) && (vents || symbol !== "v")) tiles.add(z * level.width + x); }));
  cell.forEach(tile => tiles.delete(tile));
  return tiles;
}
const around = (level, tile) => [tile - 1, tile + 1, tile - level.width, tile + level.width];
function reached(level, tiles, from) {
  const seen = new Set([from]);
  for (const tile of seen) for (const next of around(level, tile)) if (tiles.has(next)) seen.add(next);
  return seen;
}

test("The big map is open, connected and has no dead ends, even without vents", () => {
  assert.deepEqual([arkham.width, arkham.height], [31, 27]);
  assert.equal(arkham.regions.filter(region => !region.doorway).length, 18, "15 rooms, two galleries and the cell");
  const tiles = floor(arkham, false);
  const start = Math.round(arkham.start.z / 2.65) * 31 + Math.round(arkham.start.x / 2.65);
  assert.equal(reached(arkham, tiles, start).size, tiles.size);
  for (const tile of tiles) assert.ok(around(arkham, tile).filter(next => tiles.has(next)).length > 1, `Tile ${tile % 31}, ${Math.floor(tile / 31)} has two ways out`);
  // Losing any one tile, to a closed door or to Batman, never cuts the building in two.
  for (const closed of tiles) {
    const rest = new Set(tiles); rest.delete(closed);
    const from = rest.values().next().value;
    assert.equal(reached(arkham, rest, from).size, rest.size, `Closing ${closed % 31}, ${Math.floor(closed / 31)} leaves one building`);
  }
});

// Low cover blocks steps but not sight, so it counts as open here.
test("No straight run along the big map is longer than 16 tiles", () => {
  const rows = [...arkham.plan, ...[...arkham.plan[0]].map((_, x) => arkham.plan.map(row => row[x]).join(""))];
  assert.equal(Math.max(...rows.flatMap(row => row.split(/[#G]/).map(run => run.length))), 16);
});

test("Every stop, patrol tile and spawn has room for a whole body", () => {
  for (const level of levels) {
    for (const loop of level.patrols) for (const [x, z] of loop) assert.ok(fits(level, at(x, z), BODY, false), `Night ${level.night}: patrol tile ${x}, ${z}`);
    for (const stop of level.stops) assert.ok(findRoute(level, level.start, stop, true).length, `Night ${level.night}: ${stop.kind} can be reached`);
    assert.ok(fits(level, level.start, BODY, false));
    for (const kind of new Set(level.tasks)) assert.equal(level.stops.filter(stop => stop.kind === kind).length, 1, `Night ${level.night}: one ${kind}`);
    assert.equal(level.stops.filter(stop => stop.kind === "c").length, 3);
  }
});

test("Rooms hidden to save drawing are never ones the player could see into", () => {
  const seed = { seed: 9 };
  for (const level of levels.slice(0, 2)) {
    const tiles = level.regions.flatMap(region => region.tiles);
    const somewhere = () => {
      const tile = tiles[Math.floor(nextRandom(seed) * tiles.length)];
      const p = at(tile % level.width, Math.floor(tile / level.width));
      return { x: p.x + (nextRandom(seed) - .5) * 2.5, z: p.z + (nextRandom(seed) - .5) * 2.5 };
    };
    let lines = 0, drawn = 0;
    for (let i = 0; i < 12_000; i++) {
      const eye = somewhere(), spot = somewhere();
      if (!sightClear(level, eye, spot, { gate: true, vents: true })) continue;
      const rooms = visibleRegions(level, eye, heading(eye, spot) + (nextRandom(seed) - .5) * 1.4, .8);
      assert.ok(rooms.has(regionOf(level, spot)));
      lines++; drawn += rooms.size;
    }
    assert.ok(lines > 300);
    assert.ok(drawn / lines < level.regions.length * .4, "Most of the building is skipped");
  }
});

test("Drawing resolution drops when frames are slow and comes back when they are not", () => {
  const pace = createPace();
  const run = (ms, seconds) => { let changes = 0; for (let t = 0; t < seconds * 1000; t += ms) if (pace.frame(ms)) changes++; return changes; };
  run(33, 2);
  assert.ok(pace.scale < 1, "Lower within two seconds");
  run(33, 20);
  assert.equal(pace.scale, PACE.levels.at(-1));
  run(16.7, 60);
  assert.equal(pace.scale, 1, "Fully recovered after a steady minute");
  // A device that is only fast enough at the lower setting must not swing between the two.
  let changes = 0;
  for (let t = 0; t < 180_000;) { const ms = pace.scale === 1 ? 33 : 16.7; if (pace.frame(ms)) changes++; t += ms; }
  assert.ok(changes <= 11, `${changes} changes in three minutes`);
  run(16.7, 100);
  const before = pace.scale;
  for (let i = 0; i < 2000; i++) pace.frame(21);
  assert.equal(pace.scale, before, "Between the two thresholds nothing changes");
});
