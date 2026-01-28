import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Target, TrendingUp, Flame, ArrowLeft, Calendar, Sunrise } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, differenceInDays, parseISO, startOfDay } from "date-fns";

interface MorningStats {
  totalEntries: number;
  currentStreak: number;
  longestStreak: number;
  moodDistribution: Record<string, number>;
  weeklyCompletion: boolean[];
  topCategories: { category: string; count: number }[];
}

interface InsightStats {
  totalGoals: number;
  completedGoals: number;
  activeGoals: number;
  goalCompletionRate: number;
  totalReflections: number;
  reflectionStreak: number;
  longestStreak: number;
  moodDistribution: Record<string, number>;
  weeklyActivity: { date: string; goals: number; reflections: number; morning: number }[];
  morningStats: MorningStats;
}

const moodEmojis: Record<string, string> = {
  "Great": "😊",
  "Good": "🙂",
  "Okay": "😐",
  "Low": "😔",
  "Tough": "😢",
  "Energized": "😊",
  "Calm": "😌",
  "Reflective": "🤔",
  "Tired": "😴",
  "Motivated": "💪",
};

const moodColors: Record<string, string> = {
  "Great": "#10B981",
  "Good": "#34D399",
  "Okay": "#FBBF24",
  "Low": "#F97316",
  "Tough": "#EF4444",
  "Energized": "#10B981",
  "Calm": "#60A5FA",
  "Reflective": "#A78BFA",
  "Tired": "#94A3B8",
  "Motivated": "#F59E0B",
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
    morningStats: {
      totalEntries: 0,
      currentStreak: 0,
      longestStreak: 0,
      moodDistribution: {},
      weeklyCompletion: [],
      topCategories: [],
    },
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
        .select("id, mood, reflection_date, created_at, period, tags")
        .eq("user_id", user.id)
        .order("reflection_date", { ascending: false }),
    ]);

    const goals = goalsResult.data || [];
    const reflections = reflectionsResult.data || [];

    // Separate morning reflections
    const morningReflections = reflections.filter(r => r.period === "morning");
    const otherReflections = reflections.filter(r => r.period !== "morning");

    // Calculate goal stats
    const totalGoals = goals.length;
    const completedGoals = goals.filter(g => g.status === "completed").length;
    const activeGoals = goals.filter(g => g.status === "active").length;
    const goalCompletionRate = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

    // Calculate reflection stats (excluding morning)
    const totalReflections = otherReflections.length;
    
    // Calculate reflection streak (consecutive days with daily reflections)
    const dailyReflections = otherReflections
      .filter(r => r.period === "daily")
      .map(r => r.reflection_date)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    const today = startOfDay(new Date());
    
    if (dailyReflections.length > 0) {
      const uniqueDates = [...new Set(dailyReflections)];
      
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

    // Calculate mood distribution (all reflections including morning)
    const moodDistribution: Record<string, number> = {};
    reflections.forEach(r => {
      if (r.mood) {
        moodDistribution[r.mood] = (moodDistribution[r.mood] || 0) + 1;
      }
    });

    // Calculate morning mindset stats
    const morningMoodDist: Record<string, number> = {};
    const categoryCount: Record<string, number> = {};
    
    morningReflections.forEach(r => {
      if (r.mood) {
        morningMoodDist[r.mood] = (morningMoodDist[r.mood] || 0) + 1;
      }
      if (r.tags && Array.isArray(r.tags)) {
        r.tags.forEach((tag: string) => {
          categoryCount[tag] = (categoryCount[tag] || 0) + 1;
        });
      }
    });

    // Calculate morning streak
    const morningDates = morningReflections
      .map(r => r.reflection_date)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    let morningCurrentStreak = 0;
    let morningLongestStreak = 0;
    let morningTempStreak = 0;
    
    if (morningDates.length > 0) {
      const uniqueMorningDates = [...new Set(morningDates)];
      const mostRecentMorning = parseISO(uniqueMorningDates[0]);
      const morningDaysDiff = differenceInDays(today, startOfDay(mostRecentMorning));
      
      if (morningDaysDiff <= 1) {
        morningCurrentStreak = 1;
        morningTempStreak = 1;
        
        for (let i = 1; i < uniqueMorningDates.length; i++) {
          const prevDate = parseISO(uniqueMorningDates[i - 1]);
          const currDate = parseISO(uniqueMorningDates[i]);
          const diff = differenceInDays(startOfDay(prevDate), startOfDay(currDate));
          
          if (diff === 1) {
            morningTempStreak++;
            morningCurrentStreak = morningTempStreak;
          } else {
            if (morningTempStreak > morningLongestStreak) {
              morningLongestStreak = morningTempStreak;
            }
            morningTempStreak = 1;
          }
        }
        
        if (morningTempStreak > morningLongestStreak) {
          morningLongestStreak = morningTempStreak;
        }
      }
    }
    
    if (morningCurrentStreak > morningLongestStreak) {
      morningLongestStreak = morningCurrentStreak;
    }

    // Weekly morning completion
    const weeklyMorningCompletion: boolean[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, "yyyy-MM-dd");
      const hasMorning = morningReflections.some(r => r.reflection_date === dateStr);
      weeklyMorningCompletion.push(hasMorning);
    }

    // Top categories
    const topCategories = Object.entries(categoryCount)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Calculate weekly activity (last 7 days)
    const weeklyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, "yyyy-MM-dd");
      const dayGoals = goals.filter(g => 
        g.completed_at && format(parseISO(g.completed_at), "yyyy-MM-dd") === dateStr
      ).length;
      const dayReflections = otherReflections.filter(r => r.reflection_date === dateStr).length;
      const dayMorning = morningReflections.filter(r => r.reflection_date === dateStr).length;
      
      weeklyActivity.push({
        date: format(date, "EEE"),
        goals: dayGoals,
        reflections: dayReflections,
        morning: dayMorning,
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
      morningStats: {
        totalEntries: morningReflections.length,
        currentStreak: morningCurrentStreak,
        longestStreak: morningLongestStreak,
        moodDistribution: morningMoodDist,
        weeklyCompletion: weeklyMorningCompletion,
        topCategories,
      },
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

        {/* Morning Mindset Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
        >
          <div className="flex items-center gap-2 mb-4">
            <Sunrise className="w-4 h-4 text-amber-500" />
            <h2 className="font-semibold text-foreground">Morning Mindset</h2>
          </div>
          
          {stats.morningStats.totalEntries > 0 ? (
            <>
              {/* Weekly Morning Completion */}
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">This Week</p>
                <div className="flex justify-between gap-1">
                  {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => {
                    // Calculate which day of the week each slot represents
                    const today = new Date();
                    const dayIndex = (today.getDay() - 6 + index + 7) % 7;
                    const isCompleted = stats.morningStats.weeklyCompletion[index];
                    
                    return (
                      <div key={index} className="flex flex-col items-center gap-1 flex-1">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                            isCompleted
                              ? "bg-gradient-to-br from-amber-500 to-orange-500 text-white"
                              : "bg-[rgba(255,255,255,0.1)] text-muted-foreground"
                          }`}
                        >
                          {isCompleted ? "✓" : day}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Morning Stats Grid */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center bg-[rgba(255,255,255,0.04)] rounded-xl py-3">
                  <p className="text-xl font-bold text-amber-500">{stats.morningStats.totalEntries}</p>
                  <p className="text-xs text-muted-foreground">Total</p>
                </div>
                <div className="text-center bg-[rgba(255,255,255,0.04)] rounded-xl py-3">
                  <p className="text-xl font-bold text-amber-500">{stats.morningStats.currentStreak}</p>
                  <p className="text-xs text-muted-foreground">Streak</p>
                </div>
                <div className="text-center bg-[rgba(255,255,255,0.04)] rounded-xl py-3">
                  <p className="text-xl font-bold text-foreground">{stats.morningStats.longestStreak}</p>
                  <p className="text-xs text-muted-foreground">Best</p>
                </div>
              </div>

              {/* Morning Mood Distribution */}
              {Object.keys(stats.morningStats.moodDistribution).length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2">Morning Moods</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(stats.morningStats.moodDistribution)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 4)
                      .map(([mood, count]) => (
                        <div
                          key={mood}
                          className="flex items-center gap-1 bg-[rgba(255,255,255,0.08)] rounded-full px-3 py-1"
                        >
                          <span>{moodEmojis[mood] || "😐"}</span>
                          <span className="text-xs text-foreground">{mood}</span>
                          <span className="text-xs text-muted-foreground">({count})</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Top Categories */}
              {stats.morningStats.topCategories.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Focus Areas</p>
                  <div className="flex flex-wrap gap-2">
                    {stats.morningStats.topCategories.map(({ category, count }) => (
                      <div
                        key={category}
                        className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1"
                      >
                        <span className="text-xs text-amber-400 capitalize">{category}</span>
                        <span className="text-xs text-amber-500/60">×{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-4">
              <Sunrise className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No morning entries yet</p>
              <button
                onClick={() => navigate("/journal/morning-mindset")}
                className="mt-2 text-xs text-amber-500 hover:underline"
              >
                Start your morning ritual →
              </button>
            </div>
          )}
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
