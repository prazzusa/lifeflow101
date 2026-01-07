import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { ArrowLeft, Activity, TrendingUp, Flame, Clock, Calendar } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  Tooltip,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, startOfYear, differenceInDays } from "date-fns";

const timeFilters = [
  { id: "7D", label: "7D" },
  { id: "30D", label: "30D" },
  { id: "90D", label: "90D" },
  { id: "YTD", label: "YTD" },
];

const getDateRange = (filter: string) => {
  const now = new Date();
  switch (filter) {
    case "7D": return { start: subDays(now, 7), end: now, days: 7 };
    case "30D": return { start: subDays(now, 30), end: now, days: 30 };
    case "90D": return { start: subDays(now, 90), end: now, days: 90 };
    case "YTD": return { start: startOfYear(now), end: now, days: differenceInDays(now, startOfYear(now)) };
    default: return { start: subDays(now, 30), end: now, days: 30 };
  }
};

export default function WorkoutDetailPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState("30D");
  const [data, setData] = useState({
    totalWorkouts: 0,
    totalCalories: 0,
    totalDuration: 0,
    avgCaloriesPerWorkout: 0,
    weeklyData: [] as { week: string; count: number; calories: number }[],
    typeBreakdown: [] as { type: string; count: number }[],
    recentWorkouts: [] as any[],
  });

  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data: workouts } = await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("workout_date", format(start, "yyyy-MM-dd"))
        .lte("workout_date", format(end, "yyyy-MM-dd"))
        .order("workout_date", { ascending: false });

      if (workouts) {
        const totalCalories = workouts.reduce((sum, w) => sum + (w.calories || 0), 0);
        const totalDuration = workouts.reduce((sum, w) => sum + (w.duration_minutes || 0), 0);

        // Group by week
        const weeklyMap: Record<string, { count: number; calories: number }> = {};
        workouts.forEach((w) => {
          const weekNum = `W${Math.ceil(new Date(w.workout_date).getDate() / 7)}`;
          if (!weeklyMap[weekNum]) weeklyMap[weekNum] = { count: 0, calories: 0 };
          weeklyMap[weekNum].count++;
          weeklyMap[weekNum].calories += w.calories || 0;
        });

        const weeklyData = Object.entries(weeklyMap).map(([week, d]) => ({
          week,
          count: d.count,
          calories: d.calories,
        }));

        // Type breakdown
        const typeMap: Record<string, number> = {};
        workouts.forEach((w) => {
          const type = w.workout_type || "Other";
          typeMap[type] = (typeMap[type] || 0) + 1;
        });

        const typeBreakdown = Object.entries(typeMap)
          .map(([type, count]) => ({ type, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        setData({
          totalWorkouts: workouts.length,
          totalCalories,
          totalDuration,
          avgCaloriesPerWorkout: workouts.length > 0 ? Math.round(totalCalories / workouts.length) : 0,
          weeklyData: weeklyData.length > 0 ? weeklyData : [
            { week: "W1", count: 2, calories: 450 },
            { week: "W2", count: 3, calories: 680 },
            { week: "W3", count: 4, calories: 920 },
            { week: "W4", count: 5, calories: 1150 },
          ],
          typeBreakdown: typeBreakdown.length > 0 ? typeBreakdown : [
            { type: "Strength", count: 8 },
            { type: "Cardio", count: 6 },
            { type: "HIIT", count: 4 },
          ],
          recentWorkouts: workouts.slice(0, 5),
        });
      }
    };
    fetchData();
  }, [timeFilter]);

  return (
    <MobileLayout>
      <div className="min-h-screen bg-gradient-to-b from-[#2A123D] to-[#0B0F1A] pb-8">
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-6">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate("/insights")}
              className="p-2 rounded-full bg-white/10"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </motion.button>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              <h1 className="text-xl font-bold text-white">Workout Insights</h1>
            </div>
          </div>

          {/* Time Filter Pills */}
          <div className="flex gap-2">
            {timeFilters.map((f) => (
              <button
                key={f.id}
                onClick={() => setTimeFilter(f.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  timeFilter === f.id
                    ? "bg-emerald-500/30 text-emerald-300 border border-emerald-500/50"
                    : "bg-white/5 text-white/60 border border-white/10"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="px-4 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl p-4 bg-gradient-to-br from-emerald-500/20 to-transparent border border-emerald-500/20">
              <Activity className="w-5 h-5 text-emerald-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.totalWorkouts}</p>
              <p className="text-xs text-white/60">Total Workouts</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-orange-500/20 to-transparent border border-orange-500/20">
              <Flame className="w-5 h-5 text-orange-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.totalCalories.toLocaleString()}</p>
              <p className="text-xs text-white/60">Calories Burned</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-blue-500/20 to-transparent border border-blue-500/20">
              <Clock className="w-5 h-5 text-blue-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.totalDuration}</p>
              <p className="text-xs text-white/60">Minutes Active</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-violet-500/20 to-transparent border border-violet-500/20">
              <TrendingUp className="w-5 h-5 text-violet-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.avgCaloriesPerWorkout}</p>
              <p className="text-xs text-white/60">Avg Cal/Workout</p>
            </div>
          </div>
        </div>

        {/* Weekly Trend Chart */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-4">Weekly Activity</h3>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.weeklyData}>
                  <defs>
                    <linearGradient id="workoutDetailGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34D399" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#34D399" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="week" tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#34D399" strokeWidth={2} fill="url(#workoutDetailGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Workout Type Breakdown */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-4">Workout Types</h3>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.typeBreakdown} layout="vertical">
                  <XAxis type="number" tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="type" tick={{ fill: "#fff", fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {data.typeBreakdown.map((_, index) => (
                      <Cell key={index} fill={`hsl(${160 + index * 20}, 70%, 50%)`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Workouts */}
        <div className="px-4">
          <h3 className="text-sm font-semibold text-white mb-3">Recent Workouts</h3>
          <div className="space-y-2">
            {data.recentWorkouts.length > 0 ? (
              data.recentWorkouts.map((workout, i) => (
                <motion.div
                  key={workout.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 flex justify-between items-center"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{workout.workout_type || "Workout"}</p>
                    <p className="text-xs text-white/50">{format(new Date(workout.workout_date), "MMM d, yyyy")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-400">{workout.calories || 0} cal</p>
                    <p className="text-xs text-white/50">{workout.duration_minutes || 0} min</p>
                  </div>
                </motion.div>
              ))
            ) : (
              <p className="text-sm text-white/40 text-center py-4">No workouts recorded yet</p>
            )}
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
