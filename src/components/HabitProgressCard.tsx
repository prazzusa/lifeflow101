import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface HabitProgress {
  id: string;
  title: string;
  icon: string;
  progress: number;
  color: string;
}

interface HabitProgressCardProps {
  habits: HabitProgress[];
}

const categoryColors: Record<string, string> = {
  fitness: "hsl(var(--success))",
  personal: "hsl(var(--primary))",
  financial: "hsl(var(--warning))",
  professional: "hsl(var(--ring-focus))",
};

export function HabitProgressCard({ habits }: HabitProgressCardProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-card/85 backdrop-blur-xl rounded-3xl p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-foreground">Today's Habits</h3>
        <span className="text-sm text-muted-foreground">
          {habits.filter((h) => h.progress >= 100).length}/{habits.length}
        </span>
      </div>

      {/* Habit rows */}
      <div className="space-y-3">
        {habits.slice(0, 4).map((habit, index) => (
          <motion.div
            key={habit.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + index * 0.1 }}
            className="flex items-center gap-3"
          >
            {/* Icon */}
            <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-xl shrink-0">
              {habit.icon}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-foreground truncate">
                  {habit.title}
                </span>
                <span className="text-xs text-muted-foreground ml-2">
                  {habit.progress}%
                </span>
              </div>
              {/* Progress bar */}
              <div className="h-2 bg-muted/50 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(habit.progress, 100)}%` }}
                  transition={{ duration: 0.8, delay: 0.6 + index * 0.1, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: habit.color }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* More stats CTA */}
      <motion.button
        onClick={() => navigate("/reflect")}
        className="w-full flex items-center justify-center gap-1 mt-4 pt-3 border-t border-border/50 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        whileTap={{ scale: 0.98 }}
      >
        More stats
        <ChevronRight className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}
