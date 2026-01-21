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

    const fetchHabits = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const { data: session } = await supabase.auth.getSession();
        if (!session.session?.user) {
          if (isMounted) {
            setHabits([]);
          }
          return;
        }

        const { data, error } = await supabase
          .from("habits")
          .select("id, title, icon, category, completed, completed_at, note")
          .eq("user_id", session.session.user.id)
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }

        if (isMounted) {
          setHabits(data || []);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || "Unable to load habits.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchHabits();

    return () => {
      isMounted = false;
    };
  }, []);

  return { habits, isLoading, error };
}
