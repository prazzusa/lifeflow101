import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface AppNotification {
  id: string;
  type: "reminder" | "micro_challenge" | "weather_alert" | "insight" | string;
  title: string;
  body: string | null;
  created_at: string;
  read: boolean;
  archived: boolean;
  data: any | null;
}

function mapNotification(row: any): AppNotification {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    body: row.message ?? null,
    created_at: row.created_at,
    read: row.read,
    archived: row.archived,
    data: row.metadata ?? null,
  };
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read && !n.archived).length,
    [notifications]
  );

  useEffect(() => {
    let isMounted = true;

    const fetchNotifications = async () => {
      setIsLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (isMounted) {
          setNotifications([]);
          setIsLoading(false);
        }
        return;
      }

      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (isMounted) {
        setNotifications((data || []).map(mapNotification));
        setIsLoading(false);
      }
    };

    fetchNotifications();

    return () => {
      isMounted = false;
    };
  }, []);

  return { notifications, setNotifications, isLoading, unreadCount };
}
