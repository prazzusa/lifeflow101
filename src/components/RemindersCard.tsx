import { motion, AnimatePresence } from "framer-motion";
import { Bell, Phone, Calendar, CheckCircle2, Clock } from "lucide-react";
import { useState } from "react";

interface Reminder {
  id: string;
  icon: "call" | "calendar" | "task";
  title: string;
  time: string;
  urgent?: boolean;
}

const iconMap = {
  call: Phone,
  calendar: Calendar,
  task: CheckCircle2,
};

export function RemindersCard() {
  const [reminders, setReminders] = useState<Reminder[]>([
    { id: "1", icon: "call", title: "Call mom", time: "6:00 PM", urgent: true },
    { id: "2", icon: "calendar", title: "Team standup", time: "Tomorrow 9:00 AM" },
    { id: "3", icon: "task", title: "Review budget", time: "Today" },
  ]);

  const handleDismiss = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-card/85 backdrop-blur-xl rounded-3xl p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-[hsl(var(--reminder-bg))] flex items-center justify-center">
          <Bell className="w-4 h-4 text-[hsl(var(--warning))]" />
        </div>
        <h3 className="text-base font-semibold text-foreground">Important Reminders</h3>
      </div>

      {/* Reminder List */}
      <div className="space-y-2">
        <AnimatePresence>
          {reminders.map((reminder, index) => {
            const Icon = iconMap[reminder.icon];
            return (
              <motion.div
                key={reminder.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                drag="x"
                dragConstraints={{ left: 0, right: 100 }}
                onDragEnd={(_, info) => {
                  if (info.offset.x > 80) {
                    handleDismiss(reminder.id);
                  }
                }}
                className={`flex items-center gap-3 p-3 rounded-xl bg-muted/30 cursor-grab active:cursor-grabbing ${
                  reminder.urgent ? "animate-pulse-soft" : ""
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-[hsl(var(--reminder-bg))] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[hsl(var(--warning))]" />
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
                  <div className="w-2 h-2 rounded-full bg-[hsl(var(--stats-calories))] animate-pulse" />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {reminders.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No reminders. You're all caught up! ✨
          </p>
        )}
      </div>
    </motion.div>
  );
}
