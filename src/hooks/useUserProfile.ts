import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getUserScopedItem } from "@/lib/userStorage";

export interface UserProfile {
  focusAreas: string[];
  fitnessGoal: string | null;
  heightValue: number | null;
  heightUnit: string | null;
  currentWeightValue: number | null;
  currentWeightUnit: string | null;
  targetWeightValue: number | null;
  targetWeightUnit: string | null;
  activityLevel: string | null;
  experience: string | null;
  timeCommitment: string | null;
  personalHabits: string[];
  professionalHabits: string[];
  commitment: string | null;
}

const defaultProfile: UserProfile = {
  focusAreas: [],
  fitnessGoal: null,
  heightValue: null,
  heightUnit: null,
  currentWeightValue: null,
  currentWeightUnit: null,
  targetWeightValue: null,
  targetWeightUnit: null,
  activityLevel: null,
  experience: null,
  timeCommitment: null,
  personalHabits: [],
  professionalHabits: [],
  commitment: null,
};

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const loadFromStorage = (userId: string) => {
      const savedPrefs = getUserScopedItem("goals360_preferences", userId);
      if (!savedPrefs) return;
      try {
        const parsed = JSON.parse(savedPrefs);
        setProfile({
          focusAreas: parsed.focusAreas || [],
          fitnessGoal: parsed.fitnessGoal || null,
          heightValue: parsed.height?.value || null,
          heightUnit: parsed.height?.unit || null,
          currentWeightValue: parsed.currentWeight?.value || null,
          currentWeightUnit: parsed.currentWeight?.unit || null,
          targetWeightValue: parsed.targetWeight?.value || null,
          targetWeightUnit: parsed.targetWeight?.unit || null,
          activityLevel: parsed.activityLevel || null,
          experience: parsed.experience || null,
          timeCommitment: parsed.timeCommitment || null,
          personalHabits: parsed.personalHabits || [],
          professionalHabits: parsed.professionalHabits || [],
          commitment: parsed.commitment || null,
        });
      } catch (e) {
        console.error("Failed to parse saved preferences:", e);
      }
    };

    // Then try to load from Supabase if authenticated
    const loadFromDatabase = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        setIsAuthenticated(true);
        loadFromStorage(session.user.id);
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("user_id", session.user.id)
          .single();

        if (data && !error) {
          setProfile({
            focusAreas: data.focus_areas || [],
            fitnessGoal: data.fitness_goal,
            heightValue: data.height_value,
            heightUnit: data.height_unit,
            currentWeightValue: data.current_weight_value,
            currentWeightUnit: data.current_weight_unit,
            targetWeightValue: data.target_weight_value,
            targetWeightUnit: data.target_weight_unit,
            activityLevel: data.activity_level,
            experience: data.experience,
            timeCommitment: data.time_commitment,
            personalHabits: data.personal_habits || [],
            professionalHabits: data.professional_habits || [],
            commitment: data.commitment,
          });
        }
      } else {
        setIsAuthenticated(false);
        setProfile(defaultProfile);
      }
      setIsLoading(false);
    };

    loadFromDatabase();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session?.user);
      if (session?.user) {
        loadFromStorage(session.user.id);
        loadFromDatabase();
      } else {
        setProfile(defaultProfile);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const hasFitness = profile.focusAreas.includes("fitness");
  const hasPersonal = profile.focusAreas.includes("personal");
  const hasProfessional = profile.focusAreas.includes("professional");

  return {
    profile,
    isLoading,
    isAuthenticated,
    hasFitness,
    hasPersonal,
    hasProfessional,
  };
}
