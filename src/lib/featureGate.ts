import { Plan, planMeets } from "@/hooks/usePlan";

export type FeatureKey =
  // Standard tier
  | "unlimited_habits"
  | "unlimited_goals"
  | "unlimited_reminders"
  | "usda_food_search"
  | "custom_foods"
  | "favorite_foods"
  | "full_exercise_library"
  | "inbody_logging"
  | "alcohol_tracker"
  | "memory_lane"
  | "morning_mindset"
  | "weekly_goals_summary"
  | "data_export"
  | "insights_30_day"
  // Premium tier
  | "ai_weekly_digest"
  | "ai_mood_correlations"
  | "ai_adaptive_suggestions"
  | "ai_behavioral_analysis"
  | "ai_narratives"
  | "ai_discover"
  | "voice_reflection"
  | "micro_challenges"
  | "insights_unlimited"
  | "health_integrations"
  | "advanced_personalization"
  | "virtual_pet";

export const FEATURES: Record<FeatureKey, { plan: Plan; label: string; blurb: string }> = {
  unlimited_habits: { plan: "standard", label: "Unlimited habits", blurb: "Track as many habits as you want." },
  unlimited_goals: { plan: "standard", label: "Unlimited goals", blurb: "Set goals across every life area." },
  unlimited_reminders: { plan: "standard", label: "Unlimited reminders", blurb: "Schedule everything you need." },
  usda_food_search: { plan: "standard", label: "USDA food search", blurb: "Search 300k+ foods with verified nutrition." },
  custom_foods: { plan: "standard", label: "Custom foods", blurb: "Save your own meals and recipes." },
  favorite_foods: { plan: "standard", label: "Favorite foods", blurb: "Quick-log meals you eat often." },
  full_exercise_library: { plan: "standard", label: "Full exercise library", blurb: "250+ exercises with auto-calorie estimates." },
  inbody_logging: { plan: "standard", label: "Body composition", blurb: "Track weight, SMM, body fat, and water." },
  alcohol_tracker: { plan: "standard", label: "Alcohol tracker", blurb: "Mindful drink logging with BAC estimates." },
  memory_lane: { plan: "standard", label: "Memory Lane", blurb: "Revisit your past reflections." },
  morning_mindset: { plan: "standard", label: "Morning Mindset", blurb: "Adaptive prompts to start your day." },
  weekly_goals_summary: { plan: "standard", label: "Weekly goals summary", blurb: "Automated review inside reflections." },
  data_export: { plan: "standard", label: "Data export", blurb: "Export everything as CSV." },
  insights_30_day: { plan: "standard", label: "30-day insights", blurb: "See a full month of trends." },

  ai_weekly_digest: { plan: "premium", label: "Weekly AI digest", blurb: "A warm summary of your week, written for you." },
  ai_mood_correlations: { plan: "premium", label: "Mood correlations", blurb: "AI patterns between your mood and your habits." },
  ai_adaptive_suggestions: { plan: "premium", label: "Adaptive suggestions", blurb: "Habit ideas tuned to what's working for you." },
  ai_behavioral_analysis: { plan: "premium", label: "Behavioral analysis", blurb: "Deep dive into what helps and what holds you back." },
  ai_narratives: { plan: "premium", label: "AI narratives", blurb: "Monthly stories built from your reflections." },
  ai_discover: { plan: "premium", label: "Personalized Discover", blurb: "Tips chosen for your week, not everyone's." },
  voice_reflection: { plan: "premium", label: "Voice reflection", blurb: "Speak your mind. We transcribe and tag the mood." },
  micro_challenges: { plan: "premium", label: "Micro-challenges", blurb: "Tiny pushes from the AI when you need them." },
  insights_unlimited: { plan: "premium", label: "Unlimited history", blurb: "Custom date ranges across every insight." },
  health_integrations: { plan: "premium", label: "Health integrations", blurb: "Sync with Apple Health and Google Fit." },
  advanced_personalization: { plan: "premium", label: "Advanced personalization", blurb: "AI tone, persona, and accent color." },
  virtual_pet: { plan: "premium", label: "Virtual pet", blurb: "A companion that grows with your habits." },
};

export function canUse(currentPlan: Plan, feature: FeatureKey): boolean {
  return planMeets(currentPlan, FEATURES[feature].plan);
}

export function requiredPlan(feature: FeatureKey): Plan {
  return FEATURES[feature].plan;
}
