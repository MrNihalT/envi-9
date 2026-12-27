/** Shapes of the public scoreboard API. Every response is wrapped in an {@link ApiEnvelope}. */

export type FieldIssue = { field: string; message: string };

export type ApiEnvelope<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string; details?: FieldIssue[] } };

/** GET /api/leaderboard: the top players, one entry each (their best score). Never includes PINs. */
export type LeaderboardEntry = {
  rank: number;
  playerName: string;
  college: string;
  score: number;
  submittedAt: string;
  submittedAtIst?: string;
};
export type LeaderboardData = { limit: number; leaderboard: LeaderboardEntry[] };

/** POST /api/sessions: one token per game, valid for one submission within two hours. */
export type GameSession = { sessionToken: string; issuedAt: string; expiresAt: string };

/** POST /api/scores body. The server rejects unknown keys, so build it with exactly these fields. */
export type ScoreSubmission = {
  sessionToken: string;
  playerName: string;
  /** Four digits the player made up. The server keeps only a keyed hash of it. */
  pin: string;
  college: string;
  score: number;
  gameDurationSeconds?: number;
};

/** POST /api/scores response. `leaderboardRank` is null outside the top three. */
export type ScoreResult = {
  playerName: string;
  college: string;
  score: number;
  submittedAt: string;
  isPersonalBest: boolean;
  inTopThree: boolean;
  leaderboardRank: number | null;
  /** The certificate card for this score (see GET /api/cards/:cardId). Absent until the backend issues cards. */
  cardId?: string;
};

/**
 * GET /api/cards/:cardId: the public record behind one certificate card. Never includes the PIN.
 * Ranks are 1-3 or null (not in the top three).
 */
export type CardData = {
  cardId: string;
  /** Seeds the card's pattern; falls back to the card ID. */
  styleSeed?: string;
  playerName: string;
  college: string;
  score: number;
  issuedRank: number | null;
  currentRank?: number | null;
  submittedAt?: string;
  submittedAtIst?: string;
};
