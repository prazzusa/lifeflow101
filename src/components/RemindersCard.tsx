import { motion, AnimatePresence } from "framer-motion";
import { Bell, Phone, Calendar, CheckCircle2, Clock, Circle, CheckCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Reminder {
  id: string;
  icon: "call" | "calendar" | "task";
  title: string;
  time: string;
  urgent?: boolean;
  completed: boolean;
}

const iconMap = {
  call: Phone,
  calendar: Calendar,
  task: CheckCircle2,
};

export function RemindersCard() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReminders();

    // Listen for reminder updates from AddReminderSheet
    const handleReminderUpdated = () => loadReminders();
    window.addEventListener("reminders-updated", handleReminderUpdated);
    return () => window.removeEventListener("reminders-updated", handleReminderUpdated);
  }, []);

  const loadReminders = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data } = await supabase
          .from('reminders')
          .select('*')
          .eq('user_id', user.id)
          .order('reminder_time', { ascending: true })
          .limit(5);
        
        if (data && data.length > 0) {
          setReminders(data.map(r => ({
            id: r.id,
            icon: r.icon as "call" | "calendar" | "task",
            title: r.title,
            time: new Date(r.reminder_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
            urgent: r.urgent,
            completed: r.completed,
          })));
        }
      }
    } catch (error) {
      console.error('Error loading reminders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleComplete = async (id: string) => {
    const reminder = reminders.find(r => r.id === id);
    if (!reminder) return;

    const wasCompleted = reminder.completed;
    const nextCompleted = !wasCompleted;

    // Optimistic update
    setReminders(prev => prev.map(r =>
      r.id === id ? { ...r, completed: nextCompleted } : r
    ));

    const persist = async (completed: boolean) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      await supabase
        .from('reminders')
        .update({
          completed,
          completed_at: completed ? new Date().toISOString() : null
        })
        .eq('id', id)
        .eq('user_id', user.id);
    };

    try {
      await persist(nextCompleted);

      // Calm undo toast (only when marking complete — undo a misclick)
      if (nextCompleted) {
        toast(`Marked complete · ${reminder.title}`, {
          action: {
            label: "Undo",
            onClick: () => {
              setReminders(prev => prev.map(r =>
                r.id === id ? { ...r, completed: false } : r
              ));
              persist(false).catch(() => {});
            },
          },
          duration: 4000,
        });
      }
    } catch (error) {
      // Revert on error
      setReminders(prev => prev.map(r =>
        r.id === id ? { ...r, completed: wasCompleted } : r
      ));
    }
  };

  const activeReminders = reminders.filter(r => !r.completed);
  const completedReminders = reminders.filter(r => r.completed);

  // Hide the card completely if there are no reminders
  if (!isLoading && reminders.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-card/60 backdrop-blur-xl rounded-3xl p-5 border border-border/50"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-warning/20 flex items-center justify-center">
          <Bell className="w-4 h-4 text-warning" />
        </div>
        <h3 className="text-base font-semibold text-foreground">Important Reminders</h3>
      </div>

      {/* Active Reminders */}
      <div className="space-y-2">
        <AnimatePresence>
          {activeReminders.map((reminder, index) => {
            const Icon = iconMap[reminder.icon];
            return (
              <motion.div
                key={reminder.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className={`flex items-center gap-3 p-3 rounded-xl bg-muted/30 ${
                  reminder.urgent ? "ring-1 ring-warning/50" : ""
                }`}
              >
                {/* Radio Button */}
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleToggleComplete(reminder.id)}
                  className="shrink-0"
                >
                  <Circle className="w-5 h-5 text-muted-foreground hover:text-warning transition-colors" />
                </motion.button>

                <div className="w-10 h-10 rounded-full bg-warning/20 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-warning" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {reminder.title}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {reminder.time}
                  </div>
                </div>
                {reminder.urgent && (
                  <div className="w-2 h-2 rounded-full bg-warning animate-pulse" />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Completed Reminders */}
      {completedReminders.length > 0 && (
        <div className="mt-4 pt-3 border-t border-border/50">
          <p className="text-xs text-muted-foreground mb-2">Completed</p>
          <div className="space-y-2">
            <AnimatePresence>
              {completedReminders.map((reminder) => {
                const Icon = iconMap[reminder.icon];
                return (
                  <motion.div
                    key={reminder.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.6 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/20"
                  >
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleToggleComplete(reminder.id)}
                      className="shrink-0"
                    >
                      <CheckCircle className="w-5 h-5 text-success" />
                    </motion.button>

                    <div className="w-10 h-10 rounded-full bg-muted/30 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-muted-foreground line-through truncate">
                        {reminder.title}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}

      {reminders.length === 0 && !isLoading && (
        <p className="text-sm text-muted-foreground text-center py-4">
          No reminders. You're all caught up! ✨
        </p>
      )}
    </motion.div>
  );
}
