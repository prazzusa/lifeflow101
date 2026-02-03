import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useWaterLogs(date?: string) {
  const targetDate = date || new Date().toISOString().split('T')[0];

  return useQuery({
    queryKey: ["water-logs", targetDate],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from("water_logs")
        .select("*")
        .eq("user_id", user.id)
        .eq("log_date", targetDate)
        .order("logged_at", { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });
}

export function useDailyWaterTotal(date?: string) {
  const targetDate = date || new Date().toISOString().split('T')[0];

  return useQuery({
    queryKey: ["water-logs", targetDate, "total"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return 0;

      const { data, error } = await supabase
        .from("water_logs")
        .select("amount_ml")
        .eq("user_id", user.id)
        .eq("log_date", targetDate);

      if (error) throw error;
      
      const total = data?.reduce((sum, log) => sum + log.amount_ml, 0) || 0;
      return total;
    },
  });
}
