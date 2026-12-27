import { comboMultiplier, SCORE } from "./config";
import type { Game, Results } from "./state";

const BEST_KEY = "envi9-joker-best";

/** The leaderboard only takes whole scores up to `SCORE.max`. */
export function addScore(g: Pick<Game, "score">, points: number) {
  g.score = Math.min(SCORE.max, g.score + points);
}

type Hit = {
  /** Hit points really taken off: never more than the enemy had left. */
  damage: number;
  bullseye?: boolean;
  /** Not the first enemy this shot hit. */
  extra?: boolean;
  /** This trigger pull has hit the same enemy before, so it raises the combo no further. */
  again?: boolean;
};
/** Counts one hit on an enemy and returns the points it earned. */
export function scoreHit(g: Pick<Game, "score" | "hits" | "combo" | "bestCombo" | "arsenal" | "play" | "quip">, hit: Hit) {
  g.hits++;
  if (!hit.again) {
    g.combo++;
    g.bestCombo = Math.max(g.bestCombo, g.combo);
    const reward = g.arsenal.reward(g.combo);
    if (reward) {
      g.play("combo");
      g.quip(reward);
    }
  }
  const gain =
    Math.round(SCORE.perHp * hit.damage * comboMultiplier(g.combo)) + (hit.bullseye ? SCORE.bullseye : 0) + (hit.extra ? SCORE.extra : 0);
  addScore(g, gain);
  return gain;
}

/** Pays for a cleared street and returns the line that says what for. */
export function scoreStreet(g: Game) {
  const parts: [string, number][] = [["Street clear", SCORE.clear]];
  if (g.lives === g.streetFrom.lives) parts.push(["Untouched", SCORE.unhurt]);
  if (g.pullsLanded - g.streetFrom.pullsLanded >= (g.pulls - g.streetFrom.pulls) * SCORE.sharpAt) parts.push(["Sharp", SCORE.sharp]);
  for (const [, points] of parts) addScore(g, points);
  return parts.map(([word, points]) => word + " +" + points).join(" · ");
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
