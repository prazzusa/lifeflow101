import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Target, BookOpen, TrendingUp, Flame, ArrowLeft, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, differenceInDays, parseISO, isAfter, startOfDay } from "date-fns";

interface InsightStats {
  totalGoals: number;
  completedGoals: number;
  activeGoals: number;
  goalCompletionRate: number;
  totalReflections: number;
  reflectionStreak: number;
  longestStreak: number;
  moodDistribution: Record<string, number>;
  weeklyActivity: { date: string; goals: number; reflections: number }[];
}

const moodEmojis: Record<string, string> = {
  "Great": "😊",
  "Good": "🙂",
  "Okay": "😐",
  "Low": "😔",
  "Tough": "😢",
};

const moodColors: Record<string, string> = {
  "Great": "#10B981",
  "Good": "#34D399",
  "Okay": "#FBBF24",
  "Low": "#F97316",
  "Tough": "#EF4444",
};

export default function JournalInsightsPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<InsightStats>({
    totalGoals: 0,
    completedGoals: 0,
    activeGoals: 0,
    goalCompletionRate: 0,
    totalReflections: 0,
    reflectionStreak: 0,
    longestStreak: 0,
    moodDistribution: {},
    weeklyActivity: [],
  });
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

    const [goalsResult, reflectionsResult] = await Promise.all([
      supabase
        .from("goals")
        .select("id, status, created_at, completed_at")
        .eq("user_id", user.id),
      supabase
        .from("reflections")
        .select("id, mood, reflection_date, created_at, period")
        .eq("user_id", user.id)
        .order("reflection_date", { ascending: false }),
    ]);

    const goals = goalsResult.data || [];
    const reflections = reflectionsResult.data || [];

    // Calculate goal stats
    const totalGoals = goals.length;
    const completedGoals = goals.filter(g => g.status === "completed").length;
    const activeGoals = goals.filter(g => g.status === "active").length;
    const goalCompletionRate = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

    // Calculate reflection stats
    const totalReflections = reflections.length;
    
    // Calculate reflection streak (consecutive days with daily reflections)
    const dailyReflections = reflections
      .filter(r => r.period === "daily")
      .map(r => r.reflection_date)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    const today = startOfDay(new Date());
    
    if (dailyReflections.length > 0) {
      const uniqueDates = [...new Set(dailyReflections)];
      
      // Check if there's a reflection for today or yesterday to start the streak
      const mostRecent = parseISO(uniqueDates[0]);
      const daysDiff = differenceInDays(today, startOfDay(mostRecent));
      
      if (daysDiff <= 1) {
        currentStreak = 1;
        tempStreak = 1;
        
        for (let i = 1; i < uniqueDates.length; i++) {
          const prevDate = parseISO(uniqueDates[i - 1]);
          const currDate = parseISO(uniqueDates[i]);
          const diff = differenceInDays(startOfDay(prevDate), startOfDay(currDate));
          
          if (diff === 1) {
            tempStreak++;
            if (i <= daysDiff + tempStreak - 1) {
              currentStreak = tempStreak;
            }
          } else {
            if (tempStreak > longestStreak) {
              longestStreak = tempStreak;
            }
            tempStreak = 1;
          }
        }
        
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak;
        }
      }
    }
    
    if (currentStreak > longestStreak) {
      longestStreak = currentStreak;
    }

    // Calculate mood distribution
    const moodDistribution: Record<string, number> = {};
    reflections.forEach(r => {
      if (r.mood) {
        moodDistribution[r.mood] = (moodDistribution[r.mood] || 0) + 1;
      }
    });

    // Calculate weekly activity (last 7 days)
    const weeklyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, "yyyy-MM-dd");
      const dayGoals = goals.filter(g => 
        g.completed_at && format(parseISO(g.completed_at), "yyyy-MM-dd") === dateStr
      ).length;
      const dayReflections = reflections.filter(r => r.reflection_date === dateStr).length;
      
      weeklyActivity.push({
        date: format(date, "EEE"),
        goals: dayGoals,
        reflections: dayReflections,
      });
    }

    setStats({
      totalGoals,
      completedGoals,
      activeGoals,
      goalCompletionRate,
      totalReflections,
      reflectionStreak: currentStreak,
      longestStreak,
      moodDistribution,
      weeklyActivity,
    });
    setIsLoading(false);
  };

  const totalMoods = Object.values(stats.moodDistribution).reduce((a, b) => a + b, 0);

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-[#6D5DF6]/20 to-transparent blur-3xl pointer-events-none" />
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/journal")}
            className="p-2 -ml-2 rounded-full hover:bg-[rgba(255,255,255,0.06)]"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#6D5DF6]" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] bg-clip-text text-transparent">
              Journal Insights
            </h1>
          </div>
        </div>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Goal Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
        >
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-4 h-4 text-[#6D5DF6]" />
            <h2 className="font-semibold text-foreground">Goal Performance</h2>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{stats.activeGoals}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-400">{stats.completedGoals}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-[#6D5DF6]">{stats.goalCompletionRate}%</p>
              <p className="text-xs text-muted-foreground">Success Rate</p>
            </div>
          </div>
          
          {/* Completion bar */}
          <div className="mt-4">
            <div className="h-3 bg-[rgba(255,255,255,0.1)] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.goalCompletionRate}%` }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="h-full bg-gradient-to-r from-[#6D5DF6] to-[#10B981] rounded-full"
              />
            </div>
          </div>
        </motion.div>

        {/* Reflection Streak */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
        >
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-4 h-4 text-[#F97316]" />
            <h2 className="font-semibold text-foreground">Reflection Streak</h2>
          </div>
          
          <div className="flex items-center justify-around">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#F97316] to-[#FBBF24] flex items-center justify-center mb-2">
                <span className="text-2xl font-bold text-white">{stats.reflectionStreak}</span>
              </div>
              <p className="text-xs text-muted-foreground">Current Streak</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[rgba(255,255,255,0.1)] flex items-center justify-center mb-2">
                <span className="text-2xl font-bold text-foreground">{stats.longestStreak}</span>
              </div>
              <p className="text-xs text-muted-foreground">Longest Streak</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[rgba(255,255,255,0.1)] flex items-center justify-center mb-2">
                <span className="text-2xl font-bold text-foreground">{stats.totalReflections}</span>
              </div>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </div>
        </motion.div>

        {/* Mood Trends */}
        {totalMoods > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-[#10B981]" />
              <h2 className="font-semibold text-foreground">Mood Distribution</h2>
            </div>
            
            <div className="space-y-3">
              {Object.entries(stats.moodDistribution)
                .sort((a, b) => b[1] - a[1])
                .map(([mood, count]) => {
                  const percent = Math.round((count / totalMoods) * 100);
                  return (
                    <div key={mood} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <span>{moodEmojis[mood] || "😐"}</span>
                          <span className="text-foreground">{mood}</span>
                        </span>
                        <span className="text-muted-foreground">{percent}%</span>
                      </div>
                      <div className="h-2 bg-[rgba(255,255,255,0.1)] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ delay: 0.4, duration: 0.5 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: moodColors[mood] || "#6D5DF6" }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </motion.div>
        )}

        {/* Weekly Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
        >
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-[#4F8BFF]" />
            <h2 className="font-semibold text-foreground">Weekly Activity</h2>
          </div>
          
          <div className="flex items-end justify-between gap-2 h-24">
            {stats.weeklyActivity.map((day, index) => {
              const total = day.goals + day.reflections;
              const maxHeight = 80;
              const height = total > 0 ? Math.max((total / 5) * maxHeight, 12) : 8;
              
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height }}
                    transition={{ delay: 0.5 + index * 0.05, duration: 0.4 }}
                    className={`w-full rounded-t-md ${
                      total > 0
                        ? "bg-gradient-to-t from-[#6D5DF6] to-[#4F8BFF]"
                        : "bg-[rgba(255,255,255,0.1)]"
                    }`}
                  />
                  <span className="text-xs text-muted-foreground">{day.date}</span>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-[#6D5DF6]" />
              Goals & Reflections
            </span>
          </div>
        </motion.div>

        {/* Empty state */}
        {stats.totalGoals === 0 && stats.totalReflections === 0 && !isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8"
          >
            <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No data yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Start setting goals and writing reflections to see your insights
            </p>
          </motion.div>
        )}

        <div className="h-24" />
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
