import { useCallback, useEffect, useRef, useState } from "react";
import { startGameSession } from "./api";
import { gameDuration } from "./validation";

export type GameSessionState = {
  /** Increments with every game, so a form can reset per game. */
  id: number;
  status: "idle" | "pending" | "ready" | "failed";
  /** Held in memory only, never in storage. */
  token: string | null;
  /** Set once, when the game ends. */
  durationSeconds: number | null;
};

const RETRY_DELAY_MS = 1500;

/**
 * One scoreboard session per game. `begin()` runs when a round starts and fetches a token in the background
 * (one retry), so play never waits on the network. `finish()` freezes the game's duration at game over.
 */
export function useGameSession() {
  const [state, setState] = useState<GameSessionState>({ id: 0, status: "idle", token: null, durationSeconds: null });
  const run = useRef({ id: 0, startedAt: 0, ended: false, timer: 0 });

  const begin = useCallback(() => {
    window.clearTimeout(run.current.timer);
    const id = run.current.id + 1;
    run.current = { id, startedAt: performance.now(), ended: false, timer: 0 };
    setState({ id, status: "pending", token: null, durationSeconds: null });
    const update = (patch: Partial<GameSessionState>) => setState(previous => (previous.id === id ? { ...previous, ...patch } : previous));
    const attempt = (isRetry: boolean) => {
      startGameSession().then(
        session => {
          if (run.current.id === id) update({ status: "ready", token: session.sessionToken });
        },
        () => {
          if (run.current.id !== id) return;
          if (isRetry) update({ status: "failed" });
          else run.current.timer = window.setTimeout(() => attempt(true), RETRY_DELAY_MS);
        },
      );
    };
    attempt(false);
  }, []);

  const finish = useCallback(() => {
    const current = run.current;
    if (!current.id || current.ended) return;
    current.ended = true;
    const durationSeconds = gameDuration(current.startedAt, performance.now());
    setState(previous => (previous.id === current.id ? { ...previous, durationSeconds } : previous));
  }, []);

  useEffect(() => {
    const ref = run;
    return () => {
      // Leaving the game drops any pending token request.
      window.clearTimeout(ref.current.timer);
      ref.current = { ...ref.current, id: ref.current.id + 1 };
    };
  }, []);

  return { session: state, begin, finish };
}
