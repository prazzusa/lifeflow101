import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Target, CheckCircle2, AlertTriangle, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format, startOfWeek, endOfWeek } from "date-fns";
import { Progress } from "@/components/ui/progress";

interface WeeklyGoal {
  id: string;
  title: string;
  category: string;
  target_value: number;
  current_value: number;
  unit: string | null;
  status: string | null;
  completed: boolean;
}

const categoryColors: Record<string, string> = {
  fitness: "#10B981",
  career: "#6D5DF6",
  personal: "#F59E0B",
  health: "#EC4899",
  learning: "#3B82F6",
  finance: "#14B8A6",
  general: "#8B5CF6",
};

export function WeeklyGoalsSummary() {
  const [goals, setGoals] = useState<WeeklyGoal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchWeeklyGoals();
  }, []);

  const fetchWeeklyGoals = async () => {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session?.user) {
      setIsLoading(false);
      return;
    }

    const weekStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd");
    const weekEnd = format(endOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd");

    const { data, error } = await supabase
      .from("goals")
      .select("id, title, category, target_value, current_value, unit, status, completed")
      .eq("user_id", session.session.user.id)
      .eq("goal_type", "weekly")
      .gte("end_date", weekStart)
      .lte("start_date", weekEnd)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setGoals(data);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="h-32 bg-[rgba(255,255,255,0.04)] rounded-2xl animate-pulse" />
    );
  }

  if (goals.length === 0) return null;

  const completedCount = goals.filter((g) => g.completed || g.status === "completed").length;
  const atRiskCount = goals.filter((g) => g.status === "at_risk").length;
  const overallProgress = goals.length > 0
    ? Math.round(
        goals.reduce((sum, g) => {
          const progress = g.target_value > 0 ? Math.min(1, g.current_value / g.target_value) : 0;
          return sum + progress;
        }, 0) / goals.length * 100
      )
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[rgba(255,255,255,0.04)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center">
          <Target className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-foreground">Weekly Goals Summary</h3>
          <p className="text-xs text-muted-foreground">
            {completedCount}/{goals.length} completed · {overallProgress}% progress
          </p>
        </div>
        {atRiskCount > 0 && (
          <div className="flex items-center gap-1 bg-[rgba(249,115,22,0.15)] px-2 py-1 rounded-full">
            <AlertTriangle className="w-3 h-3 text-[#F97316]" />
            <span className="text-xs font-medium text-[#F97316]">{atRiskCount} at risk</span>
          </div>
        )}
      </div>

      {/* Overall progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-muted-foreground flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Overall Progress
          </span>
          <span className="text-[#6D5DF6] font-medium">{overallProgress}%</span>
        </div>
        <Progress value={overallProgress} className="h-2 bg-[rgba(255,255,255,0.1)]" />
      </div>

      {/* Individual goals */}
      <div className="space-y-3">
        {goals.map((goal) => {
          const progress = goal.target_value > 0
            ? Math.min(100, Math.round((goal.current_value / goal.target_value) * 100))
            : 0;
          const isComplete = goal.completed || goal.status === "completed";
          const color = categoryColors[goal.category] || categoryColors.general;

          return (
            <div key={goal.id} className="flex items-start gap-3">
              <div className="mt-0.5">
                {isComplete ? (
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                ) : (
                  <div
                    className="w-4 h-4 rounded-full border-2"
                    style={{ borderColor: color }}
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${isComplete ? "line-through text-muted-foreground" : "text-foreground"}`}>
                  {goal.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 rounded-full bg-[rgba(255,255,255,0.1)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: isComplete ? "#10B981" : color,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                    {goal.current_value}/{goal.target_value} {goal.unit || ""}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
