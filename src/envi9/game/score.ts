import { comboMultiplier, GAME_CONFIG as C, SCORE } from "./config";
import type { Game, Results } from "./state";

const BEST_KEY = "envi9-joker-best";

/** The leaderboard only takes whole scores up to `SCORE.max`. */
export function addScore(g: Game, points: number) {
  g.score = Math.min(SCORE.max, g.score + points);
}

/** Counts one hit on an enemy and returns the points it earned. */
export function scoreHit(g: Game, { precise, extra }: { precise: boolean; extra: boolean }) {
  g.hits++;
  g.combo++;
  g.bestCombo = Math.max(g.bestCombo, g.combo);
  const reward = g.arsenal.reward(g.combo);
  if (reward) {
    g.play("combo");
    g.quip(reward);
  }
  const gain = C.hitPoints * comboMultiplier(g.combo) + (precise ? C.perfectBonus : 0) + (extra ? C.multiBonus : 0);
  addScore(g, gain);
  return gain;
}

/** The final figures, with this device's best score brought up to date. */
export function results(g: Game): Results {
  let best = 0;
  try {
    best = Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    /* storage may be blocked */
  }
  const newBest = g.score > best;
  if (newBest) {
    best = g.score;
    try {
      localStorage.setItem(BEST_KEY, String(g.score));
    } catch {
      /* ignore */
    }
  }
  return {
    score: g.score,
    bestCombo: g.bestCombo,
    hits: g.hits,
    shots: g.shots,
    accuracy: g.shots ? Math.round((g.landed / g.shots) * 100) : 0,
    escaped: g.escaped,
    wounded: g.wounded,
    wave: g.index + 1,
    best,
    newBest,
  };
}
