/** Pure simulation: no DOM, rendering, timers or dependencies. Units are seconds. */
export type ChasePhase = "title" | "playing" | "paused" | "won" | "caught";
export type Lane = -1 | 0 | 1;
export type Obstacle = "vent" | "gap" | "sign";
export type Row = { id: number; z: number; lanes: Lane[]; kind: Obstacle; card: Lane; resolved: boolean };
export type Chase = {
  phase: ChasePhase; time: number; lane: Lane; visualLane: number; batLane: number;
  gap: number; cards: number; score: number; jump: number; cooldown: number;
  decoy: number; grace: number; rows: Row[]; spawn: number; serial: number;
  seed: number; hits: number; message: string; messageTime: number;
};
export const ROUND_SECONDS = 60;
export const LANES: Lane[] = [-1, 0, 1];
export const ACTS = ["The getaway", "Rooftop riot", "The last laugh"];
export const makeChase = (seed = 9173): Chase => ({
  phase: "title", time: 0, lane: 0, visualLane: 0, batLane: 0, gap: 72,
  cards: 0, score: 0, jump: 0, cooldown: 0, decoy: 0, grace: 0,
  rows: [], spawn: .8, serial: 0, seed, hits: 0,
  message: "Gotham. Midnight. One very bad idea.", messageTime: 3,
});
function random(s: Chase) {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}
export function move(s: Chase, direction: number) {
  if (s.phase === "playing") s.lane = Math.max(-1, Math.min(1, s.lane + direction)) as Lane;
}
export function jump(s: Chase) {
  if (s.phase === "playing" && s.jump === 0) s.jump = .88;
}
export function decoy(s: Chase) {
  if (s.phase !== "playing" || s.cooldown > 0) return false;
  s.cooldown = 12; s.decoy = 2.2; s.gap = Math.min(100, s.gap + 17);
  s.message = "POOF! Wrong clown, Bats."; s.messageTime = 2.2;
  return true;
}
export function jumpHeight(s: Chase) { return s.jump > 0 ? Math.sin((1 - s.jump / .88) * Math.PI) : 0; }

/** One guaranteed clear lane per row; the first three teach one obstacle at a time. */
function spawnRow(s: Chase) {
  const clear = LANES[Math.floor(random(s) * 3)];
  const candidates = LANES.filter(lane => lane !== clear);
  const kind: Obstacle = s.serial % 5 === 4 ? "sign" : s.serial % 3 === 2 ? "gap" : "vent";
  const lanes = s.time > 20 && random(s) > .35 ? candidates : [candidates[Math.floor(random(s) * 2)]];
  s.rows.push({ id: ++s.serial, z: 3.8, lanes, kind, card: clear, resolved: false });
}

/** Called at a fixed 60 Hz, independent of refresh rate and phone render quality. */
export function stepChase(s: Chase, dt: number) {
  if (s.phase !== "playing") return;
  s.time += dt;
  s.jump = Math.max(0, s.jump - dt);
  s.cooldown = Math.max(0, s.cooldown - dt);
  s.decoy = Math.max(0, s.decoy - dt);
  s.grace = Math.max(0, s.grace - dt);
  s.messageTime = Math.max(0, s.messageTime - dt);
  s.visualLane += (s.lane - s.visualLane) * (1 - Math.exp(-18 * dt));
  s.batLane += (s.visualLane - s.batLane) * (1 - Math.exp(-3 * dt));
  s.gap = Math.max(0, s.gap - (s.decoy > 0 ? 0 : .63 + s.time / 160) * dt);
  s.spawn -= dt;
  if (s.spawn <= 0 && s.time < ROUND_SECONDS - 4) {
    spawnRow(s);
    s.spawn += s.time < 20 ? 1.85 : s.time < 40 ? 1.55 : 1.35;
  }
  for (const row of s.rows) {
    row.z -= dt;
    if (row.z > 0 || row.resolved) continue;
    row.resolved = true;
    // Collision follows the visible position, not an instantly changing target lane.
    const lane = Math.round(s.visualLane) as Lane;
    const blocked = row.lanes.includes(lane);
    const cleared = row.kind !== "sign" && jumpHeight(s) > .35;
    if (blocked && !cleared && s.grace === 0) {
      s.gap = Math.max(0, s.gap - 27); s.hits++; s.grace = 1;
      s.message = row.kind === "gap" ? "BAD LANDING! Batman closes in." : "WHAM! He's getting closer.";
      s.messageTime = 2;
    } else if (lane === row.card) {
      s.cards++; s.gap = Math.min(100, s.gap + 1.6);
      s.message = s.cards % 5 === 0 ? "A full hand. A terrible plan." : "+100 · A little calling card.";
      s.messageTime = 1.2;
    }
  }
  s.rows = s.rows.filter(row => row.z > -.7);
  s.score = s.cards * 100 + Math.floor(s.time) * 10;
  if (s.gap <= 0) { s.phase = "caught"; s.message = "The joke's over."; }
  else if (s.time >= ROUND_SECONDS) { s.time = ROUND_SECONDS; s.phase = "won"; s.score += 500; s.message = "Same time tomorrow, Bats?"; }
}
