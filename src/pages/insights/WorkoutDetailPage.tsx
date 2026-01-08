import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import {
  ArrowLeft,
  Activity,
  Flame,
  Clock,
  ChevronLeft,
  ChevronRight,
  Plus,
  MoreHorizontal,
  Dumbbell,
  Bike,
  Search,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import {
  format,
  subDays,
  startOfYear,
  differenceInDays,
  addDays,
  isToday,
  isYesterday,
  parseISO,
} from "date-fns";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";

// Design tokens
const COLORS = {
  background: {
    base: "#08131F",
    gradientTop: "#0B1E2D",
    gradientBottom: "#08131F",
    vignette: "rgba(34,211,238,0.08)",
  },
  surface: {
    card: "rgba(255,255,255,0.06)",
    elevated: "rgba(255,255,255,0.08)",
    border: "rgba(255,255,255,0.10)",
    divider: "rgba(255,255,255,0.06)",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "#B7BED6",
    muted: "#7C84A3",
  },
  accent: {
    teal: "#22D3EE",
    deepTeal: "#0891B2",
    cyan: "#2EE9FF",
    green: "#2ED573",
    amber: "#FFC857",
  },
  shadow: "0 14px 36px rgba(0,0,0,0.45)",
};

type TimeFilter = "7D" | "30D" | "YTD" | "1Y" | "Custom";
type ViewMode = "Insights" | "Diary";
type WorkoutType = "cardio" | "strength";

interface Workout {
  id: string;
  exercise_name: string;
  workout_type: string;
  workout_date: string;
  duration_minutes: number | null;
  calories: number | null;
  sets: number | null;
  reps: number | null;
  weight_value: number | null;
  weight_unit: string | null;
  created_at: string;
}

const timeFilters: { id: TimeFilter; label: string }[] = [
  { id: "7D", label: "7D" },
  { id: "30D", label: "Month" },
  { id: "YTD", label: "YTD" },
  { id: "1Y", label: "1Y" },
  { id: "Custom", label: "Custom" },
];

const getDateRange = (filter: TimeFilter) => {
  const now = new Date();
  switch (filter) {
    case "7D":
      return { start: subDays(now, 7), end: now, label: "Last 7 days" };
    case "30D":
      return { start: subDays(now, 30), end: now, label: "Last 30 days" };
    case "YTD":
      return { start: startOfYear(now), end: now, label: "Year to date" };
    case "1Y":
      return { start: subDays(now, 365), end: now, label: "Last year" };
    default:
      return { start: subDays(now, 30), end: now, label: "Last 30 days" };
  }
};

const formatDateLabel = (date: Date) => {
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEEE, MMM d");
};

export default function WorkoutDetailPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<ViewMode>("Insights");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("30D");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  const { start, end, label: rangeLabel } = getDateRange(timeFilter);

  // Fetch all workouts in range
  useEffect(() => {
    const fetchWorkouts = async () => {
      setLoading(true);
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("workout_date", format(start, "yyyy-MM-dd"))
        .lte("workout_date", format(end, "yyyy-MM-dd"))
        .order("workout_date", { ascending: false });

      setWorkouts(data || []);
      setLoading(false);
    };
    fetchWorkouts();
  }, [timeFilter, start, end]);

  // Summary stats
  const stats = useMemo(() => {
    const cardioWorkouts = workouts.filter((w) => w.workout_type === "cardio");
    const strengthWorkouts = workouts.filter((w) => w.workout_type === "strength");

    const totalCalories = workouts.reduce((sum, w) => sum + (w.calories || 0), 0);
    const cardioCalories = cardioWorkouts.reduce((sum, w) => sum + (w.calories || 0), 0);
    const strengthCalories = strengthWorkouts.reduce((sum, w) => sum + (w.calories || 0), 0);
    const totalDuration = workouts.reduce((sum, w) => sum + (w.duration_minutes || 0), 0);

    return {
      totalWorkouts: workouts.length,
      totalCalories,
      cardioCalories,
      strengthCalories,
      totalDuration,
      avgCalories: workouts.length > 0 ? Math.round(totalCalories / workouts.length) : 0,
      goal: 500,
    };
  }, [workouts]);

  // Diary: workouts for selected date
  const diaryWorkouts = useMemo(() => {
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    return workouts.filter((w) => w.workout_date === dateStr);
  }, [workouts, selectedDate]);

  const cardioForDay = diaryWorkouts.filter((w) => w.workout_type === "cardio");
  const strengthForDay = diaryWorkouts.filter((w) => w.workout_type === "strength");

  // Weekly chart data
  const chartData = useMemo(() => {
    const days = differenceInDays(end, start) + 1;
    const dailyMap: Record<string, number> = {};
    for (let i = 0; i < Math.min(days, 30); i++) {
      const d = subDays(end, i);
      dailyMap[format(d, "MMM d")] = 0;
    }
    workouts.forEach((w) => {
      const key = format(parseISO(w.workout_date), "MMM d");
      if (dailyMap[key] !== undefined) {
        dailyMap[key] += w.calories || 0;
      }
    });
    return Object.entries(dailyMap)
      .reverse()
      .map(([day, calories]) => ({ day, calories }));
  }, [workouts, start, end]);

  const navigateDate = (direction: "prev" | "next") => {
    setSelectedDate((prev) => (direction === "prev" ? subDays(prev, 1) : addDays(prev, 1)));
  };

  return (
    <MobileLayout>
      <div
        className="min-h-screen pb-24"
        style={{
          background: `linear-gradient(to bottom, ${COLORS.background.gradientTop}, ${COLORS.background.base})`,
        }}
      >
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate("/insights")}
                className="p-2 rounded-full"
                style={{ background: COLORS.surface.card }}
              >
                <ArrowLeft className="w-5 h-5" style={{ color: COLORS.text.primary }} />
              </motion.button>
              <div>
                <h1 className="text-xl font-bold" style={{ color: COLORS.text.primary }}>
                  Workout
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.9 }}
                className="p-2 rounded-full"
                style={{ background: COLORS.surface.card }}
              >
                <Search className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate("/log-workout")}
                className="p-2 rounded-full"
                style={{ background: COLORS.surface.card }}
              >
                <Plus className="w-5 h-5" style={{ color: COLORS.accent.teal }} />
              </motion.button>
            </div>
          </div>

          {/* Mode Switch */}
          <div
            className="flex rounded-full p-1 mb-4"
            style={{ background: COLORS.surface.card }}
          >
            {(["Insights", "Diary"] as ViewMode[]).map((mode) => (
              <motion.button
                key={mode}
                whileTap={{ scale: 0.97 }}
                onClick={() => setViewMode(mode)}
                className="flex-1 py-2.5 rounded-full text-sm font-medium transition-all"
                style={{
                  background:
                    viewMode === mode
                      ? `linear-gradient(135deg, ${COLORS.accent.teal}, ${COLORS.accent.deepTeal})`
                      : "transparent",
                  color: viewMode === mode ? COLORS.text.primary : COLORS.text.muted,
                }}
              >
                {mode}
              </motion.button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {viewMode === "Insights" ? (
            <motion.div
              key="insights"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.18 }}
            >
              {/* Time Filter Pills */}
              <div className="px-5 mb-6">
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {timeFilters.map((f) => (
                    <motion.button
                      key={f.id}
                      whileTap={{ scale: 1.03 }}
                      onClick={() => {
                        if (f.id === "Custom") {
                          setShowCustomDatePicker(true);
                        } else {
                          setTimeFilter(f.id);
                        }
                      }}
                      className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all"
                      style={{
                        background:
                          timeFilter === f.id
                            ? `linear-gradient(135deg, ${COLORS.accent.teal}, ${COLORS.accent.deepTeal})`
                            : COLORS.surface.card,
                        color: timeFilter === f.id ? COLORS.text.primary : COLORS.text.secondary,
                        boxShadow:
                          timeFilter === f.id
                            ? `0 0 20px ${COLORS.background.vignette}`
                            : "none",
                      }}
                    >
                      {f.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Summary Hero Card */}
              <div className="px-4 mb-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl p-5"
                  style={{
                    background: COLORS.surface.elevated,
                    border: `1px solid ${COLORS.surface.border}`,
                    boxShadow: COLORS.shadow,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2
                        className="text-lg font-bold"
                        style={{ color: COLORS.text.primary }}
                      >
                        Workout Summary
                      </h2>
                      <p className="text-xs" style={{ color: COLORS.text.muted }}>
                        {rangeLabel}
                      </p>
                    </div>
                  </div>

                  {/* Summary Equation */}
                  <div
                    className="flex items-center justify-between rounded-xl p-4 mb-4"
                    style={{ background: COLORS.surface.card }}
                  >
                    <div className="text-center">
                      <p
                        className="text-2xl font-bold"
                        style={{ color: COLORS.text.primary }}
                      >
                        {stats.goal}
                      </p>
                      <p className="text-xs" style={{ color: COLORS.text.muted }}>
                        Goal
                      </p>
                    </div>
                    <span style={{ color: COLORS.text.muted }}>+</span>
                    <div className="text-center">
                      <p
                        className="text-2xl font-bold"
                        style={{ color: COLORS.accent.cyan }}
                      >
                        {stats.cardioCalories}
                      </p>
                      <p
                        className="text-xs flex items-center gap-1"
                        style={{ color: COLORS.accent.cyan }}
                      >
                        <Bike className="w-3 h-3" /> Cardio
                      </p>
                    </div>
                    <span style={{ color: COLORS.text.muted }}>+</span>
                    <div className="text-center">
                      <p
                        className="text-2xl font-bold"
                        style={{ color: COLORS.accent.green }}
                      >
                        {stats.strengthCalories}
                      </p>
                      <p
                        className="text-xs flex items-center gap-1"
                        style={{ color: COLORS.accent.green }}
                      >
                        <Dumbbell className="w-3 h-3" /> Strength
                      </p>
                    </div>
                    <span style={{ color: COLORS.text.muted }}>=</span>
                    <div className="text-center">
                      <p
                        className="text-2xl font-bold"
                        style={{ color: COLORS.accent.teal }}
                      >
                        {stats.totalCalories}
                      </p>
                      <p className="text-xs" style={{ color: COLORS.accent.teal }}>
                        Total
                      </p>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      className="rounded-xl p-3"
                      style={{
                        background: COLORS.surface.card,
                        borderLeft: `3px solid ${COLORS.accent.teal}`,
                      }}
                    >
                      <Activity className="w-4 h-4 mb-1" style={{ color: COLORS.accent.teal }} />
                      <p className="text-lg font-bold" style={{ color: COLORS.text.primary }}>
                        {stats.totalWorkouts}
                      </p>
                      <p className="text-xs" style={{ color: COLORS.text.muted }}>
                        Workouts
                      </p>
                    </div>
                    <div
                      className="rounded-xl p-3"
                      style={{
                        background: COLORS.surface.card,
                        borderLeft: `3px solid ${COLORS.accent.amber}`,
                      }}
                    >
                      <Flame className="w-4 h-4 mb-1" style={{ color: COLORS.accent.amber }} />
                      <p className="text-lg font-bold" style={{ color: COLORS.text.primary }}>
                        {stats.totalCalories.toLocaleString()}
                      </p>
                      <p className="text-xs" style={{ color: COLORS.text.muted }}>
                        Calories
                      </p>
                    </div>
                    <div
                      className="rounded-xl p-3"
                      style={{
                        background: COLORS.surface.card,
                        borderLeft: `3px solid ${COLORS.accent.cyan}`,
                      }}
                    >
                      <Clock className="w-4 h-4 mb-1" style={{ color: COLORS.accent.cyan }} />
                      <p className="text-lg font-bold" style={{ color: COLORS.text.primary }}>
                        {stats.totalDuration}
                      </p>
                      <p className="text-xs" style={{ color: COLORS.text.muted }}>
                        Minutes
                      </p>
                    </div>
                    <div
                      className="rounded-xl p-3"
                      style={{
                        background: COLORS.surface.card,
                        borderLeft: `3px solid ${COLORS.accent.green}`,
                      }}
                    >
                      <Activity className="w-4 h-4 mb-1" style={{ color: COLORS.accent.green }} />
                      <p className="text-lg font-bold" style={{ color: COLORS.text.primary }}>
                        {stats.avgCalories}
                      </p>
                      <p className="text-xs" style={{ color: COLORS.text.muted }}>
                        Avg Cal
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Trend Chart */}
              <div className="px-4 mb-6">
                <div
                  className="rounded-2xl p-4"
                  style={{
                    background: COLORS.surface.card,
                    border: `1px solid ${COLORS.surface.border}`,
                  }}
                >
                  <h3 className="text-sm font-semibold mb-4" style={{ color: COLORS.text.primary }}>
                    Calories Trend
                  </h3>
                  <div className="h-36">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={COLORS.accent.teal} stopOpacity={0.4} />
                            <stop offset="100%" stopColor={COLORS.accent.teal} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="day"
                          tick={{ fill: COLORS.text.muted, fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                          interval="preserveStartEnd"
                        />
                        <YAxis hide />
                        <Tooltip
                          contentStyle={{
                            background: COLORS.background.base,
                            border: `1px solid ${COLORS.surface.border}`,
                            borderRadius: 8,
                          }}
                          labelStyle={{ color: COLORS.text.primary }}
                        />
                        <Area
                          type="monotone"
                          dataKey="calories"
                          stroke={COLORS.accent.teal}
                          strokeWidth={2}
                          fill="url(#tealGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Workout Insights */}
              <div className="px-4">
                <h3 className="text-sm font-semibold mb-3" style={{ color: COLORS.text.primary }}>
                  Workout Insights
                </h3>
                <div
                  className="rounded-2xl p-4 space-y-4"
                  style={{
                    background: COLORS.surface.card,
                    border: `1px solid ${COLORS.surface.border}`,
                  }}
                >
                  {/* Cardio Progress */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm" style={{ color: COLORS.text.primary }}>
                        Cardio
                      </span>
                      <span className="text-sm" style={{ color: COLORS.accent.cyan }}>
                        {stats.cardioCalories} cal
                      </span>
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ background: COLORS.surface.elevated }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.min((stats.cardioCalories / (stats.totalCalories || 1)) * 100, 100)}%`,
                        }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full"
                        style={{ background: COLORS.accent.cyan }}
                      />
                    </div>
                    <p className="text-xs mt-1" style={{ color: COLORS.text.muted }}>
                      {stats.totalCalories > 0 ? `${Math.round((stats.cardioCalories / stats.totalCalories) * 100)}%` : "0%"} of total
                    </p>
                  </div>

                  {/* Strength Progress */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm" style={{ color: COLORS.text.primary }}>
                        Strength
                      </span>
                      <span className="text-sm" style={{ color: COLORS.accent.green }}>
                        {stats.strengthCalories} cal
                      </span>
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ background: COLORS.surface.elevated }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.min((stats.strengthCalories / (stats.totalCalories || 1)) * 100, 100)}%`,
                        }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full"
                        style={{ background: COLORS.accent.green }}
                      />
                    </div>
                    <p className="text-xs mt-1" style={{ color: COLORS.text.muted }}>
                      {stats.totalCalories > 0 ? `${Math.round((stats.strengthCalories / stats.totalCalories) * 100)}%` : "0%"} of total
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="diary"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.18 }}
            >
              {/* Date Navigator */}
              <div className="px-5 mb-6">
                <div
                  className="flex items-center justify-center gap-4 py-2 rounded-full"
                  style={{ background: COLORS.surface.card }}
                >
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => navigateDate("prev")}
                    className="p-2"
                  >
                    <ChevronLeft className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
                  </motion.button>
                  <button className="flex items-center gap-1">
                    <span className="text-sm font-medium" style={{ color: COLORS.text.primary }}>
                      {formatDateLabel(selectedDate)}
                    </span>
                    <ChevronRight
                      className="w-4 h-4 rotate-90"
                      style={{ color: COLORS.text.muted }}
                    />
                  </button>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => navigateDate("next")}
                    className="p-2"
                  >
                    <ChevronRight className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
                  </motion.button>
                </div>
              </div>

              {/* Cardio Section */}
              <div className="px-4 mb-6">
                <div
                  className="rounded-2xl p-4"
                  style={{
                    background: COLORS.surface.card,
                    border: `1px solid ${COLORS.surface.border}`,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold" style={{ color: COLORS.text.primary }}>
                      Cardio
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-sm" style={{ color: COLORS.accent.cyan }}>
                        {cardioForDay.reduce((sum, w) => sum + (w.calories || 0), 0)} cal
                      </span>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => navigate("/log-cardio")}
                        className="p-1.5 rounded-full"
                        style={{ background: COLORS.accent.teal }}
                      >
                        <Plus className="w-4 h-4" style={{ color: COLORS.background.base }} />
                      </motion.button>
                    </div>
                  </div>

                  {cardioForDay.length > 0 ? (
                    <div className="space-y-3">
                      {cardioForDay.map((workout) => (
                        <motion.div
                          key={workout.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center justify-between p-3 rounded-xl"
                          style={{ background: COLORS.surface.elevated }}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center"
                              style={{ background: `${COLORS.accent.cyan}20` }}
                            >
                              <Bike className="w-5 h-5" style={{ color: COLORS.accent.cyan }} />
                            </div>
                            <div>
                              <p
                                className="text-sm font-medium"
                                style={{ color: COLORS.text.primary }}
                              >
                                {workout.exercise_name}
                              </p>
                              <p className="text-xs" style={{ color: COLORS.text.muted }}>
                                {workout.duration_minutes} min
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className="text-sm font-medium"
                              style={{ color: COLORS.accent.cyan }}
                            >
                              {workout.calories} cal
                            </span>
                            <MoreHorizontal
                              className="w-5 h-5"
                              style={{ color: COLORS.text.muted }}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-sm" style={{ color: COLORS.text.muted }}>
                        No cardio logged today
                      </p>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate("/log-cardio")}
                        className="mt-2 text-sm font-medium"
                        style={{ color: COLORS.accent.teal }}
                      >
                        ADD
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>

              {/* Strength Section */}
              <div className="px-4 mb-6">
                <div
                  className="rounded-2xl p-4"
                  style={{
                    background: COLORS.surface.card,
                    border: `1px solid ${COLORS.surface.border}`,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold" style={{ color: COLORS.text.primary }}>
                      Strength
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-sm" style={{ color: COLORS.accent.green }}>
                        {strengthForDay.reduce((sum, w) => sum + (w.calories || 0), 0)} cal
                      </span>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => navigate("/log-strength")}
                        className="p-1.5 rounded-full"
                        style={{ background: COLORS.accent.teal }}
                      >
                        <Plus className="w-4 h-4" style={{ color: COLORS.background.base }} />
                      </motion.button>
                    </div>
                  </div>

                  {strengthForDay.length > 0 ? (
                    <div className="space-y-3">
                      {strengthForDay.map((workout) => (
                        <motion.div
                          key={workout.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center justify-between p-3 rounded-xl"
                          style={{ background: COLORS.surface.elevated }}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center"
                              style={{ background: `${COLORS.accent.green}20` }}
                            >
                              <Dumbbell className="w-5 h-5" style={{ color: COLORS.accent.green }} />
                            </div>
                            <div>
                              <p
                                className="text-sm font-medium"
                                style={{ color: COLORS.text.primary }}
                              >
                                {workout.exercise_name}
                              </p>
                              <p className="text-xs" style={{ color: COLORS.text.muted }}>
                                {workout.sets} × {workout.reps} @ {workout.weight_value}{" "}
                                {workout.weight_unit}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className="text-sm font-medium"
                              style={{ color: COLORS.accent.green }}
                            >
                              {workout.calories || 0}
                            </span>
                            <MoreHorizontal
                              className="w-5 h-5"
                              style={{ color: COLORS.text.muted }}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-sm" style={{ color: COLORS.text.muted }}>
                        No strength logged today
                      </p>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate("/log-strength")}
                        className="mt-2 text-sm font-medium"
                        style={{ color: COLORS.accent.teal }}
                      >
                        ADD
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MobileLayout>
  );
}
