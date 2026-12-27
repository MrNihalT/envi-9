/** Client-side copies of the server's rules, for instant feedback. The server stays the authority. */

export const LIMITS = { playerName: 50, college: 120, pin: 4, score: 1_000_000, duration: 3600 } as const;

export type PlayerFields = { playerName: string; pin: string; college: string };
export type FieldName = keyof PlayerFields;
export type FieldErrors = Partial<Record<FieldName, string>>;

/** The first PINs anyone would try: 0000, 1111, 1234, 4321 and similar. */
function isEasyPin(pin: string): boolean {
  const steps = new Set([...pin].slice(1).map((digit, i) => Number(digit) - Number(pin[i])));
  return steps.size === 1 && Math.abs([...steps][0]) <= 1;
}

/** Why a PIN fails the server's rule, phrased for the player; null when it passes. */
function pinProblem(pin: string): string | null {
  if (!pin) return "Make up a 4-digit PIN.";
  if (/[^0-9]/.test(pin)) return "Digits only, please.";
  if (pin.length !== LIMITS.pin) return `Need ${LIMITS.pin} digits, you have ${pin.length}.`;
  return isEasyPin(pin) ? "Too easy to guess. Pick another." : null;
}

/** The specific problem with one field, or null. Same rules as the server; the server stays the authority. */
export function fieldProblem(field: FieldName, raw: string): string | null {
  if (field === "pin") return pinProblem(raw.trim());
  const value = raw.trim();
  if (field === "playerName") {
    if (!value) return "Sign your name first.";
    return value.length > LIMITS.playerName ? `That's ${value.length} characters. Keep it to ${LIMITS.playerName}.` : null;
  }
  if (!value) return "Which college are you from?";
  return value.length > LIMITS.college ? `That's ${value.length} characters. Keep it to ${LIMITS.college}.` : null;
}

/** Validates and trims the form. `clean` is only complete when `errors` is empty. */
export function validatePlayer(values: PlayerFields): { errors: FieldErrors; clean: PlayerFields } {
  const errors: FieldErrors = {};
  for (const field of ["playerName", "pin", "college"] as const) {
    const problem = fieldProblem(field, values[field]);
    if (problem) errors[field] = problem;
  }
  return {
    errors,
    clean: { playerName: values.playerName.trim(), pin: values.pin.trim(), college: values.college.trim() },
  };
}

export const isValidScore = (score: number) => Number.isInteger(score) && score >= 0 && score <= LIMITS.score;

/** Whole seconds between the game's start and end, within the server's 1–3600 range. */
export const gameDuration = (startedAt: number, endedAt: number) =>
  Math.min(LIMITS.duration, Math.max(1, Math.round((endedAt - startedAt) / 1000)));
