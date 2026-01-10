import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { 
  ArrowLeft, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  MessageSquare,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Info,
  Zap,
  Heart
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, subMonths, startOfYear, differenceInDays, parseISO, isSameDay } from "date-fns";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COLORS = {
  background: "#0E1117",
  backgroundGradientStart: "#141822",
  surface: "rgba(255,255,255,0.05)",
  surfaceElevated: "rgba(255,255,255,0.08)",
  border: "rgba(255,255,255,0.08)",
  textPrimary: "#E5E7EB",
  textSecondary: "#9CA3AF",
  textMuted: "#6B7280",
  // Mood category colors
  energized: "#34D399",
  balanced: "#FBBF24",
  stressed: "#FB7185",
  drained: "#94A3B8",
  motivated: "#60A5FA",
  // Accent
  accent: "#FBBF24",
  positive: "#34D399",
  negative: "#FB7185",
};

const MOOD_CATEGORIES = {
  Energized: { color: COLORS.energized, emoji: "⚡" },
  Balanced: { color: COLORS.balanced, emoji: "☀️" },
  Stressed: { color: COLORS.stressed, emoji: "😰" },
  Drained: { color: COLORS.drained, emoji: "😔" },
  Motivated: { color: COLORS.motivated, emoji: "🚀" },
};

type MoodCategory = keyof typeof MOOD_CATEGORIES;

const timeFilters = ["1M", "3M", "6M", "YTD", "Custom"] as const;
type TimeFilter = typeof timeFilters[number];

const getDateRange = (filter: TimeFilter, customStart?: Date, customEnd?: Date) => {
  const now = new Date();
  switch (filter) {
    case "1M": return { start: subDays(now, 30), end: now };
    case "3M": return { start: subMonths(now, 3), end: now };
    case "6M": return { start: subMonths(now, 6), end: now };
    case "YTD": return { start: startOfYear(now), end: now };
    case "Custom": return { start: customStart || subMonths(now, 3), end: customEnd || now };
    default: return { start: subMonths(now, 1), end: now };
  }
};

// Calculate mood score from check-in data
const calculateMoodScore = (mood: string, energyTags: string[] = []): number => {
  const moodScores: Record<string, number> = {
    "amazing": 9.0, "great": 8.0, "good": 7.0, "okay": 6.0, 
    "meh": 5.0, "bad": 4.0, "terrible": 3.0,
  };
  
  let score = moodScores[mood.toLowerCase()] || 6.0;
  
  energyTags.forEach(tag => {
    const t = tag.toLowerCase();
    if (t.includes("energized") || t.includes("motivated")) score += 0.5;
    if (t.includes("stressed") || t.includes("anxious")) score -= 0.5;
    if (t.includes("tired") || t.includes("drained")) score -= 0.7;
  });
  
  return Math.max(0, Math.min(10, score));
};

// Convert mood score to category
const getMoodCategory = (score: number, tags: string[] = []): MoodCategory => {
  const tagLower = tags.map(t => t.toLowerCase());
  
  if (tagLower.includes("energized") || score >= 7.8) return "Energized";
  if (tagLower.includes("motivated") || (score >= 7.0 && score < 8.2)) return "Motivated";
  if (tagLower.includes("stressed") || (score >= 4.8 && score < 6.2)) return "Stressed";
  if (tagLower.includes("drained") || tagLower.includes("tired") || score <= 4.7) return "Drained";
  return "Balanced";
};

interface TimelineDay {
  date: string;
  displayDate: string;
  score: number;
  category: MoodCategory;
  hasCheckIn: boolean;
  reflection?: string;
}

interface HabitCorrelation {
  habitTitle: string;
  completedDays: number;
  avgMoodWhenCompleted: number;
  avgMoodWhenMissed: number;
  moodBoost: number;
}

interface ReflectionHighlight {
  id: string;
  date: string;
  content: string;
  mood: string;
  category: MoodCategory;
}

export default function MoodDetailPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("1M");
  const [showCustomPicker, setShowCustomPicker] = useState(false);
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>(subMonths(new Date(), 3));
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>(new Date());
  const [isLoading, setIsLoading] = useState(true);
  
  // Data states
  const [averageScore, setAverageScore] = useState(7.2);
  const [totalCheckIns, setTotalCheckIns] = useState(0);
  const [moodTrend, setMoodTrend] = useState(0);
  const [dominantMood, setDominantMood] = useState<MoodCategory>("Balanced");
  const [moodDistribution, setMoodDistribution] = useState<{ category: MoodCategory; count: number; percentage: number }[]>([]);
  const [timelineData, setTimelineData] = useState<TimelineDay[]>([]);
  const [habitCorrelations, setHabitCorrelations] = useState<HabitCorrelation[]>([]);
  const [reflectionHighlights, setReflectionHighlights] = useState<ReflectionHighlight[]>([]);
  const [weeklyAverages, setWeeklyAverages] = useState<{ week: string; score: number }[]>([]);

  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true);
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setIsLoading(false);
        return;
      }

      const userId = session.session.user.id;
      const { start, end } = getDateRange(timeFilter, customStartDate, customEndDate);
      const startStr = format(start, "yyyy-MM-dd");
      const endStr = format(end, "yyyy-MM-dd");

      // Fetch check-ins
      const { data: checkIns } = await supabase
        .from("check_ins")
        .select("*")
        .eq("user_id", userId)
        .gte("check_in_date", startStr)
        .lte("check_in_date", endStr)
        .order("check_in_date", { ascending: true });

      // Fetch habits
      const { data: habits } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", userId)
        .gte("created_at", startStr)
        .lte("created_at", endStr);

      // Fetch reflections
      const { data: reflections } = await supabase
        .from("reflections")
        .select("*")
        .eq("user_id", userId)
        .gte("reflection_date", startStr)
        .lte("reflection_date", endStr)
        .order("reflection_date", { ascending: false });

      // Process check-ins for timeline and distribution
      if (checkIns && checkIns.length > 0) {
        setTotalCheckIns(checkIns.length);

        // Build timeline
        const timeline: TimelineDay[] = [];
        const categoryCount: Record<MoodCategory, number> = {
          Energized: 0, Balanced: 0, Stressed: 0, Drained: 0, Motivated: 0
        };
        let totalScore = 0;
        const weeklyScores: Record<string, number[]> = {};

        checkIns.forEach((checkIn) => {
          const score = calculateMoodScore(checkIn.mood, checkIn.energy_tags || []);
          const category = getMoodCategory(score, checkIn.energy_tags || []);
          
          categoryCount[category]++;
          totalScore += score;

          const weekNum = `W${Math.ceil(new Date(checkIn.check_in_date).getDate() / 7)}`;
          if (!weeklyScores[weekNum]) weeklyScores[weekNum] = [];
          weeklyScores[weekNum].push(score);

          timeline.push({
            date: checkIn.check_in_date,
            displayDate: format(new Date(checkIn.check_in_date), "MMM d"),
            score,
            category,
            hasCheckIn: true,
            reflection: checkIn.reflection || undefined,
          });
        });

        setTimelineData(timeline);
        setAverageScore(Math.round((totalScore / checkIns.length) * 10) / 10);

        // Weekly averages for chart
        const weeklyAvg = Object.entries(weeklyScores).map(([week, scores]) => ({
          week,
          score: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
        }));
        setWeeklyAverages(weeklyAvg);

        // Mood distribution
        const total = Object.values(categoryCount).reduce((a, b) => a + b, 0);
        const distribution = Object.entries(categoryCount)
          .filter(([_, count]) => count > 0)
          .map(([category, count]) => ({
            category: category as MoodCategory,
            count,
            percentage: Math.round((count / total) * 100),
          }))
          .sort((a, b) => b.percentage - a.percentage);
        
        setMoodDistribution(distribution);
        setDominantMood(distribution[0]?.category || "Balanced");

        // Calculate trend (compare first half to second half)
        const mid = Math.floor(checkIns.length / 2);
        if (mid > 0) {
          const firstHalfAvg = checkIns.slice(0, mid).reduce((sum, c) => 
            sum + calculateMoodScore(c.mood, c.energy_tags || []), 0) / mid;
          const secondHalfAvg = checkIns.slice(mid).reduce((sum, c) => 
            sum + calculateMoodScore(c.mood, c.energy_tags || []), 0) / (checkIns.length - mid);
          setMoodTrend(Math.round((secondHalfAvg - firstHalfAvg) * 10));
        }
      } else {
        // Demo data
        setTotalCheckIns(24);
        setAverageScore(7.2);
        setMoodTrend(8);
        setDominantMood("Balanced");
        setMoodDistribution([
          { category: "Balanced", count: 10, percentage: 42 },
          { category: "Energized", count: 5, percentage: 21 },
          { category: "Motivated", count: 4, percentage: 17 },
          { category: "Stressed", count: 3, percentage: 12 },
          { category: "Drained", count: 2, percentage: 8 },
        ]);
        setTimelineData([
          { date: "2026-01-03", displayDate: "Jan 3", score: 7.5, category: "Balanced", hasCheckIn: true },
          { date: "2026-01-04", displayDate: "Jan 4", score: 8.2, category: "Energized", hasCheckIn: true },
          { date: "2026-01-05", displayDate: "Jan 5", score: 6.8, category: "Balanced", hasCheckIn: true },
          { date: "2026-01-06", displayDate: "Jan 6", score: 7.8, category: "Motivated", hasCheckIn: true },
          { date: "2026-01-07", displayDate: "Jan 7", score: 5.5, category: "Stressed", hasCheckIn: true },
          { date: "2026-01-08", displayDate: "Jan 8", score: 7.2, category: "Balanced", hasCheckIn: true },
          { date: "2026-01-09", displayDate: "Jan 9", score: 8.0, category: "Energized", hasCheckIn: true },
        ]);
        setWeeklyAverages([
          { week: "W1", score: 7.0 },
          { week: "W2", score: 7.4 },
          { week: "W3", score: 6.8 },
          { week: "W4", score: 7.6 },
        ]);
      }

      // Process habit correlations
      if (habits && habits.length > 0 && checkIns && checkIns.length > 0) {
        const habitGroups: Record<string, { completed: boolean; date: string }[]> = {};
        
        habits.forEach((habit) => {
          if (!habitGroups[habit.title]) habitGroups[habit.title] = [];
          habitGroups[habit.title].push({
            completed: habit.completed,
            date: format(new Date(habit.created_at), "yyyy-MM-dd"),
          });
        });

        const correlations: HabitCorrelation[] = [];
        
        Object.entries(habitGroups).forEach(([title, entries]) => {
          const completedDates = entries.filter(e => e.completed).map(e => e.date);
          const missedDates = entries.filter(e => !e.completed).map(e => e.date);
          
          let completedMoodSum = 0;
          let completedCount = 0;
          let missedMoodSum = 0;
          let missedCount = 0;

          checkIns.forEach((checkIn) => {
            const score = calculateMoodScore(checkIn.mood, checkIn.energy_tags || []);
            if (completedDates.includes(checkIn.check_in_date)) {
              completedMoodSum += score;
              completedCount++;
            } else if (missedDates.includes(checkIn.check_in_date)) {
              missedMoodSum += score;
              missedCount++;
            }
          });

          if (completedCount > 0 || missedCount > 0) {
            const avgCompleted = completedCount > 0 ? completedMoodSum / completedCount : 0;
            const avgMissed = missedCount > 0 ? missedMoodSum / missedCount : 0;
            
            correlations.push({
              habitTitle: title,
              completedDays: completedCount,
              avgMoodWhenCompleted: Math.round(avgCompleted * 10) / 10,
              avgMoodWhenMissed: Math.round(avgMissed * 10) / 10,
              moodBoost: Math.round((avgCompleted - avgMissed) * 10) / 10,
            });
          }
        });

        setHabitCorrelations(correlations.sort((a, b) => b.moodBoost - a.moodBoost).slice(0, 5));
      } else {
        // Demo correlations
        setHabitCorrelations([
          { habitTitle: "Morning Meditation", completedDays: 18, avgMoodWhenCompleted: 7.8, avgMoodWhenMissed: 6.2, moodBoost: 1.6 },
          { habitTitle: "Exercise", completedDays: 14, avgMoodWhenCompleted: 7.5, avgMoodWhenMissed: 6.5, moodBoost: 1.0 },
          { habitTitle: "8 Hours Sleep", completedDays: 20, avgMoodWhenCompleted: 7.6, avgMoodWhenMissed: 5.8, moodBoost: 1.8 },
          { habitTitle: "Read 30 mins", completedDays: 12, avgMoodWhenCompleted: 7.2, avgMoodWhenMissed: 6.8, moodBoost: 0.4 },
        ]);
      }

      // Process reflection highlights
      if (reflections && reflections.length > 0) {
        const highlights: ReflectionHighlight[] = reflections.slice(0, 5).map((r) => {
          const matchingCheckIn = checkIns?.find(c => c.check_in_date === r.reflection_date);
          const score = matchingCheckIn ? calculateMoodScore(matchingCheckIn.mood, matchingCheckIn.energy_tags || []) : 6.5;
          
          return {
            id: r.id,
            date: format(new Date(r.reflection_date), "MMM d"),
            content: r.content,
            mood: r.mood || "okay",
            category: getMoodCategory(score),
          };
        });
        setReflectionHighlights(highlights);
      } else {
        setReflectionHighlights([
          { id: "1", date: "Jan 8", content: "Had a productive morning. The new routine is really working out well.", mood: "good", category: "Energized" },
          { id: "2", date: "Jan 6", content: "Feeling grateful for the small wins today. Taking things one step at a time.", mood: "great", category: "Motivated" },
          { id: "3", date: "Jan 4", content: "Balanced day overall. Work was busy but managed to squeeze in a walk.", mood: "okay", category: "Balanced" },
        ]);
      }

      setIsLoading(false);
    };

    fetchAllData();
  }, [timeFilter, customStartDate, customEndDate]);

  const handleFilterChange = (filter: TimeFilter) => {
    if (filter === "Custom") {
      setShowCustomPicker(true);
    } else {
      setTimeFilter(filter);
    }
  };

  const handleApplyCustomRange = () => {
    setTimeFilter("Custom");
    setShowCustomPicker(false);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div
          className="px-3 py-2 rounded-xl backdrop-blur-xl border border-white/10"
          style={{ background: "rgba(14,17,23,0.95)" }}
        >
          <p className="text-xs text-white/60">{data.displayDate || data.week}</p>
          <p className="text-sm font-semibold text-white">Score: {data.score}</p>
          {data.category && (
            <p className="text-xs" style={{ color: MOOD_CATEGORIES[data.category as MoodCategory]?.color }}>
              {data.category}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <MobileLayout>
      <div 
        className="min-h-screen pb-8 overflow-y-auto"
        style={{ background: `linear-gradient(to bottom, ${COLORS.backgroundGradientStart}, ${COLORS.background})` }}
      >
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-4">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate("/insights")}
              className="p-2 rounded-full"
              style={{ background: COLORS.surface }}
            >
              <ArrowLeft className="w-5 h-5" style={{ color: COLORS.textPrimary }} />
            </motion.button>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" style={{ color: COLORS.accent }} />
              <h1 className="text-xl font-bold" style={{ color: COLORS.textPrimary }}>HappySpark</h1>
            </div>
          </div>
          
          <p className="text-sm mb-4" style={{ color: COLORS.textSecondary }}>
            Understand your patterns, not perfection
          </p>

          {/* Time Filter Chips */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            {timeFilters.map((filter) => (
              <motion.button
                key={filter}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleFilterChange(filter)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                  timeFilter === filter ? "text-white" : "text-white/60"
                )}
                style={{
                  background: timeFilter === filter ? "rgba(251,191,36,0.25)" : COLORS.surface,
                  border: timeFilter === filter ? "1px solid rgba(251,191,36,0.4)" : `1px solid ${COLORS.border}`,
                }}
              >
                {filter}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Main Score Card */}
        <div className="px-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[22px] p-5 relative overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${COLORS.surfaceElevated}, ${COLORS.surface})`,
              border: `1px solid ${COLORS.border}`,
              boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
            }}
          >
            {/* Glow */}
            <div 
              className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl opacity-20"
              style={{ background: COLORS.accent }}
            />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs mb-1" style={{ color: COLORS.textSecondary }}>Average Mood Score</p>
                  <div className="flex items-baseline gap-2">
                    <motion.span
                      key={averageScore}
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className="text-5xl font-bold"
                      style={{ color: COLORS.textPrimary }}
                    >
                      {averageScore}
                    </motion.span>
                    <span className="text-lg" style={{ color: COLORS.textMuted }}>/10</span>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-2">
                    {moodTrend >= 0 ? (
                      <TrendingUp className="w-4 h-4" style={{ color: COLORS.positive }} />
                    ) : (
                      <TrendingDown className="w-4 h-4" style={{ color: COLORS.negative }} />
                    )}
                    <span 
                      className="text-sm font-medium"
                      style={{ color: moodTrend >= 0 ? COLORS.positive : COLORS.negative }}
                    >
                      {moodTrend >= 0 ? "+" : ""}{moodTrend}% from last period
                    </span>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-4xl mb-1">{MOOD_CATEGORIES[dominantMood]?.emoji}</div>
                  <p className="text-xs" style={{ color: COLORS.textSecondary }}>
                    Mostly {dominantMood.toLowerCase()}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Stats */}
        <div className="px-4 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-xl p-4"
              style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}` }}
            >
              <Calendar className="w-5 h-5 mb-2" style={{ color: COLORS.accent }} />
              <p className="text-2xl font-bold" style={{ color: COLORS.textPrimary }}>{totalCheckIns}</p>
              <p className="text-xs" style={{ color: COLORS.textMuted }}>Check-ins</p>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-xl p-4"
              style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}` }}
            >
              <span className="text-2xl block mb-2">{MOOD_CATEGORIES[dominantMood]?.emoji}</span>
              <p className="text-lg font-bold" style={{ color: COLORS.textPrimary }}>{dominantMood}</p>
              <p className="text-xs" style={{ color: COLORS.textMuted }}>Most Common</p>
            </motion.div>
          </div>
        </div>

        {/* Mood Timeline Chart */}
        <div className="px-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-[22px] p-4"
            style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}` }}
          >
            <h3 className="text-sm font-semibold mb-4" style={{ color: COLORS.textPrimary }}>
              Mood Timeline
            </h3>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="moodTimelineGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={COLORS.accent} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="displayDate" 
                    tick={{ fill: COLORS.textMuted, fontSize: 10 }} 
                    axisLine={false} 
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    domain={[0, 10]} 
                    ticks={[2, 4, 6, 8, 10]}
                    tick={{ fill: COLORS.textMuted, fontSize: 10 }} 
                    axisLine={false} 
                    tickLine={false}
                    width={25}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke={COLORS.accent} 
                    strokeWidth={2.5} 
                    fill="url(#moodTimelineGrad)"
                    dot={(props) => {
                      const { cx, cy, payload } = props;
                      return (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={4}
                          fill={MOOD_CATEGORIES[payload.category as MoodCategory]?.color || COLORS.accent}
                          stroke="#0E1117"
                          strokeWidth={2}
                        />
                      );
                    }}
                    activeDot={{ r: 6, fill: COLORS.accent, stroke: "#fff", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Mood Distribution */}
        <div className="px-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="rounded-[22px] p-4"
            style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}` }}
          >
            <h3 className="text-sm font-semibold mb-4" style={{ color: COLORS.textPrimary }}>
              Mood Distribution
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={moodDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      dataKey="percentage"
                      animationDuration={700}
                      animationEasing="ease-out"
                    >
                      {moodDistribution.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={MOOD_CATEGORIES[entry.category]?.color || COLORS.textMuted}
                          stroke="transparent"
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="flex-1 space-y-2">
                {moodDistribution.map((item, index) => (
                  <motion.div
                    key={item.category}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className="flex items-center gap-2"
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: MOOD_CATEGORIES[item.category]?.color }}
                    />
                    <span className="text-xs flex-1" style={{ color: COLORS.textSecondary }}>
                      {item.category}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: COLORS.textPrimary }}>
                      {item.percentage}%
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Habit Correlations */}
        <div className="px-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-[22px] p-4"
            style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}` }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold" style={{ color: COLORS.textPrimary }}>
                Habit Correlations
              </h3>
              <div className="flex items-center gap-1">
                <Info className="w-3.5 h-3.5" style={{ color: COLORS.textMuted }} />
                <span className="text-[10px]" style={{ color: COLORS.textMuted }}>Mood boost when completed</span>
              </div>
            </div>
            
            <div className="space-y-3">
              {habitCorrelations.map((habit, index) => (
                <motion.div
                  key={habit.habitTitle}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + index * 0.05 }}
                  className="flex items-center gap-3"
                >
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: habit.moodBoost > 0 ? "rgba(52,211,153,0.15)" : "rgba(148,163,184,0.15)" }}
                  >
                    {habit.moodBoost > 0 ? (
                      <Zap className="w-5 h-5" style={{ color: COLORS.positive }} />
                    ) : (
                      <Heart className="w-5 h-5" style={{ color: COLORS.textMuted }} />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: COLORS.textPrimary }}>
                      {habit.habitTitle}
                    </p>
                    <p className="text-xs" style={{ color: COLORS.textMuted }}>
                      Completed {habit.completedDays} days
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <p 
                      className="text-sm font-bold"
                      style={{ color: habit.moodBoost > 0 ? COLORS.positive : COLORS.textMuted }}
                    >
                      {habit.moodBoost > 0 ? "+" : ""}{habit.moodBoost}
                    </p>
                    <p className="text-[10px]" style={{ color: COLORS.textMuted }}>mood pts</p>
                  </div>
                </motion.div>
              ))}
            </div>
            
            {habitCorrelations.length === 0 && (
              <p className="text-sm text-center py-4" style={{ color: COLORS.textMuted }}>
                Complete more habits to see correlations
              </p>
            )}
          </motion.div>
        </div>

        {/* Reflection Highlights */}
        <div className="px-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="rounded-[22px] p-4"
            style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}` }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold" style={{ color: COLORS.textPrimary }}>
                Reflection Highlights
              </h3>
              <ChevronRight className="w-4 h-4" style={{ color: COLORS.textMuted }} />
            </div>
            
            <div className="space-y-3">
              {reflectionHighlights.map((reflection, index) => (
                <motion.div
                  key={reflection.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  className="p-3 rounded-xl"
                  style={{ background: COLORS.surfaceElevated }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{MOOD_CATEGORIES[reflection.category]?.emoji}</span>
                      <span 
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{ 
                          background: `${MOOD_CATEGORIES[reflection.category]?.color}20`,
                          color: MOOD_CATEGORIES[reflection.category]?.color 
                        }}
                      >
                        {reflection.category}
                      </span>
                    </div>
                    <span className="text-xs" style={{ color: COLORS.textMuted }}>{reflection.date}</span>
                  </div>
                  <p className="text-sm line-clamp-2" style={{ color: COLORS.textSecondary }}>
                    {reflection.content}
                  </p>
                </motion.div>
              ))}
            </div>
            
            {reflectionHighlights.length === 0 && (
              <div className="text-center py-6">
                <MessageSquare className="w-8 h-8 mx-auto mb-2" style={{ color: COLORS.textMuted }} />
                <p className="text-sm" style={{ color: COLORS.textMuted }}>No reflections yet</p>
                <Button
                  onClick={() => navigate("/reflect")}
                  className="mt-3 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30"
                >
                  Write a Reflection
                </Button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Weekly Summary Chart */}
        <div className="px-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-[22px] p-4"
            style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}` }}
          >
            <h3 className="text-sm font-semibold mb-4" style={{ color: COLORS.textPrimary }}>
              Weekly Averages
            </h3>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyAverages} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <XAxis 
                    dataKey="week" 
                    tick={{ fill: COLORS.textMuted, fontSize: 10 }} 
                    axisLine={false} 
                    tickLine={false}
                  />
                  <YAxis 
                    domain={[0, 10]} 
                    tick={{ fill: COLORS.textMuted, fontSize: 10 }} 
                    axisLine={false} 
                    tickLine={false}
                    width={25}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar 
                    dataKey="score" 
                    radius={[6, 6, 0, 0]}
                    animationDuration={800}
                    animationEasing="ease-out"
                  >
                    {weeklyAverages.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.score >= 7 ? COLORS.positive : entry.score >= 5 ? COLORS.balanced : COLORS.stressed}
                        fillOpacity={0.7 + index * 0.075}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Insight Tip */}
        <div className="px-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="rounded-[22px] p-4"
            style={{ 
              background: "linear-gradient(135deg, rgba(251,191,36,0.1), rgba(52,211,153,0.1))",
              border: `1px solid rgba(251,191,36,0.2)`,
            }}
          >
            <div className="flex items-start gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(251,191,36,0.2)" }}
              >
                <Sparkles className="w-5 h-5" style={{ color: COLORS.accent }} />
              </div>
              <div>
                <p className="text-sm font-medium mb-1" style={{ color: COLORS.textPrimary }}>
                  Insight
                </p>
                <p className="text-xs" style={{ color: COLORS.textSecondary }}>
                  Your mood tends to be {moodTrend >= 0 ? "higher" : "lower"} when you complete your morning habits. 
                  Consider making them a priority to maintain your {dominantMood.toLowerCase()} baseline.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Custom Range Picker Sheet */}
      <Sheet open={showCustomPicker} onOpenChange={setShowCustomPicker}>
        <SheetContent side="bottom" className="bg-[#0E1117] border-t border-white/10 rounded-t-3xl">
          <SheetHeader className="pb-4">
            <SheetTitle className="text-white text-lg">Select Date Range</SheetTitle>
          </SheetHeader>
          
          <div className="space-y-4">
            <div>
              <p className="text-sm text-white/60 mb-2">Start Date</p>
              <CalendarComponent
                mode="single"
                selected={customStartDate}
                onSelect={setCustomStartDate}
                className="rounded-xl border border-white/10 bg-white/5 pointer-events-auto"
              />
            </div>
            
            <div>
              <p className="text-sm text-white/60 mb-2">End Date</p>
              <CalendarComponent
                mode="single"
                selected={customEndDate}
                onSelect={setCustomEndDate}
                className="rounded-xl border border-white/10 bg-white/5 pointer-events-auto"
              />
            </div>
            
            <Button
              onClick={handleApplyCustomRange}
              className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-xl py-3"
            >
              Apply
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </MobileLayout>
  );
}
