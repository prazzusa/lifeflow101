import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface HabitRecord {
  id: string;
  title: string;
  icon: string;
  category: string;
  completed: boolean;
  completed_at: string | null;
  note: string | null;
}

export function useHabits() {
  const [habits, setHabits] = useState<HabitRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    const fetchHabits = async (userId: string) => {
      const { data, error } = await supabase
        .from("habits")
        .select("id, title, icon, category, completed, completed_at, note")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (isMounted) setHabits(data || []);
    };

    const init = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const { data: session } = await supabase.auth.getSession();
        const userId = session.session?.user?.id;
        if (!userId) {
          if (isMounted) setHabits([]);
          return;
        }

        await fetchHabits(userId);

        // Realtime sync across devices
        channel = supabase
          .channel(`habits-${userId}`)
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "habits", filter: `user_id=eq.${userId}` },
            () => {
              fetchHabits(userId).catch(() => {});
            }
          )
          .subscribe();
      } catch (err: any) {
        if (isMounted) setError(err?.message || "Unable to load habits.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    init();

    return () => {
      isMounted = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  return { habits, isLoading, error };
}
