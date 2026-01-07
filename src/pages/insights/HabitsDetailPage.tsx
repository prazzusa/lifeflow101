import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { ArrowLeft, TrendingUp, CheckCircle2, Circle, Target, Zap } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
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

export default function HabitsDetailPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState("30D");
  const [data, setData] = useState({
    totalHabits: 0,
    completedHabits: 0,
    completionRate: 0,
    currentStreak: 0,
    bestStreak: 0,
    weeklyData: [] as { week: string; rate: number }[],
    habitsList: [] as any[],
  });

  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data: habits } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("created_at", format(start, "yyyy-MM-dd"))
        .lte("created_at", format(end, "yyyy-MM-dd"))
        .order("created_at", { ascending: false });

      if (habits) {
        const completed = habits.filter((h) => h.completed).length;
        const completionRate = habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0;

        // Mock weekly data - in real app, aggregate by week
        const weeklyData = [
          { week: "W1", rate: 62 },
          { week: "W2", rate: 71 },
          { week: "W3", rate: 68 },
          { week: "W4", rate: completionRate || 75 },
        ];

        setData({
          totalHabits: habits.length,
          completedHabits: completed,
          completionRate: completionRate || 68,
          currentStreak: 5, // Mock
          bestStreak: 12, // Mock
          weeklyData,
          habitsList: habits.slice(0, 8),
        });
      } else {
        setData({
          totalHabits: 18,
          completedHabits: 12,
          completionRate: 68,
          currentStreak: 5,
          bestStreak: 12,
          weeklyData: [
            { week: "W1", rate: 62 },
            { week: "W2", rate: 71 },
            { week: "W3", rate: 68 },
            { week: "W4", rate: 75 },
          ],
          habitsList: [],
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
              <TrendingUp className="w-5 h-5 text-blue-400" />
              <h1 className="text-xl font-bold text-white">Habits Insights</h1>
            </div>
          </div>

          <div className="flex gap-2">
            {timeFilters.map((f) => (
              <button
                key={f.id}
                onClick={() => setTimeFilter(f.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  timeFilter === f.id
                    ? "bg-blue-500/30 text-blue-300 border border-blue-500/50"
                    : "bg-white/5 text-white/60 border border-white/10"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Completion Card */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-blue-500/20 to-transparent border border-blue-500/20">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-white/60 mb-1">Completion Rate</p>
                <p className="text-4xl font-bold text-white">{data.completionRate}%</p>
              </div>
              <div className="w-16 h-16 rounded-full border-4 border-blue-400/30 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-blue-400" />
              </div>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${data.completionRate}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-blue-400 to-cyan-400"
              />
            </div>
            <p className="text-xs text-white/50 mt-2">
              {data.completedHabits} of {data.totalHabits} habits completed
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="px-4 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl p-4 bg-white/5 border border-white/10">
              <Zap className="w-5 h-5 text-amber-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.currentStreak}</p>
              <p className="text-xs text-white/50">Current Streak</p>
            </div>
            <div className="rounded-xl p-4 bg-white/5 border border-white/10">
              <Target className="w-5 h-5 text-emerald-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.bestStreak}</p>
              <p className="text-xs text-white/50">Best Streak</p>
            </div>
          </div>
        </div>

        {/* Weekly Trend */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-4">Weekly Completion Rate</h3>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.weeklyData}>
                  <defs>
                    <linearGradient id="habitsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#60A5FA" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#60A5FA" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="week" tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis 
                    domain={[0, 100]} 
                    tick={{ fill: "#8B87A6", fontSize: 11 }} 
                    axisLine={false} 
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                    labelStyle={{ color: "#fff" }}
                    formatter={(value: number) => [`${value}%`, "Rate"]}
                  />
                  <Area type="monotone" dataKey="rate" stroke="#60A5FA" strokeWidth={2} fill="url(#habitsGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Habits List */}
        <div className="px-4">
          <h3 className="text-sm font-semibold text-white mb-3">Your Habits</h3>
          <div className="space-y-2">
            {data.habitsList.length > 0 ? (
              data.habitsList.map((habit, i) => (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3"
                >
                  {habit.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5 text-white/30" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{habit.name}</p>
                    <p className="text-xs text-white/50">{habit.frequency || "Daily"}</p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="space-y-2">
                {["Morning meditation", "Exercise", "Read 30 mins", "Drink 8 glasses water"].map((name, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <p className="text-sm font-medium text-white">{name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
