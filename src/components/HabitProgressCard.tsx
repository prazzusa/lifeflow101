import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface HabitProgress {
  id: string;
  title: string;
  icon: string;
  progress: number;
  color: string;
  completed?: boolean;
}

interface HabitProgressCardProps {
  habits: HabitProgress[];
  onToggleComplete?: (id: string) => void;
}

const categoryGradients = [
  "from-[hsl(220,100%,60%)] to-[hsl(263,70%,50%)]",
  "from-[hsl(142,71%,45%)] to-[hsl(168,70%,50%)]",
  "from-[hsl(38,92%,50%)] to-[hsl(45,86%,55%)]",
  "from-[hsl(263,70%,65%)] to-[hsl(280,70%,60%)]",
];

export function HabitProgressCard({ habits, onToggleComplete }: HabitProgressCardProps) {
  const navigate = useNavigate();
  const incompleteHabits = habits.filter((h) => !h.completed);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-xl rounded-3xl p-5 shadow-[0_8px_32px_rgba(0,0,0,0.3)] border border-border/30"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-foreground bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Today's Habits
        </h3>
        <span className="text-sm font-medium px-3 py-1 rounded-full bg-primary/20 text-primary">
          {habits.filter((h) => h.completed).length}/{habits.length}
        </span>
      </div>

      {/* Habit rows */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {incompleteHabits.slice(0, 5).map((habit, index) => (
            <motion.div
              key={habit.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100, scale: 0.8 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-4 p-3 rounded-2xl bg-muted/30 hover:bg-muted/50 transition-colors group"
            >
              {/* Radio button */}
              <motion.button
                onClick={() => onToggleComplete?.(habit.id)}
                whileTap={{ scale: 0.9 }}
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                  habit.completed 
                    ? "bg-gradient-to-r from-success to-secondary border-success" 
                    : "border-muted-foreground/50 hover:border-primary group-hover:border-primary/70"
                }`}
              >
                {habit.completed && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  >
                    <Check className="w-4 h-4 text-white" />
                  </motion.div>
                )}
              </motion.button>

              {/* Icon with gradient background */}
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${categoryGradients[index % categoryGradients.length]} flex items-center justify-center text-2xl shrink-0 shadow-lg`}>
                {habit.icon}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-foreground truncate">
                    {habit.title}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground ml-2 bg-muted/50 px-2 py-0.5 rounded-full">
                    {habit.progress}%
                  </span>
                </div>
                {/* Progress bar */}
                <div className="h-2.5 bg-muted/50 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(habit.progress, 100)}%` }}
                    transition={{ duration: 0.8, delay: 0.3 + index * 0.1, ease: "easeOut" }}
                    className={`h-full rounded-full bg-gradient-to-r ${categoryGradients[index % categoryGradients.length]}`}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {incompleteHabits.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-6"
          >
            <p className="text-muted-foreground">All habits completed! 🎉</p>
          </motion.div>
        )}
      </div>

      {/* More stats CTA */}
      <motion.button
        onClick={() => navigate("/reflect")}
        className="w-full flex items-center justify-center gap-1 mt-5 pt-4 border-t border-border/30 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
        whileTap={{ scale: 0.98 }}
      >
        More stats
        <ChevronRight className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}
