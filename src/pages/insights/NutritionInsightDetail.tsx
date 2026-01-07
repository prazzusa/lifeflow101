import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import {
  ChevronLeft,
  Flame,
  TrendingUp,
  Apple,
  ExternalLink,
  Target,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays } from "date-fns";

export default function NutritionInsightDetail() {
  const navigate = useNavigate();
  const [data, setData] = useState<{
    avgCalories: number;
    daysOnGoal: number;
    weeklyData: any[];
    macros: { protein: number; carbs: number; fat: number };
    goalCalories: number;
  }>({
    avgCalories: 2097,
    daysOnGoal: 20,
    weeklyData: [],
    macros: { protein: 50, carbs: 25, fat: 25 },
    goalCalories: 2200,
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const thirtyDaysAgo = subDays(new Date(), 30);
      const { data: logs } = await supabase
        .from("food_logs")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("log_date", format(thirtyDaysAgo, "yyyy-MM-dd"))
        .order("log_date", { ascending: true });

      if (logs && logs.length > 0) {
        const dailyCalories: Record<string, number> = {};
        logs.forEach((log) => {
          dailyCalories[log.log_date] = (dailyCalories[log.log_date] || 0) + log.total_calories;
        });

        const days = Object.keys(dailyCalories).length || 1;
        const totalCalories = Object.values(dailyCalories).reduce((a, b) => a + b, 0);
        const daysOnGoal = Object.values(dailyCalories).filter((cal) => cal >= 1800 && cal <= 2400).length;

        const weeklyData = Object.entries(dailyCalories)
          .slice(-7)
          .map(([date, calories]) => ({
            day: format(new Date(date), "EEE"),
            calories,
          }));

        setData({
          avgCalories: Math.round(totalCalories / days),
          daysOnGoal,
          weeklyData,
          macros: { protein: 50, carbs: 25, fat: 25 },
          goalCalories: 2200,
        });
      } else {
        setData({
          avgCalories: 2097,
          daysOnGoal: 20,
          weeklyData: [
            { day: "Mon", calories: 1800 },
            { day: "Tue", calories: 2100 },
            { day: "Wed", calories: 1950 },
            { day: "Thu", calories: 2200 },
            { day: "Fri", calories: 2050 },
            { day: "Sat", calories: 1900 },
            { day: "Sun", calories: 2000 },
          ],
          macros: { protein: 50, carbs: 25, fat: 25 },
          goalCalories: 2200,
        });
      }
    };
    fetchData();
  }, []);

  const accentColor = "#F97316";
  const macroData = [
    { name: "Protein", value: data.macros.protein, color: "#F97316" },
    { name: "Carbs", value: data.macros.carbs, color: "#22C55E" },
    { name: "Fat", value: data.macros.fat, color: "#8B5CF6" },
  ];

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
              <Flame className="w-5 h-5" style={{ color: accentColor }} />
              <h1 className="text-xl font-bold text-white">Nutrition Insights</h1>
            </div>
          </div>
        </div>

        <div className="px-4 space-y-4">
          {/* Main Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-gradient-to-br from-orange-500/20 to-transparent border border-orange-500/30 relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-30 bg-orange-500" />
            
            <div className="relative z-10">
              <p className="text-white/70 text-sm mb-1">Daily Average</p>
              <div className="flex items-baseline gap-2">
                <p className="text-white text-3xl font-bold">{data.avgCalories.toLocaleString()}</p>
                <p className="text-white/50 text-sm">/ {data.goalCalories} cal</p>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="w-4 h-4 text-orange-400" />
                <span className="text-orange-400 text-sm font-medium">On track this month</span>
              </div>

              <div className="h-32 mt-4 -mx-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.weeklyData}>
                    <XAxis dataKey="day" tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Bar dataKey="calories" radius={[4, 4, 0, 0]} fill="#FB923C" fillOpacity={0.8} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>

          {/* Goal Days */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center">
                <Target className="w-6 h-6 text-orange-400" />
              </div>
              <div className="flex-1">
                <p className="text-white text-xl font-bold">{data.daysOnGoal} days</p>
                <p className="text-white/50 text-sm">hit your calorie goal this month</p>
              </div>
            </div>
          </motion.div>

          {/* Macro Balance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="p-5 rounded-2xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-semibold mb-4">Macro Balance</h3>
            
            <div className="flex items-center justify-around">
              <div className="w-28 h-28 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={macroData}
                      innerRadius={35}
                      outerRadius={50}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                      strokeWidth={0}
                    >
                      {macroData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-white font-bold text-lg">{data.goalCalories}</span>
                  <span className="text-white/50 text-[10px]">cal goal</span>
                </div>
              </div>

              <div className="space-y-3">
                {macroData.map((macro) => (
                  <div key={macro.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: macro.color }} />
                    <span className="text-white/70 text-sm w-16">{macro.name}</span>
                    <span className="text-white font-medium text-sm">{macro.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Daily Averages */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-semibold mb-3">Daily Averages</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-white/50 text-xs">Avg. calories/day</p>
                <p className="text-white font-bold text-lg">{data.avgCalories}</p>
              </div>
              <div>
                <p className="text-white/50 text-xs">Protein</p>
                <p className="text-white font-bold text-lg">119g</p>
              </div>
              <div>
                <p className="text-white/50 text-xs">Carbs</p>
                <p className="text-white font-bold text-lg">261g</p>
              </div>
              <div>
                <p className="text-white/50 text-xs">Goal</p>
                <p className="text-white font-bold text-lg">125g</p>
              </div>
            </div>
          </motion.div>

          {/* Log Food CTA */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/fitness/log-food")}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-orange-500/20 border border-orange-500/30 text-orange-400 font-medium"
          >
            <Apple className="w-5 h-5" />
            Log Food
          </motion.button>

          {/* Export */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10 text-white/60"
          >
            <ExternalLink className="w-4 h-4" />
            Export Nutrition Data
          </motion.button>
        </div>
      </div>
      <BottomNav />
    </MobileLayout>
  );
}
