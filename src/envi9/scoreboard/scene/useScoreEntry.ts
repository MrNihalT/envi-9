import { useEffect, useRef, useState } from "react";
import { submitScore, type ScoreResult } from "../api";
import { rememberCard } from "../card/myCards";
import { CARDS_ENABLED } from "../features";
import { describeSubmitError } from "../messages";
import type { GameSessionState } from "../useGameSession";
import { fieldProblem, isValidScore, LIMITS, validatePlayer, type FieldErrors, type FieldName, type PlayerFields } from "../validation";

export const FIELDS: readonly FieldName[] = ["playerName", "pin", "college"];
/** Name and college are remembered on this device. The PIN never is: the next player on a shared screen would see it. */
const REMEMBER_KEY = "envi9-scoreboard-player";

function readRemembered(): PlayerFields {
  try {
    const saved = JSON.parse(localStorage.getItem(REMEMBER_KEY) ?? "{}") as Partial<PlayerFields>;
    return {
      playerName: typeof saved.playerName === "string" ? saved.playerName.slice(0, LIMITS.playerName) : "",
      pin: "",
      college: typeof saved.college === "string" ? saved.college.slice(0, LIMITS.college) : "",
    };
  } catch {
    return { playerName: "", pin: "", college: "" };
  }
}

export type EntryStatus =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "saved"; result: ScoreResult }
  | { kind: "locked"; message: string }
  | { kind: "error"; message: string; retry: boolean; until: number };

export type SubmitOutcome = { outcome: "saved"; result: ScoreResult } | { outcome: "invalid" | "busy" | "failed"; field?: FieldName };

/** Form state for the calling card: values, per-field problems (shown once the player is done with a field) and submission. */
export function useScoreEntry({ score, session }: { score: number; session: GameSessionState }) {
  const [values, setValues] = useState<PlayerFields>(readRemembered);
  const [done, setDone] = useState<Record<FieldName, boolean>>({ playerName: false, pin: false, college: false });
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<EntryStatus>({ kind: "idle" });
  const [now, setNow] = useState(() => Date.now());
  const inFlight = useRef(false);

  const problems = {
    playerName: fieldProblem("playerName", values.playerName),
    pin: fieldProblem("pin", values.pin),
    college: fieldProblem("college", values.college),
  };
  const valid = { playerName: !problems.playerName, pin: !problems.pin, college: !problems.college };
  const shown: FieldErrors = {};
  for (const field of FIELDS) {
    const message = serverErrors[field] ?? (done[field] ? problems[field] : null);
    if (message) shown[field] = message;
  }

  const waiting = status.kind === "error" && status.until > now;
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [waiting]);

  const locked = status.kind === "locked" || session.status === "failed";

  function setValue(field: FieldName, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (serverErrors[field]) setServerErrors((previous) => ({ ...previous, [field]: undefined }));
  }
  /** The player has finished with a field: from now on its problem is shown. */
  function finish(field: FieldName) {
    setDone((previous) => (previous[field] ? previous : { ...previous, [field]: true }));
  }

  async function submit(): Promise<SubmitOutcome> {
    if (inFlight.current || locked || waiting || status.kind === "saved" || !session.token) return { outcome: "busy" };
    setDone({ playerName: true, pin: true, college: true });
    const { errors, clean } = validatePlayer(values);
    const field = FIELDS.find((name) => errors[name]);
    if (field) return { outcome: "invalid", field };
    if (!isValidScore(score)) {
      setStatus({ kind: "locked", message: "This score is outside the range the scoreboard accepts." });
      return { outcome: "failed" };
    }
    inFlight.current = true;
    setStatus({ kind: "submitting" });
    try {
      localStorage.setItem(REMEMBER_KEY, JSON.stringify({ playerName: clean.playerName, college: clean.college }));
    } catch {
      /* storage may be blocked */
    }
    try {
      const result = await submitScore({
        sessionToken: session.token,
        ...clean,
        score,
        ...(session.durationSeconds !== null ? { gameDurationSeconds: session.durationSeconds } : {}),
      });
      // Lets the player reopen this certificate from the leaderboard later on this device.
      if (CARDS_ENABLED) rememberCard(result);
      setStatus({ kind: "saved", result });
      return { outcome: "saved", result };
    } catch (error) {
      const failure = describeSubmitError(error);
      setServerErrors(failure.fieldErrors);
      if (failure.lock) setStatus({ kind: "locked", message: failure.message });
      else {
        const at = Date.now();
        setNow(at);
        setStatus({ kind: "error", message: failure.message, retry: failure.retry, until: at + failure.waitSeconds * 1000 });
      }
      return { outcome: "failed", field: FIELDS.find((name) => failure.fieldErrors[name]) };
    } finally {
      inFlight.current = false;
    }
  }

  return {
    values,
    setValue,
    finish,
    problems,
    valid,
    shown,
    status,
    locked,
    waiting,
    secondsLeft: waiting ? Math.ceil((status.until - now) / 1000) : 0,
    submit,
  };
}
