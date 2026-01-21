import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { AppNotification } from "@/hooks/useNotifications";
import { Check, X } from "lucide-react";

const filterTabs = [
  { id: "all", label: "All" },
  { id: "reminder", label: "Reminders" },
  { id: "micro_challenge", label: "Challenges" },
  { id: "insight", label: "Insights" },
];

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onUpdate: (next: AppNotification[]) => void;
}

export function NotificationCenter({
  isOpen,
  onClose,
  notifications,
  onUpdate,
}: NotificationCenterProps) {
  const [activeTab, setActiveTab] = useState("all");

  const filtered = useMemo(() => {
    return notifications.filter((item) => {
      if (item.archived) return false;
      if (activeTab === "all") return true;
      return item.type === activeTab;
    });
  }, [notifications, activeTab]);

  const grouped = useMemo(() => {
    const groups: Record<string, AppNotification[]> = {};
    filtered.forEach((item) => {
      const dateKey = new Date(item.created_at).toDateString();
      groups[dateKey] = groups[dateKey] || [];
      groups[dateKey].push(item);
    });
    return groups;
  }, [filtered]);

  const markRead = async (id: string) => {
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    onUpdate(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const archiveNotification = async (id: string) => {
    await supabase.from("notifications").update({ archived: true }).eq("id", id);
    onUpdate(
      notifications.map((n) => (n.id === id ? { ...n, archived: true } : n))
    );
  };

  const handleChallengeResponse = async (
    notificationId: string,
    status: "accepted" | "declined"
  ) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("micro_challenge_participation").insert({
      user_id: user.id,
      notification_id: notificationId,
      status,
      responded_at: new Date().toISOString(),
    });
    await markRead(notificationId);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            className="absolute right-0 top-0 h-full w-full max-w-md bg-[#11131a] border-l border-white/10 p-5 overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Notifications</h2>
              <button onClick={onClose} className="text-sm text-white/70">
                Close
              </button>
            </div>

            <div className="flex gap-2 mb-4">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                    activeTab === tab.id
                      ? "bg-white/10 text-white"
                      : "text-white/50"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {Object.keys(grouped).length === 0 && (
              <p className="text-sm text-white/60">No notifications yet.</p>
            )}

            {Object.entries(grouped).map(([date, items]) => (
              <div key={date} className="mb-5">
                <p className="text-xs uppercase text-white/40 mb-2">{date}</p>
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-2xl border border-white/10 p-3 ${
                        item.read ? "bg-white/5" : "bg-white/10"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {item.title}
                          </p>
                          {item.body && (
                            <p className="text-xs text-white/70 mt-1">
                              {item.body}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => archiveNotification(item.id)}
                          className="text-xs text-white/50"
                        >
                          Archive
                        </button>
                      </div>

                      {item.type === "micro_challenge" && (
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => handleChallengeResponse(item.id, "accepted")}
                            className="flex-1 text-xs font-semibold bg-emerald-500/20 text-emerald-200 py-2 rounded-xl flex items-center justify-center gap-1"
                          >
                            <Check className="w-3 h-3" /> Accept
                          </button>
                          <button
                            onClick={() => handleChallengeResponse(item.id, "declined")}
                            className="flex-1 text-xs font-semibold bg-white/10 text-white/70 py-2 rounded-xl flex items-center justify-center gap-1"
                          >
                            <X className="w-3 h-3" /> Decline
                          </button>
                        </div>
                      )}

                      {!item.read && (
                        <button
                          onClick={() => markRead(item.id)}
                          className="text-xs text-white/60 mt-2"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
