import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import {
  ChevronLeft,
  TrendingUp,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Circle,
  Flame,
  Target,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays } from "date-fns";

export default function HabitsInsightDetail() {
  const navigate = useNavigate();
  const [data, setData] = useState<{
    completionRate: number;
    totalHabits: number;
    completedHabits: number;
    streak: number;
    weeklyData: any[];
    topHabits: any[];
  }>({
    completionRate: 68,
    totalHabits: 18,
    completedHabits: 12,
    streak: 7,
    weeklyData: [],
    topHabits: [],
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const thirtyDaysAgo = subDays(new Date(), 30);
      const { data: habits } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("created_at", format(thirtyDaysAgo, "yyyy-MM-dd"));

      if (habits && habits.length > 0) {
        const completed = habits.filter((h) => h.completed);
        const completionRate = Math.round((completed.length / habits.length) * 100);

        // Group by day for weekly view
        const dayMap: Record<string, { total: number; completed: number }> = {};
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        habits.forEach((h) => {
          const dayName = days[new Date(h.created_at).getDay()];
          if (!dayMap[dayName]) dayMap[dayName] = { total: 0, completed: 0 };
          dayMap[dayName].total += 1;
          if (h.completed) dayMap[dayName].completed += 1;
        });

        const weeklyData = days.map((day) => ({
          day,
          rate: dayMap[day] ? Math.round((dayMap[day].completed / dayMap[day].total) * 100) : 0,
        }));

        // Top habits by completion
        const habitCounts: Record<string, { title: string; icon: string; completed: number; total: number }> = {};
        habits.forEach((h) => {
          if (!habitCounts[h.title]) {
            habitCounts[h.title] = { title: h.title, icon: h.icon, completed: 0, total: 0 };
          }
          habitCounts[h.title].total += 1;
          if (h.completed) habitCounts[h.title].completed += 1;
        });

        const topHabits = Object.values(habitCounts)
          .map((h) => ({ ...h, rate: Math.round((h.completed / h.total) * 100) }))
          .sort((a, b) => b.rate - a.rate)
          .slice(0, 5);

        setData({
          completionRate,
          totalHabits: habits.length,
          completedHabits: completed.length,
          streak: 7,
          weeklyData,
          topHabits,
        });
      } else {
        setData({
          completionRate: 68,
          totalHabits: 18,
          completedHabits: 12,
          streak: 7,
          weeklyData: [
            { day: "Sun", rate: 100 },
            { day: "Mon", rate: 40 },
            { day: "Tue", rate: 55 },
            { day: "Wed", rate: 65 },
            { day: "Thu", rate: 50 },
            { day: "Fri", rate: 75 },
            { day: "Sat", rate: 90 },
          ],
          topHabits: [
            { title: "Morning meditation", icon: "🧘", rate: 95 },
            { title: "Read 20 pages", icon: "📖", rate: 85 },
            { title: "Drink 8 glasses", icon: "💧", rate: 78 },
            { title: "Exercise", icon: "💪", rate: 70 },
            { title: "Journal", icon: "✏️", rate: 60 },
          ],
        });
      }
    };
    fetchData();
  }, []);

  const accentColor = "#3B82F6";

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
              <TrendingUp className="w-5 h-5" style={{ color: accentColor }} />
              <h1 className="text-xl font-bold text-white">Habits Insights</h1>
            </div>
          </div>
        </div>

        <div className="px-4 space-y-4">
          {/* Main Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-gradient-to-br from-blue-500/20 to-transparent border border-blue-500/30 relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-30 bg-blue-500" />
            
            <div className="relative z-10">
              <p className="text-white/70 text-sm mb-1">Overall Completion</p>
              <div className="flex items-baseline gap-2">
                <p className="text-white text-4xl font-bold">{data.completionRate}%</p>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="w-4 h-4 text-blue-400" />
                <span className="text-blue-400 text-sm font-medium">+8% from last week</span>
              </div>

              {/* Progress bar */}
              <div className="mt-4">
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${data.completionRate}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                  />
                </div>
                <p className="text-white/50 text-xs mt-2">
                  {data.completedHabits} of {data.totalHabits} habits completed
                </p>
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
              <p className="text-2xl font-bold text-white">{data.streak} days</p>
              <p className="text-xs text-white/50">current streak</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="p-4 rounded-2xl bg-white/5 border border-white/10"
            >
              <Target className="w-5 h-5 text-green-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.completedHabits}</p>
              <p className="text-xs text-white/50">habits completed</p>
            </motion.div>
          </div>

          {/* Weekly Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-semibold mb-4">Weekly Performance</h3>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.weeklyData}>
                  <XAxis dataKey="day" tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis hide domain={[0, 100]} />
                  <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
                    {data.weeklyData.map((entry, index) => (
                      <Cell 
                        key={index} 
                        fill={entry.rate >= 70 ? "#60A5FA" : entry.rate >= 40 ? "#60A5FA80" : "#60A5FA40"} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Top Habits */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-400" />
              Top Performing Habits
            </h3>
            <div className="space-y-3">
              {data.topHabits.map((habit, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-lg">{habit.icon}</span>
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">{habit.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-400"
                          style={{ width: `${habit.rate}%` }}
                        />
                      </div>
                      <span className="text-white/60 text-xs w-10 text-right">{habit.rate}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Add Habit CTA */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/add-habit")}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-400 font-medium"
          >
            <CheckCircle2 className="w-5 h-5" />
            Add New Habit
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
            Export Habits Data
          </motion.button>
        </div>
      </div>
      <BottomNav />
    </MobileLayout>
  );
}
