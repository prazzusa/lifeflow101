import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, format, isWithinInterval, parseISO } from "date-fns";

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: string;
  goal_type: "weekly" | "monthly";
  target_value: number;
  current_value: number;
  unit: string | null;
  start_date: string;
  end_date: string;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateGoalInput {
  title: string;
  description?: string;
  category: string;
  goal_type: "weekly" | "monthly";
  target_value: number;
  unit?: string;
}

export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchGoals = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setGoals([]);
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("goals")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setGoals((data as Goal[]) || []);
    } catch (error) {
      console.error("Error fetching goals:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchGoals();
    });

    return () => subscription.unsubscribe();
  }, []);

  const createGoal = async (input: CreateGoalInput) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const now = new Date();
      let startDate: Date;
      let endDate: Date;

      if (input.goal_type === "weekly") {
        startDate = startOfWeek(now, { weekStartsOn: 1 });
        endDate = endOfWeek(now, { weekStartsOn: 1 });
      } else {
        startDate = startOfMonth(now);
        endDate = endOfMonth(now);
      }

      const { data, error } = await supabase
        .from("goals")
        .insert({
          user_id: user.id,
          title: input.title,
          description: input.description || null,
          category: input.category,
          goal_type: input.goal_type,
          target_value: input.target_value,
          unit: input.unit || "times",
          start_date: format(startDate, "yyyy-MM-dd"),
          end_date: format(endDate, "yyyy-MM-dd"),
        })
        .select()
        .single();

      if (error) throw error;
      setGoals(prev => [data as Goal, ...prev]);
      return data as Goal;
    } catch (error) {
      console.error("Error creating goal:", error);
      throw error;
    }
  };

  const updateGoalProgress = async (goalId: string, newValue: number) => {
    try {
      const goal = goals.find(g => g.id === goalId);
      if (!goal) return;

      const completed = newValue >= goal.target_value;
      const { error } = await supabase
        .from("goals")
        .update({
          current_value: newValue,
          completed,
          completed_at: completed ? new Date().toISOString() : null,
        })
        .eq("id", goalId);

      if (error) throw error;
      
      setGoals(prev =>
        prev.map(g =>
          g.id === goalId
            ? { ...g, current_value: newValue, completed, completed_at: completed ? new Date().toISOString() : null }
            : g
        )
      );
    } catch (error) {
      console.error("Error updating goal:", error);
      throw error;
    }
  };

  const deleteGoal = async (goalId: string) => {
    try {
      const { error } = await supabase.from("goals").delete().eq("id", goalId);
      if (error) throw error;
      setGoals(prev => prev.filter(g => g.id !== goalId));
    } catch (error) {
      console.error("Error deleting goal:", error);
      throw error;
    }
  };

  // Filter active goals (within current period)
  const getActiveGoals = (type: "weekly" | "monthly") => {
    const now = new Date();
    return goals.filter(goal => {
      if (goal.goal_type !== type) return false;
      const startDate = parseISO(goal.start_date);
      const endDate = parseISO(goal.end_date);
      return isWithinInterval(now, { start: startDate, end: endDate });
    });
  };

  const weeklyGoals = getActiveGoals("weekly");
  const monthlyGoals = getActiveGoals("monthly");

  return {
    goals,
    weeklyGoals,
    monthlyGoals,
    isLoading,
    createGoal,
    updateGoalProgress,
    deleteGoal,
    refreshGoals: fetchGoals,
  };
}
