/** Client-side copies of the server's rules, for instant feedback. The server stays the authority. */

export const LIMITS = { playerName: 50, college: 120, score: 1_000_000, duration: 3600 } as const;

export type PlayerFields = { playerName: string; phone: string; college: string };
export type FieldName = keyof PlayerFields;
export type FieldErrors = Partial<Record<FieldName, string>>;

/** Accepts +91, 91, a leading 0, spaces and dashes; returns the bare 10-digit number, or null. */
export function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/[\s-]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** Why a raw phone entry fails the rule above, phrased for the player; null when it passes. */
function phoneProblem(raw: string): string | null {
  if (!raw.trim()) return "Enter your mobile number.";
  if (normalizePhone(raw)) return null;
  let digits = raw.replace(/[\s-]/g, "");
  if (/[^\d+]/.test(digits) || digits.lastIndexOf("+") > 0) return "Digits only, please.";
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.startsWith("+")) return "Use an Indian (+91) mobile number.";
  else if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length < 10) return `Need 10 digits, you have ${digits.length}.`;
  if (digits.length > 10) return `That's ${digits.length} digits. Need exactly 10.`;
  return "Indian mobiles start with 6, 7, 8 or 9.";
}

/** The specific problem with one field, or null. Same rules as the server; the server stays the authority. */
export function fieldProblem(field: FieldName, raw: string): string | null {
  if (field === "phone") return phoneProblem(raw);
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
  for (const field of ["playerName", "phone", "college"] as const) {
    const problem = fieldProblem(field, values[field]);
    if (problem) errors[field] = problem;
  }
  return {
    errors,
    clean: { playerName: values.playerName.trim(), phone: normalizePhone(values.phone) ?? "", college: values.college.trim() },
  };
}

export const isValidScore = (score: number) => Number.isInteger(score) && score >= 0 && score <= LIMITS.score;

/** Whole seconds between the game's start and end, within the server's 1–3600 range. */
export const gameDuration = (startedAt: number, endedAt: number) =>
  Math.min(LIMITS.duration, Math.max(1, Math.round((endedAt - startedAt) / 1000)));
