import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, differenceInDays, parseISO } from "date-fns";

export function useStreak() {
  const [streak, setStreak] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [lastCheckIn, setLastCheckIn] = useState<string | null>(null);

  useEffect(() => {
    const calculateStreak = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setIsLoading(false);
        return;
      }

      // Get all check-ins ordered by date descending
      const { data: checkIns, error } = await supabase
        .from("check_ins")
        .select("check_in_date")
        .eq("user_id", user.id)
        .order("check_in_date", { ascending: false });

      if (error || !checkIns || checkIns.length === 0) {
        setStreak(0);
        setIsLoading(false);
        return;
      }

      // Calculate streak
      const today = format(new Date(), "yyyy-MM-dd");
      const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd");
      
      const uniqueDates = [...new Set(checkIns.map(c => c.check_in_date))].sort().reverse();
      
      if (uniqueDates.length === 0) {
        setStreak(0);
        setIsLoading(false);
        return;
      }

      setLastCheckIn(uniqueDates[0]);

      // Check if most recent check-in is today or yesterday
      const mostRecent = uniqueDates[0];
      if (mostRecent !== today && mostRecent !== yesterday) {
        // Streak is broken
        setStreak(0);
        setIsLoading(false);
        return;
      }

      // Count consecutive days
      let currentStreak = 1;
      for (let i = 1; i < uniqueDates.length; i++) {
        const prevDate = parseISO(uniqueDates[i - 1]);
        const currDate = parseISO(uniqueDates[i]);
        const diff = differenceInDays(prevDate, currDate);
        
        if (diff === 1) {
          currentStreak++;
        } else {
          break;
        }
      }

      setStreak(currentStreak);
      setIsLoading(false);
    };

    calculateStreak();
  }, []);

  return { streak, isLoading, lastCheckIn };
}
