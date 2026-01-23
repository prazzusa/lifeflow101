import { motion } from "framer-motion";
import { Check, Trash2, Plus, Minus } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface Goal {
  id: string;
  title: string;
  description: string | null;
  target_value: number | null;
  current_value: number | null;
  status: string | null;
}

interface GoalProgressCardProps {
  goal: Goal;
  index: number;
  accentColor: string;
  onToggleComplete: (goal: Goal) => void;
  onDelete: (goalId: string) => void;
  onIncrement: (goal: Goal, delta: number) => void;
}

export function GoalProgressCard({
  goal,
  index,
  accentColor,
  onToggleComplete,
  onDelete,
  onIncrement,
}: GoalProgressCardProps) {
  const currentValue = goal.current_value || 0;
  const targetValue = goal.target_value || 1;
  const progressPercent = Math.min((currentValue / targetValue) * 100, 100);
  const hasNumericTarget = goal.target_value && goal.target_value > 1;
  const isCompleted = goal.status === "completed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)] ${
        isCompleted ? "opacity-70" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggleComplete(goal)}
          className={`mt-1 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
            isCompleted
              ? "bg-green-500/20 border-2 border-green-500"
              : "border-2 border-[rgba(255,255,255,0.3)] hover:border-[rgba(255,255,255,0.5)]"
          }`}
        >
          {isCompleted && <Check className="w-3 h-3 text-green-400" />}
        </button>
        
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold text-foreground ${isCompleted ? "line-through" : ""}`}>
            {goal.title}
          </h3>
          
          {goal.description && !isCompleted && (
            <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
          )}
          
          {/* Progress bar for numeric goals */}
          {hasNumericTarget && !isCompleted && (
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Progress</span>
                <span style={{ color: accentColor }} className="font-medium">
                  {currentValue} / {targetValue}
                </span>
              </div>
              <Progress 
                value={progressPercent} 
                className="h-2 bg-[rgba(255,255,255,0.1)]"
                style={{ 
                  // @ts-ignore - custom CSS variable for progress bar color
                  "--progress-foreground": accentColor 
                } as React.CSSProperties}
              />
              
              {/* Increment/Decrement controls */}
              <div className="flex items-center gap-2 mt-2">
                <button
                  onClick={() => onIncrement(goal, -1)}
                  disabled={currentValue <= 0}
                  className="p-2 rounded-lg bg-[rgba(255,255,255,0.06)] hover:bg-[rgba(255,255,255,0.1)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <Minus className="w-4 h-4 text-foreground" />
                </button>
                <div className="flex-1 text-center">
                  <span className="text-lg font-bold text-foreground">{currentValue}</span>
                  <span className="text-xs text-muted-foreground ml-1">/ {targetValue}</span>
                </div>
                <button
                  onClick={() => onIncrement(goal, 1)}
                  disabled={currentValue >= targetValue}
                  className="p-2 rounded-lg hover:bg-[rgba(255,255,255,0.1)] transition-colors"
                  style={{ backgroundColor: `${accentColor}20` }}
                >
                  <Plus className="w-4 h-4" style={{ color: accentColor }} />
                </button>
              </div>
            </div>
          )}
          
          {/* Simple progress indicator for single-target goals */}
          {!hasNumericTarget && !isCompleted && (
            <p className="text-xs text-muted-foreground mt-2">
              Tap the circle to mark complete
            </p>
          )}
        </div>
        
        <button
          onClick={() => onDelete(goal.id)}
          className="p-2 rounded-full hover:bg-[rgba(255,255,255,0.06)] transition-colors"
        >
          <Trash2 className="w-4 h-4 text-red-400" />
        </button>
      </div>
    </motion.div>
  );
}
