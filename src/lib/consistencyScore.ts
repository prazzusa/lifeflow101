import { format, subDays } from "date-fns";

/**
 * Calm-by-design consistency score.
 *
 * Instead of a brittle "current streak" that resets to zero on a single miss,
 * this returns how many of the last `windowDays` days had at least one entry.
 * Aligns with the project's "no aggressive streaks" principle.
 */
export function calculateConsistency(
  dates: Iterable<string>,
  windowDays: number = 7
): { score: number; label: string; days: boolean[] } {
  const dateSet = new Set(dates);
  const today = new Date();

  const days: boolean[] = [];
  for (let i = windowDays - 1; i >= 0; i--) {
    days.push(dateSet.has(format(subDays(today, i), "yyyy-MM-dd")));
  }

  const score = days.filter(Boolean).length;
  const label =
    score === windowDays
      ? "Perfect week"
      : score >= Math.ceil(windowDays * 0.7)
      ? "Strong rhythm"
      : score >= Math.ceil(windowDays * 0.4)
      ? "Building consistency"
      : score > 0
      ? "Getting started"
      : "Begin again";

  return { score, label, days };
}
