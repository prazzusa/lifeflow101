import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

const MILESTONES = [7, 30, 100] as const;

interface StreakData {
  currentStreak: number;
  bestStreak: number;
  isLoading: boolean;
  lastCheckIn: string | null;
  hasCheckedInToday: boolean;
  refreshStreak: () => Promise<number>;
}

export function useStreak(): StreakData {
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [lastCheckIn, setLastCheckIn] = useState<string | null>(null);
  const [hasCheckedInToday, setHasCheckedInToday] = useState(false);

  const calculateStreaks = useCallback(async (): Promise<number> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsLoading(false);
        return 0;
      }

      // Fetch all check-in dates for this user, ordered by date descending
      const { data: checkIns, error } = await supabase
        .from("check_ins")
        .select("check_in_date")
        .eq("user_id", user.id)
        .order("check_in_date", { ascending: false });

      if (error) {
        console.error("Error fetching check-ins:", error);
        setIsLoading(false);
        return 0;
      }

      if (!checkIns || checkIns.length === 0) {
        setCurrentStreak(0);
        setBestStreak(0);
        setLastCheckIn(null);
        setHasCheckedInToday(false);
        setIsLoading(false);
        return 0;
      }

      // Get unique dates (in case of multiple check-ins per day)
      const uniqueDates = [...new Set(checkIns.map(c => c.check_in_date))].sort((a, b) => 
        new Date(b).getTime() - new Date(a).getTime()
      );

      setLastCheckIn(uniqueDates[0]);

      // Check if user has checked in today
      const today = new Date().toISOString().split("T")[0];
      const checkedInToday = uniqueDates[0] === today;
      setHasCheckedInToday(checkedInToday);

      // Calculate current streak
      let current = 0;
      const todayDate = new Date(today);
      
      // Start from today or yesterday depending on if checked in today
      let checkDate = new Date(todayDate);
      if (!checkedInToday) {
        // If not checked in today, streak can only continue if last check-in was yesterday
        const yesterday = new Date(todayDate);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];
        
        if (uniqueDates[0] !== yesterdayStr) {
          // Streak is broken
          current = 0;
        } else {
          // Start counting from yesterday
          checkDate = yesterday;
          for (const dateStr of uniqueDates) {
            const expectedDate = checkDate.toISOString().split("T")[0];
            if (dateStr === expectedDate) {
              current++;
              checkDate.setDate(checkDate.getDate() - 1);
            } else if (new Date(dateStr) < checkDate) {
              // Missed a day, streak ends here
              break;
            }
          }
        }
      } else {
        // Checked in today, count consecutive days
        for (const dateStr of uniqueDates) {
          const expectedDate = checkDate.toISOString().split("T")[0];
          if (dateStr === expectedDate) {
            current++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else if (new Date(dateStr) < checkDate) {
            // Missed a day, streak ends here
            break;
          }
        }
      }

      setCurrentStreak(current);

      // Calculate best streak by going through all dates chronologically
      const sortedDatesAsc = [...uniqueDates].sort((a, b) => 
        new Date(a).getTime() - new Date(b).getTime()
      );

      let best = 0;
      let tempStreak = 1;

      for (let i = 1; i < sortedDatesAsc.length; i++) {
        const prevDate = new Date(sortedDatesAsc[i - 1]);
        const currDate = new Date(sortedDatesAsc[i]);
        
        // Check if dates are consecutive
        prevDate.setDate(prevDate.getDate() + 1);
        
        if (prevDate.toISOString().split("T")[0] === currDate.toISOString().split("T")[0]) {
          tempStreak++;
        } else {
          best = Math.max(best, tempStreak);
          tempStreak = 1;
        }
      }
      best = Math.max(best, tempStreak);

      // Current streak might be the best
      best = Math.max(best, current);

      setBestStreak(best);
      setIsLoading(false);
      
      return current;
    } catch (err) {
      console.error("Failed to calculate streaks:", err);
      setIsLoading(false);
      return 0;
    }
  }, []);

  useEffect(() => {
    calculateStreaks();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      calculateStreaks();
    });

    return () => subscription.unsubscribe();
  }, [calculateStreaks]);

  return {
    currentStreak,
    bestStreak,
    isLoading,
    lastCheckIn,
    hasCheckedInToday,
    refreshStreak: calculateStreaks,
  };
}

export { MILESTONES };
