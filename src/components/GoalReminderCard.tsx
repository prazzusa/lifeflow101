import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, ChevronRight, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useGoals, Goal } from "@/hooks/useGoals";
import { Progress } from "@/components/ui/progress";
import { differenceInDays, parseISO, format } from "date-fns";

interface GoalReminder {
  goal: Goal;
  urgency: "on-track" | "needs-attention" | "falling-behind";
  message: string;
  daysLeft: number;
}

export function GoalReminderCard() {
  const navigate = useNavigate();
  const { weeklyGoals, monthlyGoals, isLoading } = useGoals();
  const [reminders, setReminders] = useState<GoalReminder[]>([]);

  useEffect(() => {
    // Check notification settings
    const savedSettings = localStorage.getItem("goals360_notifications");
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      if (!settings.goalReminders) return;
    }

    const allGoals = [...weeklyGoals, ...monthlyGoals];
    const goalReminders: GoalReminder[] = [];

    allGoals.forEach((goal) => {
      if (goal.completed) return;

      const endDate = parseISO(goal.end_date);
      const daysLeft = differenceInDays(endDate, new Date());
      const progress = (goal.current_value / goal.target_value) * 100;
      const expectedProgress = goal.goal_type === "weekly" 
        ? ((7 - daysLeft) / 7) * 100 
        : ((30 - daysLeft) / 30) * 100;

      let urgency: GoalReminder["urgency"] = "on-track";
      let message = "";

      if (progress >= expectedProgress) {
        urgency = "on-track";
        message = `Great progress! ${daysLeft} days left`;
      } else if (progress >= expectedProgress * 0.6) {
        urgency = "needs-attention";
        message = `A bit behind - push to catch up!`;
      } else {
        urgency = "falling-behind";
        message = `Falling behind - ${daysLeft} days to reach target`;
      }

      // Only show reminders that need attention or are almost due
      if (urgency !== "on-track" || daysLeft <= 2) {
        goalReminders.push({ goal, urgency, message, daysLeft });
      }
    });

    // Sort by urgency (falling-behind first) then by days left
    goalReminders.sort((a, b) => {
      const urgencyOrder = { "falling-behind": 0, "needs-attention": 1, "on-track": 2 };
      if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
        return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
      }
      return a.daysLeft - b.daysLeft;
    });

    setReminders(goalReminders.slice(0, 3)); // Show top 3 reminders
  }, [weeklyGoals, monthlyGoals]);

  if (isLoading || reminders.length === 0) return null;

  const getUrgencyColors = (urgency: GoalReminder["urgency"]) => {
    switch (urgency) {
      case "on-track":
        return { bg: "from-emerald-500/20 to-teal-500/10", border: "border-emerald-500/30", icon: "text-emerald-400" };
      case "needs-attention":
        return { bg: "from-amber-500/20 to-orange-500/10", border: "border-amber-500/30", icon: "text-amber-400" };
      case "falling-behind":
        return { bg: "from-rose-500/20 to-red-500/10", border: "border-rose-500/30", icon: "text-rose-400" };
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-[#6D5DF6]" />
          <h3 className="text-sm font-semibold text-[#B8B3D6]">Goal Reminders</h3>
        </div>
        <button
          onClick={() => navigate("/goals")}
          className="text-xs text-[#6D5DF6] font-medium"
        >
          View All
        </button>
      </div>

      <AnimatePresence>
        {reminders.map((reminder, index) => {
          const colors = getUrgencyColors(reminder.urgency);
          const progress = Math.min((reminder.goal.current_value / reminder.goal.target_value) * 100, 100);

          return (
            <motion.button
              key={reminder.goal.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => navigate("/goals")}
              className={`w-full bg-gradient-to-r ${colors.bg} rounded-2xl p-4 border ${colors.border} text-left`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg bg-[rgba(0,0,0,0.2)] flex items-center justify-center flex-shrink-0`}>
                  {reminder.urgency === "on-track" ? (
                    <CheckCircle2 className={`w-4 h-4 ${colors.icon}`} />
                  ) : reminder.urgency === "needs-attention" ? (
                    <TrendingUp className={`w-4 h-4 ${colors.icon}`} />
                  ) : (
                    <AlertCircle className={`w-4 h-4 ${colors.icon}`} />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground truncate">
                      {reminder.goal.title}
                    </h4>
                    <span className="text-xs text-[#8B87A6] flex-shrink-0">
                      {reminder.goal.goal_type === "weekly" ? "Weekly" : "Monthly"}
                    </span>
                  </div>
                  
                  <p className="text-xs text-[#B8B3D6] mb-2">{reminder.message}</p>
                  
                  <div className="flex items-center gap-2">
                    <Progress 
                      value={progress} 
                      className="flex-1 h-1.5 bg-[rgba(0,0,0,0.2)]"
                    />
                    <span className="text-xs font-medium text-foreground">
                      {reminder.goal.current_value}/{reminder.goal.target_value}
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-[#8B87A6] flex-shrink-0 mt-1" />
              </div>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
}
