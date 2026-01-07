import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import {
  ChevronLeft,
  Activity,
  TrendingUp,
  Flame,
  Calendar,
  Dumbbell,
  Timer,
  ExternalLink,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays } from "date-fns";

export default function WorkoutInsightDetail() {
  const navigate = useNavigate();
  const [data, setData] = useState<{
    totalWorkouts: number;
    totalCalories: number;
    avgDuration: number;
    weeklyData: any[];
    typeBreakdown: any[];
    bestDay: string;
    streak: number;
  }>({
    totalWorkouts: 0,
    totalCalories: 0,
    avgDuration: 0,
    weeklyData: [],
    typeBreakdown: [],
    bestDay: "Sunday",
    streak: 5,
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const thirtyDaysAgo = subDays(new Date(), 30);
      const { data: workouts } = await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("workout_date", format(thirtyDaysAgo, "yyyy-MM-dd"))
        .order("workout_date", { ascending: true });

      if (workouts && workouts.length > 0) {
        const totalCalories = workouts.reduce((sum, w) => sum + (w.calories || 0), 0);
        const totalDuration = workouts.reduce((sum, w) => sum + (w.duration_minutes || 0), 0);

        // Group by week
        const weeklyMap: Record<string, { workouts: number; calories: number }> = {};
        workouts.forEach((w) => {
          const weekNum = `W${Math.ceil(new Date(w.workout_date).getDate() / 7)}`;
          if (!weeklyMap[weekNum]) weeklyMap[weekNum] = { workouts: 0, calories: 0 };
          weeklyMap[weekNum].workouts += 1;
          weeklyMap[weekNum].calories += w.calories || 0;
        });

        // Group by type
        const typeMap: Record<string, number> = {};
        workouts.forEach((w) => {
          typeMap[w.workout_type] = (typeMap[w.workout_type] || 0) + 1;
        });

        const typeColors = ["#34D399", "#10B981", "#059669", "#047857"];
        const typeBreakdown = Object.entries(typeMap).map(([type, count], i) => ({
          type: type.charAt(0).toUpperCase() + type.slice(1),
          count,
          color: typeColors[i % typeColors.length],
        }));

        // Find best day
        const dayCount: Record<string, number> = {};
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        workouts.forEach((w) => {
          const dayName = days[new Date(w.workout_date).getDay()];
          dayCount[dayName] = (dayCount[dayName] || 0) + 1;
        });
        const bestDay = Object.entries(dayCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "Sunday";

        setData({
          totalWorkouts: workouts.length,
          totalCalories,
          avgDuration: Math.round(totalDuration / workouts.length),
          weeklyData: Object.entries(weeklyMap).map(([week, data]) => ({
            week,
            workouts: data.workouts,
            calories: data.calories,
          })),
          typeBreakdown,
          bestDay,
          streak: 5,
        });
      } else {
        // Mock data
        setData({
          totalWorkouts: 11,
          totalCalories: 3850,
          avgDuration: 45,
          weeklyData: [
            { week: "W1", workouts: 2, calories: 700 },
            { week: "W2", workouts: 3, calories: 1050 },
            { week: "W3", workouts: 3, calories: 1000 },
            { week: "W4", workouts: 3, calories: 1100 },
          ],
          typeBreakdown: [
            { type: "Cardio", count: 5, color: "#34D399" },
            { type: "Strength", count: 4, color: "#10B981" },
            { type: "Flexibility", count: 2, color: "#059669" },
          ],
          bestDay: "Sunday",
          streak: 5,
        });
      }
    };
    fetchData();
  }, []);

  const accentColor = "#10B981";

  return (
    <MobileLayout>
      <div className="min-h-screen bg-gradient-to-b from-[#2A123D] to-[#0B0F1A] pb-24">
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-6">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate("/insights")}
              className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </motion.button>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5" style={{ color: accentColor }} />
              <h1 className="text-xl font-bold text-white">Workout Insights</h1>
            </div>
          </div>
        </div>

        {/* Main Stats */}
        <div className="px-4 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-transparent border border-emerald-500/30 relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-30 bg-emerald-500" />
            
            <div className="relative z-10">
              <p className="text-white/70 text-sm mb-1">Last 30 Days</p>
              <p className="text-white text-3xl font-bold mb-1">{data.totalWorkouts} workouts</p>
              <div className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400 text-sm font-medium">+37% from last month</span>
              </div>

              <div className="h-32 mt-4 -mx-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.weeklyData}>
                    <defs>
                      <linearGradient id="workoutDetailGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34D399" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#34D399" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="week" tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Area type="monotone" dataKey="workouts" stroke="#34D399" strokeWidth={2} fill="url(#workoutDetailGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-4 rounded-2xl bg-white/5 border border-white/10"
            >
              <Flame className="w-5 h-5 text-orange-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.totalCalories.toLocaleString()}</p>
              <p className="text-xs text-white/50">calories burned</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="p-4 rounded-2xl bg-white/5 border border-white/10"
            >
              <Timer className="w-5 h-5 text-blue-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.avgDuration} min</p>
              <p className="text-xs text-white/50">avg. duration</p>
            </motion.div>
          </div>

          {/* Best Workout Day */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-emerald-400 text-sm font-medium">Best Workout Day</p>
                <p className="text-white text-xl font-bold">{data.bestDay}</p>
                <p className="text-white/50 text-xs">Most consistent 👍</p>
              </div>
            </div>
          </motion.div>

          {/* Workout Type Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-semibold mb-4">Workout Types</h3>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.typeBreakdown} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="type" type="category" tick={{ fill: "#B8B3D6", fontSize: 12 }} axisLine={false} tickLine={false} width={80} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {data.typeBreakdown.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Log Workout CTA */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/fitness/log-workout")}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-medium"
          >
            <Dumbbell className="w-5 h-5" />
            Log a Workout
          </motion.button>

          {/* Export */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10 text-white/60"
          >
            <ExternalLink className="w-4 h-4" />
            Export Workout Data
          </motion.button>
        </div>
      </div>
      <BottomNav />
    </MobileLayout>
  );
}
