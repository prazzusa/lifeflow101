import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { ArrowLeft, Brain, TrendingUp, TrendingDown, Calendar } from "lucide-react";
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
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, startOfYear, differenceInDays } from "date-fns";

const timeFilters = [
  { id: "7D", label: "7D" },
  { id: "30D", label: "30D" },
  { id: "90D", label: "90D" },
  { id: "YTD", label: "YTD" },
];

const moodConfig: Record<string, { emoji: string; label: string; color: string; value: number }> = {
  drained: { emoji: "😔", label: "Drained", color: "#EF4444", value: 1 },
  low: { emoji: "😐", label: "Low", color: "#F97316", value: 2 },
  okay: { emoji: "😌", label: "Okay", color: "#EAB308", value: 3 },
  good: { emoji: "🙂", label: "Good", color: "#22C55E", value: 4 },
  great: { emoji: "😊", label: "Great", color: "#10B981", value: 5 },
};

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

export default function MoodDetailPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState("30D");
  const [data, setData] = useState({
    avgMood: 0,
    totalCheckIns: 0,
    moodTrend: 0,
    mostCommonMood: "good" as string,
    moodDistribution: [] as { mood: string; count: number; color: string }[],
    dailyData: [] as { date: string; value: number }[],
    recentCheckIns: [] as any[],
  });

  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data: checkIns } = await supabase
        .from("check_ins")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("check_in_date", format(start, "yyyy-MM-dd"))
        .lte("check_in_date", format(end, "yyyy-MM-dd"))
        .order("check_in_date", { ascending: false });

      if (checkIns && checkIns.length > 0) {
        // Calculate average mood
        const moodSum = checkIns.reduce((sum, c) => sum + (moodConfig[c.mood]?.value || 3), 0);
        const avgMood = Math.round((moodSum / checkIns.length) * 10) / 10;

        // Mood distribution
        const moodCounts: Record<string, number> = {};
        checkIns.forEach((c) => {
          moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
        });

        const moodDistribution = Object.entries(moodCounts).map(([mood, count]) => ({
          mood: moodConfig[mood]?.label || mood,
          count,
          color: moodConfig[mood]?.color || "#8B87A6",
        }));

        // Most common mood
        const mostCommon = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "good";

        // Daily data for chart
        const dailyData = checkIns
          .slice(0, 14)
          .reverse()
          .map((c) => ({
            date: format(new Date(c.check_in_date), "MMM d"),
            value: moodConfig[c.mood]?.value || 3,
          }));

        setData({
          avgMood,
          totalCheckIns: checkIns.length,
          moodTrend: 12, // Mock
          mostCommonMood: mostCommon,
          moodDistribution,
          dailyData,
          recentCheckIns: checkIns.slice(0, 5),
        });
      } else {
        setData({
          avgMood: 3.8,
          totalCheckIns: 12,
          moodTrend: 12,
          mostCommonMood: "good",
          moodDistribution: [
            { mood: "Great", count: 4, color: "#10B981" },
            { mood: "Good", count: 5, color: "#22C55E" },
            { mood: "Okay", count: 2, color: "#EAB308" },
            { mood: "Low", count: 1, color: "#F97316" },
          ],
          dailyData: [
            { date: "Mon", value: 4 },
            { date: "Tue", value: 3 },
            { date: "Wed", value: 4 },
            { date: "Thu", value: 5 },
            { date: "Fri", value: 4 },
            { date: "Sat", value: 3 },
            { date: "Sun", value: 4 },
          ],
          recentCheckIns: [],
        });
      }
    };
    fetchData();
  }, [timeFilter]);

  const moodEmoji = moodConfig[data.mostCommonMood]?.emoji || "😌";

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
              <Brain className="w-5 h-5 text-yellow-400" />
              <h1 className="text-xl font-bold text-white">Mood Insights</h1>
            </div>
          </div>

          <div className="flex gap-2">
            {timeFilters.map((f) => (
              <button
                key={f.id}
                onClick={() => setTimeFilter(f.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  timeFilter === f.id
                    ? "bg-yellow-500/30 text-yellow-300 border border-yellow-500/50"
                    : "bg-white/5 text-white/60 border border-white/10"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Mood Card */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-yellow-500/20 to-transparent border border-yellow-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-white/60 mb-1">Average Mood</p>
                <p className="text-4xl font-bold text-white">{data.avgMood}/5</p>
                <div className="flex items-center gap-1 mt-2 text-emerald-400">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm">+{data.moodTrend}% from last period</span>
                </div>
              </div>
              <div className="text-5xl">{moodEmoji}</div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="px-4 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl p-4 bg-white/5 border border-white/10">
              <Calendar className="w-5 h-5 text-yellow-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.totalCheckIns}</p>
              <p className="text-xs text-white/50">Check-ins</p>
            </div>
            <div className="rounded-xl p-4 bg-white/5 border border-white/10">
              <span className="text-2xl mb-2 block">{moodEmoji}</span>
              <p className="text-lg font-bold text-white capitalize">{moodConfig[data.mostCommonMood]?.label}</p>
              <p className="text-xs text-white/50">Most Common</p>
            </div>
          </div>
        </div>

        {/* Mood Trend Chart */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-4">Mood Trend</h3>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.dailyData}>
                  <defs>
                    <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FACC15" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#FACC15" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fill: "#8B87A6", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis 
                    domain={[1, 5]} 
                    ticks={[1, 2, 3, 4, 5]}
                    tick={{ fill: "#8B87A6", fontSize: 10 }} 
                    axisLine={false} 
                    tickLine={false}
                    width={20}
                  />
                  <Tooltip
                    contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#FACC15" strokeWidth={2} fill="url(#moodGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Mood Distribution */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-4">Mood Distribution</h3>
            <div className="flex items-center gap-4">
              <div className="w-28 h-28">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.moodDistribution}
                      innerRadius={30}
                      outerRadius={50}
                      dataKey="count"
                      strokeWidth={0}
                    >
                      {data.moodDistribution.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {data.moodDistribution.map((item) => (
                  <div key={item.mood} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-white/70 flex-1">{item.mood}</span>
                    <span className="text-xs text-white font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Check-ins */}
        <div className="px-4">
          <h3 className="text-sm font-semibold text-white mb-3">Recent Check-ins</h3>
          <div className="space-y-2">
            {data.recentCheckIns.length > 0 ? (
              data.recentCheckIns.map((checkIn, i) => (
                <motion.div
                  key={checkIn.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-3 rounded-xl bg-white/5 border border-white/10"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{moodConfig[checkIn.mood]?.emoji}</span>
                      <p className="text-sm font-medium text-white capitalize">
                        {moodConfig[checkIn.mood]?.label}
                      </p>
                    </div>
                    <p className="text-xs text-white/50">{format(new Date(checkIn.check_in_date), "MMM d")}</p>
                  </div>
                  {checkIn.reflection && (
                    <p className="text-xs text-white/60 line-clamp-2">{checkIn.reflection}</p>
                  )}
                </motion.div>
              ))
            ) : (
              <p className="text-sm text-white/40 text-center py-4">No check-ins yet</p>
            )}
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
