import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Target, BookOpen, Sunrise, TrendingUp, CheckCircle2, Flame, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, startOfWeek, endOfWeek } from "date-fns";
import { Progress } from "@/components/ui/progress";

interface InsightsData {
  goals: {
    active: number;
    completed: number;
    total: number;
    successRate: number;
  };
  reflections: {
    total: number;
    thisWeek: number;
    streak: number;
    moodDistribution: Record<string, number>;
  };
  morningMindset: {
    total: number;
    thisWeek: number;
    streak: number;
    last7Days: boolean[];
  };
}

const moodColors: Record<string, string> = {
  "Great": "#22c55e",
  "Good": "#84cc16",
  "Okay": "#eab308",
  "Low": "#f97316",
  "Tough": "#ef4444",
};

export function JournalInsightsPanel() {
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setIsLoading(false);
      return;
    }

    const today = new Date();
    const weekStart = format(startOfWeek(today), "yyyy-MM-dd");
    const weekEnd = format(endOfWeek(today), "yyyy-MM-dd");
    const last7Days = Array.from({ length: 7 }, (_, i) => 
      format(subDays(today, 6 - i), "yyyy-MM-dd")
    );

    const [goalsResult, reflectionsResult, morningResult] = await Promise.all([
      supabase
        .from("goals")
        .select("id, status, completed")
        .eq("user_id", user.id),
      supabase
        .from("reflections")
        .select("id, mood, period, reflection_date")
        .eq("user_id", user.id)
        .neq("period", "morning"),
      supabase
        .from("reflections")
        .select("id, reflection_date")
        .eq("user_id", user.id)
        .eq("period", "morning"),
    ]);

    // Process goals
    const goals = goalsResult.data || [];
    const activeGoals = goals.filter(g => g.status === "active").length;
    const completedGoals = goals.filter(g => g.completed || g.status === "completed").length;
    const totalGoals = goals.length;
    const successRate = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

    // Process reflections
    const reflections = reflectionsResult.data || [];
    const reflectionsThisWeek = reflections.filter(r => 
      r.reflection_date >= weekStart && r.reflection_date <= weekEnd
    ).length;

    // Mood distribution
    const moodDistribution: Record<string, number> = {};
    reflections.forEach(r => {
      if (r.mood) {
        moodDistribution[r.mood] = (moodDistribution[r.mood] || 0) + 1;
      }
    });

    // Calculate reflection streak
    let reflectionStreak = 0;
    const reflectionDates = new Set(reflections.map(r => r.reflection_date));
    for (let i = 0; i < 365; i++) {
      const checkDate = format(subDays(today, i), "yyyy-MM-dd");
      if (reflectionDates.has(checkDate)) {
        reflectionStreak++;
      } else if (i > 0) {
        break;
      }
    }

    // Process morning mindset
    const morningEntries = morningResult.data || [];
    const morningThisWeek = morningEntries.filter(m => 
      m.reflection_date >= weekStart && m.reflection_date <= weekEnd
    ).length;

    // Morning streak
    let morningStreak = 0;
    const morningDates = new Set(morningEntries.map(m => m.reflection_date));
    for (let i = 0; i < 365; i++) {
      const checkDate = format(subDays(today, i), "yyyy-MM-dd");
      if (morningDates.has(checkDate)) {
        morningStreak++;
      } else if (i > 0) {
        break;
      }
    }

    // Last 7 days completion for morning mindset
    const last7DaysCompletion = last7Days.map(date => morningDates.has(date));

    setInsights({
      goals: {
        active: activeGoals,
        completed: completedGoals,
        total: totalGoals,
        successRate,
      },
      reflections: {
        total: reflections.length,
        thisWeek: reflectionsThisWeek,
        streak: reflectionStreak,
        moodDistribution,
      },
      morningMindset: {
        total: morningEntries.length,
        thisWeek: morningThisWeek,
        streak: morningStreak,
        last7Days: last7DaysCompletion,
      },
    });
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-[rgba(255,255,255,0.04)] rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!insights) return null;

  const topMood = Object.entries(insights.reflections.moodDistribution)
    .sort((a, b) => b[1] - a[1])[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="space-y-3"
    >
      <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-2 px-1">
        <TrendingUp className="w-4 h-4 text-[#10B981]" />
        Your Journal Insights
      </h2>

      {/* Goals Insight Card */}
      <div className="bg-[rgba(255,255,255,0.04)] rounded-2xl p-4 border border-[rgba(255,255,255,0.06)]">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Goals Progress</h3>
            <p className="text-xs text-muted-foreground">
              {insights.goals.active} active · {insights.goals.completed} completed
            </p>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Success Rate</span>
            <span className="text-[#6D5DF6] font-medium">{insights.goals.successRate}%</span>
          </div>
          <Progress value={insights.goals.successRate} className="h-2 bg-[rgba(255,255,255,0.1)]" />
        </div>
        {insights.goals.total === 0 && (
          <p className="text-xs text-muted-foreground mt-2 italic">
            Set your first goal to start tracking!
          </p>
        )}
      </div>

      {/* Reflections Insight Card */}
      <div className="bg-[rgba(255,255,255,0.04)] rounded-2xl p-4 border border-[rgba(255,255,255,0.06)]">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F97316] to-[#FBBF24] flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-foreground">Reflections</h3>
            <p className="text-xs text-muted-foreground">
              {insights.reflections.total} total · {insights.reflections.thisWeek} this week
            </p>
          </div>
          {insights.reflections.streak > 0 && (
            <div className="flex items-center gap-1 bg-[rgba(249,115,22,0.2)] px-2 py-1 rounded-full">
              <Flame className="w-3 h-3 text-[#F97316]" />
              <span className="text-xs font-medium text-[#F97316]">{insights.reflections.streak}d</span>
            </div>
          )}
        </div>
        
        {topMood && (
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-muted-foreground">Top mood:</span>
            <div 
              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ 
                backgroundColor: `${moodColors[topMood[0]]}20`,
                color: moodColors[topMood[0]]
              }}
            >
              {topMood[0]} ({topMood[1]})
            </div>
          </div>
        )}

        {Object.keys(insights.reflections.moodDistribution).length > 1 && (
          <div className="flex gap-1 mt-3">
            {Object.entries(insights.reflections.moodDistribution)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([mood, count]) => {
                const total = Object.values(insights.reflections.moodDistribution).reduce((a, b) => a + b, 0);
                const percentage = Math.round((count / total) * 100);
                return (
                  <div
                    key={mood}
                    className="h-2 rounded-full"
                    style={{ 
                      width: `${percentage}%`,
                      backgroundColor: moodColors[mood] || "#6b7280",
                      minWidth: "8px"
                    }}
                    title={`${mood}: ${percentage}%`}
                  />
                );
              })}
          </div>
        )}
      </div>

      {/* Morning Mindset Insight Card */}
      <div className="bg-[rgba(255,255,255,0.04)] rounded-2xl p-4 border border-[rgba(255,255,255,0.06)]">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#FB923C] flex items-center justify-center">
            <Sunrise className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-foreground">Morning Mindset</h3>
            <p className="text-xs text-muted-foreground">
              {insights.morningMindset.total} sessions · {insights.morningMindset.thisWeek} this week
            </p>
          </div>
          {insights.morningMindset.streak > 0 && (
            <div className="flex items-center gap-1 bg-[rgba(245,158,11,0.2)] px-2 py-1 rounded-full">
              <Flame className="w-3 h-3 text-[#F59E0B]" />
              <span className="text-xs font-medium text-[#F59E0B]">{insights.morningMindset.streak}d</span>
            </div>
          )}
        </div>
        
        {/* Last 7 days calendar */}
        <div className="flex items-center gap-2 mt-2">
          <Calendar className="w-3 h-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Last 7 days:</span>
          <div className="flex gap-1">
            {insights.morningMindset.last7Days.map((completed, i) => (
              <div
                key={i}
                className={`w-5 h-5 rounded-md flex items-center justify-center ${
                  completed 
                    ? "bg-gradient-to-br from-[#F59E0B] to-[#FB923C]" 
                    : "bg-[rgba(255,255,255,0.1)]"
                }`}
              >
                {completed && <CheckCircle2 className="w-3 h-3 text-white" />}
              </div>
            ))}
          </div>
        </div>

        {insights.morningMindset.total === 0 && (
          <p className="text-xs text-muted-foreground mt-2 italic">
            Start your morning routine to build consistency!
          </p>
        )}
      </div>
    </motion.div>
  );
}
