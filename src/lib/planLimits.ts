import { Plan } from "@/hooks/usePlan";

export const FREE_LIMITS = {
  activeHabits: 3,
  activeGoals: 3,
  activeReminders: 5,
  foodEntriesPerDay: 10,
  insightsHistoryDays: 7,
} as const;

export const STANDARD_LIMITS = {
  insightsHistoryDays: 30,
} as const;

export type LimitKey = keyof typeof FREE_LIMITS;

export function getLimit(plan: Plan, key: LimitKey): number {
  if (plan === "free") return FREE_LIMITS[key];
  // Standard and Premium are unlimited for these caps
  return Infinity;
}

export function isAtLimit(plan: Plan, key: LimitKey, currentCount: number): boolean {
  return currentCount >= getLimit(plan, key);
}

export function getInsightsHistoryDays(plan: Plan): number {
  if (plan === "free") return FREE_LIMITS.insightsHistoryDays;
  if (plan === "standard") return STANDARD_LIMITS.insightsHistoryDays;
  return 365; // premium
}
