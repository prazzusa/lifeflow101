import { motion } from "framer-motion";
import { Check, Trash2, Plus, Minus, Dumbbell, Briefcase, User, Heart, BookOpen, DollarSign, Sparkles, LucideIcon } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface Goal {
  id: string;
  title: string;
  description: string | null;
  target_value: number | null;
  current_value: number | null;
  status: string | null;
  category?: string | null;
}

// Goal categories with color coding (duplicated for component independence)
const goalCategoryConfig: Record<string, { label: string; icon: LucideIcon; color: string; bgColor: string }> = {
  fitness: { label: "Fitness", icon: Dumbbell, color: "#10B981", bgColor: "rgba(16, 185, 129, 0.15)" },
  career: { label: "Career", icon: Briefcase, color: "#6D5DF6", bgColor: "rgba(109, 93, 246, 0.15)" },
  personal: { label: "Personal", icon: User, color: "#F97316", bgColor: "rgba(249, 115, 22, 0.15)" },
  health: { label: "Health", icon: Heart, color: "#EC4899", bgColor: "rgba(236, 72, 153, 0.15)" },
  learning: { label: "Learning", icon: BookOpen, color: "#3B82F6", bgColor: "rgba(59, 130, 246, 0.15)" },
  finance: { label: "Finance", icon: DollarSign, color: "#FBBF24", bgColor: "rgba(251, 191, 36, 0.15)" },
  general: { label: "General", icon: Sparkles, color: "#8B5CF6", bgColor: "rgba(139, 92, 246, 0.15)" },
};

function getCategoryConfig(categoryId: string | null | undefined) {
  return goalCategoryConfig[categoryId || "general"] || goalCategoryConfig.general;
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
  
  const categoryConfig = getCategoryConfig(goal.category);
  const CategoryIcon = categoryConfig.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)] ${
        isCompleted ? "opacity-70" : ""
      }`}
      style={{ borderLeftWidth: 3, borderLeftColor: categoryConfig.color }}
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
          <div className="flex items-center gap-2 mb-1">
            <div 
              className="w-5 h-5 rounded-md flex items-center justify-center"
              style={{ backgroundColor: categoryConfig.bgColor }}
            >
              <CategoryIcon className="w-3 h-3" style={{ color: categoryConfig.color }} />
            </div>
            <span 
              className="text-[10px] font-medium uppercase tracking-wider"
              style={{ color: categoryConfig.color }}
            >
              {categoryConfig.label}
            </span>
          </div>
          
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
                <span style={{ color: categoryConfig.color }} className="font-medium">
                  {currentValue} / {targetValue}
                </span>
              </div>
              <Progress 
                value={progressPercent} 
                className="h-2 bg-[rgba(255,255,255,0.1)]"
                style={{ 
                  // @ts-ignore - custom CSS variable for progress bar color
                  "--progress-foreground": categoryConfig.color 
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
                  style={{ backgroundColor: `${categoryConfig.color}20` }}
                >
                  <Plus className="w-4 h-4" style={{ color: categoryConfig.color }} />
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
