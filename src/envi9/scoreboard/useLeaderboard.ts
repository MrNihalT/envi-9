import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, CLIENT_ERROR, getLeaderboard, type LeaderboardEntry } from "./api";

/** Never poll faster than this. */
const MIN_POLL_MS = 30_000;

export type LeaderboardState = { entries: LeaderboardEntry[] | null; error: ApiError | null; loading: boolean };

/**
 * Loads the top three on mount and whenever `refreshKey` changes, then refreshes while the page is visible
 * (paused while the tab is hidden, caught up when it returns).
 */
export function useLeaderboard({ refreshKey = 0, pollMs = 45_000 }: { refreshKey?: number; pollMs?: number } = {}) {
  const [state, setState] = useState<LeaderboardState>({ entries: null, error: null, loading: true });
  const request = useRef<AbortController | null>(null);
  const loadedAt = useRef(0);

  const load = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    loadedAt.current = Date.now();
    setState(previous => ({ ...previous, loading: true }));
    try {
      const data = await getLeaderboard(controller.signal);
      if (!controller.signal.aborted) setState({ entries: data.leaderboard, error: null, loading: false });
    } catch (error) {
      if (controller.signal.aborted) return;
      const apiError = error instanceof ApiError ? error : new ApiError(0, CLIENT_ERROR.invalidResponse, "Couldn't read the leaderboard.");
      setState(previous => ({ entries: previous.entries, error: apiError, loading: false }));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  useEffect(() => {
    const interval = Math.max(MIN_POLL_MS, pollMs);
    const tick = () => {
      // A little slack so timer jitter does not skip a whole cycle.
      if (!document.hidden && Date.now() - loadedAt.current >= interval - 1000) void load();
    };
    const timer = window.setInterval(tick, interval);
    document.addEventListener("visibilitychange", tick);
    const active = request;
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      active.current?.abort();
    };
  }, [load, pollMs]);

  return { ...state, refresh: load };
}
