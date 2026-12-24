import type { ApiEnvelope, CardData, FieldIssue, GameSession, LeaderboardData, ScoreResult, ScoreSubmission } from "./types";

/** Requests give up after this long. */
export const REQUEST_TIMEOUT_MS = 10_000;

/** Codes the client produces itself, beside the server's own error codes. */
export const CLIENT_ERROR = {
  network: "NETWORK_ERROR",
  timeout: "TIMEOUT",
  aborted: "ABORTED",
  invalidResponse: "INVALID_RESPONSE",
} as const;

/** Any failed request: a server `success: false` envelope, a non-2xx status, a network failure or a non-JSON body. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: FieldIssue[];
  /** Seconds from the Retry-After header, when the browser can read it. */
  readonly retryAfter: number | null;

  constructor(status: number, code: string, message: string, details: FieldIssue[] = [], retryAfter: number | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

function retryAfterSeconds(header: string | null): number | null {
  if (!header) return null;
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return Math.max(0, Math.ceil(seconds));
  const at = Date.parse(header);
  return Number.isNaN(at) ? null : Math.max(0, Math.ceil((at - Date.now()) / 1000));
}

function isFieldIssue(value: unknown): value is FieldIssue {
  return !!value && typeof (value as FieldIssue).field === "string" && typeof (value as FieldIssue).message === "string";
}

type RequestOptions = { method?: "GET" | "POST"; body?: unknown; signal?: AbortSignal };

/** Builds the API client for one base URL. `fetchImpl` lets tests substitute a mock. */
export function createScoreboardClient(base: string, fetchImpl: typeof fetch = (input, init) => fetch(input, init)) {
  async function request<T>(path: string, { method = "GET", body, signal }: RequestOptions = {}): Promise<T> {
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);
    const cancel = () => controller.abort();
    if (signal?.aborted) controller.abort();
    else signal?.addEventListener("abort", cancel, { once: true });
    const failure = () =>
      timedOut
        ? new ApiError(0, CLIENT_ERROR.timeout, "The scoreboard took too long to answer.")
        : signal?.aborted
          ? new ApiError(0, CLIENT_ERROR.aborted, "The request was cancelled.")
          : new ApiError(0, CLIENT_ERROR.network, "Couldn't reach the scoreboard. Check your connection.");

    try {
      let response: Response;
      try {
        response = await fetchImpl(base + path, {
          method,
          headers: body === undefined ? { Accept: "application/json" } : { Accept: "application/json", "Content-Type": "application/json" },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: controller.signal,
        });
      } catch {
        throw failure();
      }
      const retryAfter = retryAfterSeconds(response.headers.get("Retry-After"));
      let envelope: ApiEnvelope<T> | null;
      try {
        envelope = (await response.json()) as ApiEnvelope<T> | null;
      } catch {
        if (controller.signal.aborted) throw failure();
        throw new ApiError(response.status, CLIENT_ERROR.invalidResponse, "The scoreboard sent an unexpected response.", [], retryAfter);
      }
      if (response.ok && envelope && envelope.success === true && "data" in envelope) return envelope.data;
      const error = envelope && envelope.success === false && envelope.error ? envelope.error : null;
      throw new ApiError(
        response.status,
        typeof error?.code === "string" && error.code ? error.code : `HTTP_${response.status}`,
        typeof error?.message === "string" && error.message ? error.message : `The scoreboard answered with status ${response.status}.`,
        Array.isArray(error?.details) ? error.details.filter(isFieldIssue) : [],
        retryAfter,
      );
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", cancel);
    }
  }

  return {
    /** Public top three. `leaderboard` is empty before anyone has played. */
    getLeaderboard: (signal?: AbortSignal) => request<LeaderboardData>("/api/leaderboard", { signal }),
    /** Call when a game starts. One token covers one submission. */
    startGameSession: () => request<GameSession>("/api/sessions", { method: "POST" }),
    /** Sends exactly the allowed keys; the server rejects anything else. */
    submitScore: (payload: ScoreSubmission) => {
      const body: ScoreSubmission = {
        sessionToken: payload.sessionToken,
        playerName: payload.playerName,
        phone: payload.phone,
        college: payload.college,
        score: payload.score,
      };
      if (payload.gameDurationSeconds !== undefined) body.gameDurationSeconds = payload.gameDurationSeconds;
      return request<ScoreResult>("/api/scores", { method: "POST", body });
    },
    /** Public certificate record. Unknown IDs fail with CARD_NOT_FOUND (404). */
    getCard: (cardId: string, signal?: AbortSignal) => request<CardData>(`/api/cards/${encodeURIComponent(cardId)}`, { signal }),
  };
}
