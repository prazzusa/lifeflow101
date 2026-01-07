import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { ArrowLeft, Flame, TrendingUp, Target, Utensils } from "lucide-react";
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
  PieChart,
  Pie,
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

export default function NutritionDetailPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState("30D");
  const [data, setData] = useState({
    totalCalories: 0,
    avgCaloriesPerDay: 0,
    daysLogged: 0,
    daysOnTarget: 0,
    dailyData: [] as { date: string; calories: number }[],
    mealBreakdown: [] as { meal: string; calories: number }[],
    recentLogs: [] as any[],
  });

  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data: logs } = await supabase
        .from("food_logs")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("log_date", format(start, "yyyy-MM-dd"))
        .lte("log_date", format(end, "yyyy-MM-dd"))
        .order("log_date", { ascending: false });

      if (logs) {
        const dailyMap: Record<string, number> = {};
        const mealMap: Record<string, number> = {};

        logs.forEach((log) => {
          dailyMap[log.log_date] = (dailyMap[log.log_date] || 0) + log.total_calories;
          const meal = log.meal_type || "Other";
          mealMap[meal] = (mealMap[meal] || 0) + log.total_calories;
        });

        const dailyData = Object.entries(dailyMap)
          .sort((a, b) => a[0].localeCompare(b[0]))
          .slice(-7)
          .map(([date, calories]) => ({
            date: format(new Date(date), "MMM d"),
            calories,
          }));

        const mealBreakdown = Object.entries(mealMap).map(([meal, calories]) => ({
          meal,
          calories,
        }));

        const totalCalories = Object.values(dailyMap).reduce((a, b) => a + b, 0);
        const daysLogged = Object.keys(dailyMap).length;
        const daysOnTarget = Object.values(dailyMap).filter((cal) => cal >= 1800 && cal <= 2400).length;

        setData({
          totalCalories,
          avgCaloriesPerDay: daysLogged > 0 ? Math.round(totalCalories / daysLogged) : 0,
          daysLogged,
          daysOnTarget,
          dailyData: dailyData.length > 0 ? dailyData : [
            { date: "Mon", calories: 1850 },
            { date: "Tue", calories: 2100 },
            { date: "Wed", calories: 1950 },
            { date: "Thu", calories: 2200 },
            { date: "Fri", calories: 1900 },
            { date: "Sat", calories: 2300 },
            { date: "Sun", calories: 2050 },
          ],
          mealBreakdown: mealBreakdown.length > 0 ? mealBreakdown : [
            { meal: "Breakfast", calories: 450 },
            { meal: "Lunch", calories: 650 },
            { meal: "Dinner", calories: 800 },
            { meal: "Snacks", calories: 200 },
          ],
          recentLogs: logs.slice(0, 5),
        });
      }
    };
    fetchData();
  }, [timeFilter]);

  const COLORS = ["#FB923C", "#FDBA74", "#FCD34D", "#FDE68A"];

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
              <Flame className="w-5 h-5 text-orange-400" />
              <h1 className="text-xl font-bold text-white">Nutrition Insights</h1>
            </div>
          </div>

          <div className="flex gap-2">
            {timeFilters.map((f) => (
              <button
                key={f.id}
                onClick={() => setTimeFilter(f.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  timeFilter === f.id
                    ? "bg-orange-500/30 text-orange-300 border border-orange-500/50"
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
            <div className="rounded-2xl p-4 bg-gradient-to-br from-orange-500/20 to-transparent border border-orange-500/20">
              <Flame className="w-5 h-5 text-orange-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.totalCalories.toLocaleString()}</p>
              <p className="text-xs text-white/60">Total Calories</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-amber-500/20 to-transparent border border-amber-500/20">
              <TrendingUp className="w-5 h-5 text-amber-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.avgCaloriesPerDay}</p>
              <p className="text-xs text-white/60">Avg/Day</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-green-500/20 to-transparent border border-green-500/20">
              <Target className="w-5 h-5 text-green-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.daysOnTarget}</p>
              <p className="text-xs text-white/60">Days On Target</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-blue-500/20 to-transparent border border-blue-500/20">
              <Utensils className="w-5 h-5 text-blue-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.daysLogged}</p>
              <p className="text-xs text-white/60">Days Logged</p>
            </div>
          </div>
        </div>

        {/* Daily Calories Chart */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-4">Daily Calories</h3>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.dailyData}>
                  <XAxis dataKey="date" tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Bar dataKey="calories" radius={[4, 4, 0, 0]}>
                    {data.dailyData.map((_, index) => (
                      <Cell key={index} fill="#FB923C" fillOpacity={0.6 + index * 0.05} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Meal Breakdown */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-4">Meal Breakdown</h3>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.mealBreakdown}
                      innerRadius={35}
                      outerRadius={55}
                      dataKey="calories"
                      strokeWidth={0}
                    >
                      {data.mealBreakdown.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {data.mealBreakdown.map((item, i) => (
                  <div key={item.meal} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-white/70 flex-1">{item.meal}</span>
                    <span className="text-xs text-white font-medium">{item.calories} cal</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Logs */}
        <div className="px-4">
          <h3 className="text-sm font-semibold text-white mb-3">Recent Entries</h3>
          <div className="space-y-2">
            {data.recentLogs.length > 0 ? (
              data.recentLogs.map((log, i) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 flex justify-between items-center"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{log.meal_type || "Meal"}</p>
                    <p className="text-xs text-white/50">{format(new Date(log.log_date), "MMM d, yyyy")}</p>
                  </div>
                  <p className="text-sm font-bold text-orange-400">{log.total_calories} cal</p>
                </motion.div>
              ))
            ) : (
              <p className="text-sm text-white/40 text-center py-4">No meals logged yet</p>
            )}
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
