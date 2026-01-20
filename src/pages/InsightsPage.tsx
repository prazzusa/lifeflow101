import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { WeightInsightTile } from "@/components/insights/WeightInsightTile";
import { HappySparkTile } from "@/components/insights/HappySparkTile";
import {
  TrendingUp,
  TrendingDown,
  Scale,
  Sparkles,
  Calendar,
  Flame,
  ChevronDown,
  Brain,
  Bell,
  Activity,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, startOfYear, differenceInDays } from "date-fns";

// Time filters including YTD
const timeFilters = [
  { id: "7D", label: "Last 7 Days" },
  { id: "30D", label: "Last 30 Days" },
  { id: "90D", label: "Last 90 Days" },
  { id: "YTD", label: "Year to Date" },
  { id: "1Y", label: "Last Year" },
];

// Category configuration with distinct gradients
const categoryConfig = {
  workout: {
    id: "workout",
    label: "Workout",
    icon: Activity,
    gradient: "from-emerald-500/20 via-emerald-600/10 to-transparent",
    border: "border-emerald-500/30",
    accent: "#10B981",
    chartColor: "#34D399",
    glowColor: "rgba(16, 185, 129, 0.3)",
  },
  nutrition: {
    id: "nutrition",
    label: "Nutrition",
    icon: Flame,
    gradient: "from-orange-500/20 via-amber-600/10 to-transparent",
    border: "border-orange-500/30",
    accent: "#F97316",
    chartColor: "#FB923C",
    glowColor: "rgba(249, 115, 22, 0.3)",
  },
  weight: {
    id: "weight",
    label: "Weight",
    icon: Scale,
    gradient: "from-violet-500/20 via-purple-600/10 to-transparent",
    border: "border-violet-500/30",
    accent: "#8B5CF6",
    chartColor: "#A78BFA",
    glowColor: "rgba(139, 92, 246, 0.3)",
  },
  habits: {
    id: "habits",
    label: "Habits",
    icon: TrendingUp,
    gradient: "from-blue-500/20 via-cyan-600/10 to-transparent",
    border: "border-blue-500/30",
    accent: "#3B82F6",
    chartColor: "#60A5FA",
    glowColor: "rgba(59, 130, 246, 0.3)",
  },
  mood: {
    id: "mood",
    label: "Mood",
    icon: Brain,
    gradient: "from-yellow-500/20 via-amber-500/10 to-transparent",
    border: "border-yellow-500/30",
    accent: "#EAB308",
    chartColor: "#FACC15",
    glowColor: "rgba(234, 179, 8, 0.3)",
  },
  reminders: {
    id: "reminders",
    label: "Reminders",
    icon: Bell,
    gradient: "from-pink-500/20 via-rose-600/10 to-transparent",
    border: "border-pink-500/30",
    accent: "#EC4899",
    chartColor: "#F472B6",
    glowColor: "rgba(236, 72, 153, 0.3)",
  },
  goals: {
    id: "goals",
    label: "Goals",
    icon: TrendingUp,
    gradient: "from-teal-500/20 via-cyan-600/10 to-transparent",
    border: "border-teal-500/30",
    accent: "#14B8A6",
    chartColor: "#2DD4BF",
    glowColor: "rgba(20, 184, 166, 0.3)",
  },
};

// Helper to get date range based on filter
const getDateRange = (filter: string) => {
  const now = new Date();
  switch (filter) {
    case "7D":
      return { start: subDays(now, 7), end: now, days: 7 };
    case "30D":
      return { start: subDays(now, 30), end: now, days: 30 };
    case "90D":
      return { start: subDays(now, 90), end: now, days: 90 };
    case "YTD":
      return { start: startOfYear(now), end: now, days: differenceInDays(now, startOfYear(now)) };
    case "1Y":
      return { start: subDays(now, 365), end: now, days: 365 };
    default:
      return { start: subDays(now, 30), end: now, days: 30 };
  }
};

// Animated counter component
function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 800;
    const steps = 20;
    const increment = value / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

// Demo data for tiles when no real data exists
const demoData = {
  workout: {
    workouts: 8,
    calories: 1850,
    trend: 24,
    chartData: [
      { week: "W1", count: 2 },
      { week: "W2", count: 3 },
      { week: "W3", count: 4 },
      { week: "W4", count: 5 },
    ],
  },
  nutrition: {
    avgCalories: 2050,
    daysOnGoal: 5,
    chartData: [{ calories: 1800 }, { calories: 2100 }, { calories: 1950 }, { calories: 2200 }, { calories: 1900 }],
  },
  habits: {
    completed: 12,
    total: 18,
    rate: 68,
  },
  reminders: {
    completed: 24,
    pending: 3,
    rate: 89,
  },
};

// Workout Insight Tile
function WorkoutTile({ timeFilter, onTap }: { timeFilter: string; onTap: () => void }) {
  const [data, setData] = useState<{ workouts: number; calories: number; trend: number; chartData: any[]; isDemo: boolean }>({
    ...demoData.workout,
    isDemo: true,
  });
  const config = categoryConfig.workout;
  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setData({ ...demoData.workout, isDemo: true });
        return;
      }

      const { data: workouts } = await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("workout_date", format(start, "yyyy-MM-dd"))
        .lte("workout_date", format(end, "yyyy-MM-dd"));

      if (workouts && workouts.length > 0) {
        const totalCalories = workouts.reduce((sum, w) => sum + (w.calories || 0), 0);

        // Group by week for chart
        const weeklyData: Record<string, number> = {};
        workouts.forEach((w) => {
          const weekNum = `W${Math.ceil(new Date(w.workout_date).getDate() / 7)}`;
          weeklyData[weekNum] = (weeklyData[weekNum] || 0) + 1;
        });

        const chartData = Object.entries(weeklyData).map(([week, count]) => ({
          week,
          count,
        }));

        setData({
          workouts: workouts.length,
          calories: totalCalories,
          trend: workouts.length > 3 ? Math.round((workouts.length / 3) * 10) : 15,
          chartData: chartData.length > 0 ? chartData : demoData.workout.chartData,
          isDemo: false,
        });
      } else {
        setData({ ...demoData.workout, isDemo: true });
      }
    };
    fetchData();
  }, [timeFilter, start, end]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.05 }}
      whileTap={{ scale: 0.97 }}
      onClick={onTap}
      className={`rounded-2xl p-4 bg-gradient-to-br ${config.gradient} backdrop-blur-xl border ${config.border} relative overflow-hidden cursor-pointer`}
    >
      {/* Glow effect */}
      <div
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-40"
        style={{ background: config.glowColor }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <config.icon className="w-4 h-4" style={{ color: config.accent }} />
            <h3 className="font-semibold text-white text-sm">{config.label}</h3>
          </div>
          <ChevronRight className="w-4 h-4 text-white/40" />
        </div>

        <p className="text-xs text-white/70 mb-1">
          <span className="text-white font-bold text-lg">
            <AnimatedCounter value={data.workouts} />
          </span>{" "}
          workouts
          {data.isDemo && <span className="ml-1 text-[8px] text-white/40">(demo)</span>}
        </p>

        <div className="flex items-center gap-1 mb-2">
          <TrendingUp className="w-3 h-3 text-emerald-400" />
          <span className="text-emerald-400 text-xs font-medium">+{data.trend}%</span>
        </div>

        <div className="h-16 -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.chartData}>
              <defs>
                <linearGradient id="workoutGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={config.chartColor} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={config.chartColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="week" tick={{ fill: "#8B87A6", fontSize: 9 }} axisLine={false} tickLine={false} />
              <Area type="monotone" dataKey="count" stroke={config.chartColor} strokeWidth={2} fill="url(#workoutGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

// Nutrition Insight Tile
function NutritionTile({ timeFilter, onTap }: { timeFilter: string; onTap: () => void }) {
  const [data, setData] = useState<{ avgCalories: number; daysOnGoal: number; chartData: any[]; isDemo: boolean }>({
    ...demoData.nutrition,
    isDemo: true,
  });
  const config = categoryConfig.nutrition;
  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setData({ ...demoData.nutrition, isDemo: true });
        return;
      }

      const { data: logs } = await supabase
        .from("food_logs")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("log_date", format(start, "yyyy-MM-dd"))
        .lte("log_date", format(end, "yyyy-MM-dd"));

      if (logs && logs.length > 0) {
        const dailyCalories: Record<string, number> = {};
        logs.forEach((log) => {
          dailyCalories[log.log_date] = (dailyCalories[log.log_date] || 0) + log.total_calories;
        });

        const days = Object.keys(dailyCalories).length || 1;
        const totalCalories = Object.values(dailyCalories).reduce((a, b) => a + b, 0);
        const daysOnGoal = Object.values(dailyCalories).filter((cal) => cal >= 1800 && cal <= 2400).length;

        const chartData = Object.entries(dailyCalories)
          .slice(-5)
          .map(([, cal]) => ({
            calories: cal,
          }));

        setData({
          avgCalories: Math.round(totalCalories / days),
          daysOnGoal,
          chartData: chartData.length > 0 ? chartData : demoData.nutrition.chartData,
          isDemo: false,
        });
      } else {
        setData({ ...demoData.nutrition, isDemo: true });
      }
    };
    fetchData();
  }, [timeFilter, start, end]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1 }}
      whileTap={{ scale: 0.97 }}
      onClick={onTap}
      className={`rounded-2xl p-4 bg-gradient-to-br ${config.gradient} backdrop-blur-xl border ${config.border} relative overflow-hidden cursor-pointer`}
    >
      <div
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-40"
        style={{ background: config.glowColor }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <config.icon className="w-4 h-4" style={{ color: config.accent }} />
            <h3 className="font-semibold text-white text-sm">{config.label}</h3>
          </div>
          <ChevronRight className="w-4 h-4 text-white/40" />
        </div>

        <p className="text-xs text-white/70 mb-1">
          Avg.{" "}
          <span className="text-white font-bold text-lg">
            <AnimatedCounter value={data.avgCalories} />
          </span>{" "}
          cal/day
          {data.isDemo && <span className="ml-1 text-[8px] text-white/40">(demo)</span>}
        </p>

        <div className="h-16 -mx-1 mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.chartData}>
              <Bar dataKey="calories" radius={[3, 3, 0, 0]}>
                {data.chartData.map((_, index) => (
                  <Cell key={index} fill={config.chartColor} fillOpacity={0.6 + index * 0.08} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

// Habits Insight Tile
function HabitsTile({ timeFilter, onTap }: { timeFilter: string; onTap: () => void }) {
  const [data, setData] = useState<{ completed: number; total: number; rate: number; isDemo: boolean }>({
    ...demoData.habits,
    isDemo: true,
  });
  const config = categoryConfig.habits;
  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setData({ ...demoData.habits, isDemo: true });
        return;
      }

      const { data: habits } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("created_at", format(start, "yyyy-MM-dd"))
        .lte("created_at", format(end, "yyyy-MM-dd"));

      if (habits && habits.length > 0) {
        const completed = habits.filter((h) => h.completed).length;
        setData({
          completed,
          total: habits.length,
          rate: habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0,
          isDemo: false,
        });
      } else {
        setData({ ...demoData.habits, isDemo: true });
      }
    };
    fetchData();
  }, [timeFilter, start, end]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2 }}
      whileTap={{ scale: 0.97 }}
      onClick={onTap}
      className={`rounded-2xl p-4 bg-gradient-to-br ${config.gradient} backdrop-blur-xl border ${config.border} relative overflow-hidden cursor-pointer`}
    >
      <div
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-40"
        style={{ background: config.glowColor }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <config.icon className="w-4 h-4" style={{ color: config.accent }} />
            <h3 className="font-semibold text-white text-sm">{config.label}</h3>
          </div>
          <ChevronRight className="w-4 h-4 text-white/40" />
        </div>

        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white">
            <AnimatedCounter value={data.rate} suffix="%" />
          </span>
          <span className="text-xs text-white/60">completion</span>
          {data.isDemo && <span className="ml-1 text-[8px] text-white/40">(demo)</span>}
        </div>

        <div className="mt-3">
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${data.rate}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ backgroundColor: config.chartColor }}
            />
          </div>
        </div>

        <p className="text-[10px] text-white/50 mt-2">
          {data.completed} of {data.total} completed
        </p>
      </div>
    </motion.div>
  );
}

// Reminders Insight Tile
function RemindersTile({ timeFilter, onTap }: { timeFilter: string; onTap: () => void }) {
  const [data, setData] = useState<{ completed: number; pending: number; rate: number; isDemo: boolean }>({
    ...demoData.reminders,
    isDemo: true,
  });
  const config = categoryConfig.reminders;
  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setData({ ...demoData.reminders, isDemo: true });
        return;
      }

      const { data: reminders } = await supabase
        .from("reminders")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("created_at", format(start, "yyyy-MM-dd"))
        .lte("created_at", format(end, "yyyy-MM-dd"));

      if (reminders && reminders.length > 0) {
        const completed = reminders.filter((r) => r.completed).length;
        const pending = reminders.filter((r) => !r.completed).length;
        setData({
          completed,
          pending,
          rate: reminders.length > 0 ? Math.round((completed / reminders.length) * 100) : 0,
          isDemo: false,
        });
      } else {
        setData({ ...demoData.reminders, isDemo: true });
      }
    };
    fetchData();
  }, [timeFilter, start, end]);

  // Simple donut data
  const donutData = [
    { value: data.rate, fill: config.chartColor },
    { value: 100 - data.rate, fill: "rgba(255,255,255,0.1)" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
      whileTap={{ scale: 0.97 }}
      onClick={onTap}
      className={`rounded-2xl p-4 bg-gradient-to-br ${config.gradient} backdrop-blur-xl border ${config.border} relative overflow-hidden cursor-pointer`}
    >
      <div
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-40"
        style={{ background: config.glowColor }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <config.icon className="w-4 h-4" style={{ color: config.accent }} />
            <h3 className="font-semibold text-white text-sm">{config.label}</h3>
          </div>
          <ChevronRight className="w-4 h-4 text-white/40" />
        </div>

        <div className="flex items-center gap-3">
          <div className="w-14 h-14 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donutData} innerRadius={18} outerRadius={26} dataKey="value" startAngle={90} endAngle={-270} strokeWidth={0}>
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-bold text-xs">{data.rate}%</span>
            </div>
          </div>
          <div>
            <p className="text-lg font-bold text-white">{data.completed}</p>
            <p className="text-[10px] text-white/50">completed{data.isDemo && " (demo)"}</p>
          </div>
        </div>

        <p className="text-[10px] text-white/50 mt-2">{data.pending} pending</p>
      </div>
    </motion.div>
  );
}

// Goals Insight Tile
function GoalsTile({ timeFilter, onTap }: { timeFilter: string; onTap: () => void }) {
  const [data, setData] = useState<{ completed: number; inProgress: number; rate: number; isDemo: boolean }>({
    completed: 5,
    inProgress: 3,
    rate: 62,
    isDemo: true,
  });
  const config = categoryConfig.goals;
  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setData({ completed: 5, inProgress: 3, rate: 62, isDemo: true });
        return;
      }

      const { data: goals } = await supabase
        .from("goals")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("created_at", format(start, "yyyy-MM-dd"))
        .lte("created_at", format(end, "yyyy-MM-dd"));

      if (goals && goals.length > 0) {
        const completed = goals.filter((g) => g.completed).length;
        const inProgress = goals.filter((g) => !g.completed).length;
        setData({
          completed,
          inProgress,
          rate: goals.length > 0 ? Math.round((completed / goals.length) * 100) : 0,
          isDemo: false,
        });
      } else {
        setData({ completed: 5, inProgress: 3, rate: 62, isDemo: true });
      }
    };
    fetchData();
  }, [timeFilter, start, end]);

  // Simple donut data
  const donutData = [
    { value: data.rate, fill: config.chartColor },
    { value: 100 - data.rate, fill: "rgba(255,255,255,0.1)" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.35 }}
      whileTap={{ scale: 0.97 }}
      onClick={onTap}
      className={`rounded-2xl p-4 bg-gradient-to-br ${config.gradient} backdrop-blur-xl border ${config.border} relative overflow-hidden cursor-pointer`}
    >
      <div
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-40"
        style={{ background: config.glowColor }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <config.icon className="w-4 h-4" style={{ color: config.accent }} />
            <h3 className="font-semibold text-white text-sm">{config.label}</h3>
          </div>
          <ChevronRight className="w-4 h-4 text-white/40" />
        </div>

        <div className="flex items-center gap-3">
          <div className="w-14 h-14 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donutData} innerRadius={18} outerRadius={26} dataKey="value" startAngle={90} endAngle={-270} strokeWidth={0}>
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-bold text-xs">{data.rate}%</span>
            </div>
          </div>
          <div>
            <p className="text-lg font-bold text-white">{data.completed}</p>
            <p className="text-[10px] text-white/50">completed{data.isDemo && " (demo)"}</p>
          </div>
        </div>

        <p className="text-[10px] text-white/50 mt-2">{data.inProgress} in progress</p>
      </div>
    </motion.div>
  );
}

export default function InsightsPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState("30D");
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const currentFilterLabel = timeFilters.find((f) => f.id === timeFilter)?.label || "Last 30 Days";

  return (
    <MobileLayout>
      <div className="min-h-screen bg-gradient-to-b from-[#141822] to-[#0E1117] overflow-y-auto pb-24">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="px-5 pt-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-400" />
              <h1 className="text-2xl font-bold text-white">Insights</h1>
            </div>

            {/* Time Filter Dropdown */}
            <div className="relative">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/10 border border-white/10 text-sm text-white"
              >
                <Calendar className="w-4 h-4 text-violet-400" />
                <span className="text-xs">{currentFilterLabel}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilterMenu ? "rotate-180" : ""}`} />
              </motion.button>

              <AnimatePresence>
                {showFilterMenu && (
                  <>
                    {/* Backdrop */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-40"
                      onClick={() => setShowFilterMenu(false)}
                    />

                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      className="absolute right-0 top-12 z-50 w-48 rounded-xl bg-[#1a1a2e]/98 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden"
                    >
                      {timeFilters.map((filter) => (
                        <button
                          key={filter.id}
                          onClick={() => {
                            setTimeFilter(filter.id);
                            setShowFilterMenu(false);
                          }}
                          className={`w-full px-4 py-3 text-left text-sm transition-colors ${
                            timeFilter === filter.id ? "bg-violet-500/20 text-violet-300" : "text-white/70 hover:bg-white/5"
                          }`}
                        >
                          {filter.label}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Grid Layout - 2 columns */}
        <div className="px-4 pb-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={timeFilter}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-2 gap-3"
            >
              <WorkoutTile timeFilter={timeFilter} onTap={() => navigate("/insights/workout")} />
              <NutritionTile timeFilter={timeFilter} onTap={() => navigate("/insights/nutrition")} />
              <HabitsTile timeFilter={timeFilter} onTap={() => navigate("/insights/habits")} />
              <RemindersTile timeFilter={timeFilter} onTap={() => navigate("/insights/reminders")} />
              <GoalsTile timeFilter={timeFilter} onTap={() => navigate("/insights/goals")} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Weight & HappySpark Tiles - Full width */}
        <div className="px-4 pb-6 space-y-3">
          <WeightInsightTile />
          <HappySparkTile />
        </div>

      </div>

      <BottomNav />
    </MobileLayout>
  );
}
