import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Habit {
  id: string;
  title: string;
  icon: string;
  category: "personal" | "professional" | "fitness" | "financial";
  completed: boolean;
  note?: string;
  progress?: number;
}

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // Load habits from Supabase for the current user
  const loadHabits = useCallback(async (uid: string) => {
    try {
      const today = new Date().toISOString().split("T")[0];
      
      const { data, error } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", uid)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Error loading habits:", error);
        return;
      }

      if (data) {
        const mappedHabits: Habit[] = data.map((h) => ({
          id: h.id,
          title: h.title,
          icon: h.icon,
          category: h.category as Habit["category"],
          completed: h.completed,
          note: h.note || undefined,
          progress: h.completed ? 100 : 0,
        }));
        setHabits(mappedHabits);
      }
    } catch (err) {
      console.error("Failed to load habits:", err);
    }
  }, []);

  // Initialize: check auth and load habits
  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        setUserId(user.id);
        await loadHabits(user.id);
      }
      setIsLoading(false);
    };

    init();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_OUT") {
        setHabits([]);
        setUserId(null);
      } else if (session?.user) {
        setUserId(session.user.id);
        await loadHabits(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [loadHabits]);

  // Add a new habit
  const addHabit = useCallback(async (habit: Omit<Habit, "id" | "completed" | "progress">) => {
    if (!userId) return null;

    const { data, error } = await supabase
      .from("habits")
      .insert({
        user_id: userId,
        title: habit.title,
        icon: habit.icon,
        category: habit.category,
        note: habit.note || null,
        completed: false,
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding habit:", error);
      return null;
    }

    if (data) {
      const newHabit: Habit = {
        id: data.id,
        title: data.title,
        icon: data.icon,
        category: data.category as Habit["category"],
        completed: data.completed,
        note: data.note || undefined,
        progress: 0,
      };
      setHabits((prev) => [...prev, newHabit]);
      return newHabit;
    }

    return null;
  }, [userId]);

  // Update habit completion status
  const toggleComplete = useCallback(async (habitId: string) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit || !userId) return;

    const newCompleted = !habit.completed;

    // Optimistic update
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habitId
          ? { ...h, completed: newCompleted, progress: newCompleted ? 100 : 0 }
          : h
      )
    );

    const { error } = await supabase
      .from("habits")
      .update({
        completed: newCompleted,
        completed_at: newCompleted ? new Date().toISOString() : null,
      })
      .eq("id", habitId)
      .eq("user_id", userId);

    if (error) {
      console.error("Error updating habit:", error);
      // Revert on error
      setHabits((prev) =>
        prev.map((h) =>
          h.id === habitId
            ? { ...h, completed: habit.completed, progress: habit.completed ? 100 : 0 }
            : h
        )
      );
    }
  }, [habits, userId]);

  // Update habit progress
  const setProgress = useCallback((habitId: string, progress: number) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, progress } : h))
    );
  }, []);

  // Delete a habit
  const deleteHabit = useCallback(async (habitId: string) => {
    if (!userId) return;

    const { error } = await supabase
      .from("habits")
      .delete()
      .eq("id", habitId)
      .eq("user_id", userId);

    if (error) {
      console.error("Error deleting habit:", error);
      return;
    }

    setHabits((prev) => prev.filter((h) => h.id !== habitId));
  }, [userId]);

  // Refresh habits from database
  const refreshHabits = useCallback(async () => {
    if (userId) {
      await loadHabits(userId);
    }
  }, [userId, loadHabits]);

  return {
    habits,
    isLoading,
    userId,
    addHabit,
    toggleComplete,
    setProgress,
    deleteHabit,
    refreshHabits,
  };
}
