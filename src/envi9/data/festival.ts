/**
 * Festival calendar shared by the homepage schedule and the /comic edition: one place for the confirmed dates.
 * Event records in events.json refer to these days by `day: 1 | 2`.
 */
export const festivalYear = 2027;

export const festivalDays = [
  { id: 1, date: "Jan 11", label: "School science fest" },
  { id: 2, date: "Jan 12", label: "ENVI events" },
] as const;

export const festivalDateRange = "January 11–12, 2027";

/** "Jan 12, 2027" for a programme day, or null when the record has no day. */
export const dayDate = (day: number | null | undefined) => {
  const entry = festivalDays.find(d => d.id === day);
  return entry ? `${entry.date}, ${festivalYear}` : null;
};
