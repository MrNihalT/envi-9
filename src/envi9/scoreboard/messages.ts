// The .ts extension lets node --test load this module directly (tests/scoreboard.test.mjs).
import { ApiError, CLIENT_ERROR } from "./client.ts";
import type { FieldErrors, FieldName } from "./validation";

const FIELDS: readonly FieldName[] = ["playerName", "phone", "college"];

export type SubmitFailure = {
  message: string;
  /** Messages placed beside their form fields. */
  fieldErrors: FieldErrors;
  /** This game can no longer be submitted (session used, expired or too short). */
  lock: boolean;
  /** A connection problem: offer a retry and keep the form values. */
  retry: boolean;
  /** Seconds to wait before another attempt (rate limits). */
  waitSeconds: number;
};

const failure = (message: string, extra: Partial<SubmitFailure> = {}): SubmitFailure => ({
  message,
  fieldErrors: {},
  lock: false,
  retry: false,
  waitSeconds: 0,
  ...extra,
});

/** Turns a failed submission into the copy and form state the player sees. */
export function describeSubmitError(error: unknown): SubmitFailure {
  if (!(error instanceof ApiError)) return failure("Something went wrong saving your score. Please try again.");
  switch (error.code) {
    case "VALIDATION_ERROR": {
      const fieldErrors: FieldErrors = {};
      const other: string[] = [];
      for (const issue of error.details) {
        if ((FIELDS as readonly string[]).includes(issue.field)) fieldErrors[issue.field as FieldName] ??= issue.message;
        else other.push(issue.message);
      }
      const message = other.length
        ? `This score couldn't be saved: ${other.join(" ")}`
        : Object.keys(fieldErrors).length
          ? "Check the highlighted details."
          : error.message;
      return failure(message, { fieldErrors });
    }
    case "GAME_TOO_SHORT":
      return failure("That game was too short to count.", { lock: true });
    case "INVALID_SESSION":
      return failure("Please play a new game to submit a score.", { lock: true });
    case "SESSION_ALREADY_USED":
      return failure("This game's score has already been submitted.", { lock: true });
    case "RATE_LIMITED":
    case "TOO_MANY_SUBMISSIONS":
      return failure("Too many attempts, wait a minute and try again.", { waitSeconds: error.retryAfter ?? 60 });
    case "SUBMISSIONS_UNAVAILABLE":
      return failure("Score submission is temporarily unavailable.", { retry: true });
    case CLIENT_ERROR.network:
    case CLIENT_ERROR.timeout:
      return failure("Couldn't reach the scoreboard. Check your connection and retry. Your details are still here.", { retry: true });
    default:
      // INVALID_JSON, INVALID_DURATION, PAYLOAD_TOO_LARGE, UNSUPPORTED_MEDIA_TYPE and unknown codes point to a client bug.
      return failure("Something went wrong saving your score. Please try again.", { retry: true });
  }
}

export type CardLookup = { kind: "notfound" } | { kind: "error"; message: string };

/** Turns a failed card lookup into the verify page's state. Only CARD_NOT_FOUND means "not issued by ENVI 9". */
export function describeCardError(error: unknown): CardLookup {
  if (error instanceof ApiError && error.code === "CARD_NOT_FOUND") return { kind: "notfound" };
  if (error instanceof ApiError && (error.code === CLIENT_ERROR.network || error.code === CLIENT_ERROR.timeout))
    return { kind: "error", message: "Couldn't reach ENVI's records. Check your connection and try again." };
  if (error instanceof ApiError && (error.code === "RATE_LIMITED" || error.status === 429))
    return { kind: "error", message: "Too many checks at once. Wait a minute and try again." };
  return { kind: "error", message: "ENVI's records couldn't be checked right now. Try again in a moment." };
}
