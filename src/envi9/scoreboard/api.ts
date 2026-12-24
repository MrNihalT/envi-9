/// <reference types="vite/client" />
import { createScoreboardClient } from "./client";
import { PRODUCTION_SCOREBOARD_API } from "./endpoint";

/**
 * Where the browser sends scoreboard requests. The Worker only accepts the festival's own origins, so the dev
 * server calls a relative `/api` that vite.config.ts proxies. Production builds use VITE_SCOREBOARD_API_BASE,
 * or the deployed Worker when it is not set.
 */
export const SCOREBOARD_API_BASE = import.meta.env.DEV
  ? ""
  : ((import.meta.env.VITE_SCOREBOARD_API_BASE as string | undefined)?.trim() || PRODUCTION_SCOREBOARD_API).replace(/\/+$/, "");

export const { getLeaderboard, startGameSession, submitScore, getCard } = createScoreboardClient(SCOREBOARD_API_BASE);
export { ApiError, CLIENT_ERROR } from "./client";
export type { CardData, GameSession, LeaderboardEntry, ScoreResult, ScoreSubmission } from "./types";
