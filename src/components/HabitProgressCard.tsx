import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Check, HelpCircle, Sparkles } from "lucide-react";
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
  onNeedHelp?: () => void;
}

const categoryGradients = [
  "from-[hsl(220,100%,60%)] to-[hsl(263,70%,50%)]",
  "from-[hsl(142,71%,45%)] to-[hsl(168,70%,50%)]",
  "from-[hsl(38,92%,50%)] to-[hsl(45,86%,55%)]",
  "from-[hsl(263,70%,65%)] to-[hsl(280,70%,60%)]",
];

export function HabitProgressCard({ habits, onToggleComplete, onNeedHelp }: HabitProgressCardProps) {
  const navigate = useNavigate();
  const incompleteHabits = habits.filter((h) => !h.completed);
  const hasNoHabits = habits.length === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-gradient-to-br from-[rgba(255,211,158,0.16)] to-[rgba(255,184,107,0.08)] backdrop-blur-xl rounded-3xl p-5 shadow-[0_12px_40px_rgba(255,184,107,0.14)] border border-[rgba(255,184,107,0.12)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold bg-gradient-to-r from-[#FFD39E] to-[#FFB86B] bg-clip-text text-transparent">
          Today's Habits
        </h3>
        {!hasNoHabits && (
          <span className="text-sm font-medium px-3 py-1 rounded-full bg-[rgba(255,184,107,0.22)] text-[#b45309]">
            {habits.filter((h) => h.completed).length}/{habits.length}
          </span>
        )}
      </div>

      {/* Empty State - No Habits */}
      {hasNoHabits ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center"
          >
            <Sparkles className="w-8 h-8 text-primary" />
          </motion.div>
          <h4 className="text-lg font-semibold text-foreground mb-2">
            Start Your Journey
          </h4>
          <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">
            Create your first habit and begin building a better you, one step at a time.
          </p>
          <motion.button
            onClick={onNeedHelp || (() => navigate("/add-habit"))}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3.5 px-6 rounded-2xl gradient-primary text-primary-foreground text-base font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
          >
            <HelpCircle className="w-5 h-5" />
            Need Help Setting Habits?
          </motion.button>
        </motion.div>
      ) : (
        <>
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
                  className="flex items-center gap-4 p-3 rounded-2xl bg-[rgba(255,184,107,0.18)] hover:bg-[rgba(255,184,107,0.26)] transition-colors group"
                >
                  {/* Radio button */}
                  <motion.button
                    onClick={() => onToggleComplete?.(habit.id)}
                    whileTap={{ scale: 0.9 }}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                      habit.completed 
                        ? "bg-gradient-to-r from-success to-secondary border-success" 
                        : "border-muted-foreground/50 hover:border-[#22C55E] group-hover:border-[#22C55E]/70"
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
                        className={`h-full rounded-full bg-gradient-to-r from-[#FFD39E] to-[#FFB86B]`}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}

              {incompleteHabits.length === 0 && (
                <motion.div
                  key="all-completed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-6"
                >
                  <p className="text-muted-foreground">All habits completed! 🎉</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </motion.div>
  );
}
