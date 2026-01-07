import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import {
  ChevronLeft,
  Brain,
  TrendingUp,
  ExternalLink,
  Calendar,
  Sparkles,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays } from "date-fns";

const moodConfig: Record<string, { emoji: string; label: string; color: string; value: number }> = {
  drained: { emoji: "😩", label: "Drained", color: "#6A6D9E", value: 1 },
  low: { emoji: "😔", label: "Low", color: "#8B87A6", value: 2 },
  okay: { emoji: "😌", label: "Okay", color: "#4CAF8C", value: 3 },
  good: { emoji: "😊", label: "Good", color: "#22C55E", value: 4 },
  great: { emoji: "🌟", label: "Great", color: "#F2994A", value: 5 },
};

export default function MoodInsightDetail() {
  const navigate = useNavigate();
  const [data, setData] = useState<{
    avgMood: number;
    totalCheckIns: number;
    moodDistribution: any[];
    trendData: any[];
    recentCheckIns: any[];
    mostCommonMood: string;
  }>({
    avgMood: 3.8,
    totalCheckIns: 24,
    moodDistribution: [],
    trendData: [],
    recentCheckIns: [],
    mostCommonMood: "good",
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const thirtyDaysAgo = subDays(new Date(), 30);
      const { data: checkIns } = await supabase
        .from("check_ins")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("check_in_date", format(thirtyDaysAgo, "yyyy-MM-dd"))
        .order("check_in_date", { ascending: true });

      if (checkIns && checkIns.length > 0) {
        // Calculate average mood
        const moodSum = checkIns.reduce((sum, c) => sum + (moodConfig[c.mood]?.value || 3), 0);
        const avgMood = moodSum / checkIns.length;

        // Mood distribution
        const moodCounts: Record<string, number> = {};
        checkIns.forEach((c) => {
          moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
        });

        const moodDistribution = Object.entries(moodCounts).map(([mood, count]) => ({
          mood,
          count,
          ...moodConfig[mood],
        }));

        // Most common mood
        const mostCommonMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "okay";

        // Trend data (last 14 days)
        const trendData = checkIns.slice(-14).map((c) => ({
          date: format(new Date(c.check_in_date), "MM/dd"),
          value: moodConfig[c.mood]?.value || 3,
        }));

        // Recent check-ins
        const recentCheckIns = checkIns.slice(-5).reverse().map((c) => ({
          date: format(new Date(c.check_in_date), "MMM dd"),
          mood: c.mood,
          reflection: c.reflection,
          ...moodConfig[c.mood],
        }));

        setData({
          avgMood: Math.round(avgMood * 10) / 10,
          totalCheckIns: checkIns.length,
          moodDistribution,
          trendData,
          recentCheckIns,
          mostCommonMood,
        });
      } else {
        // Mock data
        setData({
          avgMood: 3.8,
          totalCheckIns: 24,
          moodDistribution: [
            { mood: "great", count: 6, ...moodConfig.great },
            { mood: "good", count: 10, ...moodConfig.good },
            { mood: "okay", count: 5, ...moodConfig.okay },
            { mood: "low", count: 2, ...moodConfig.low },
            { mood: "drained", count: 1, ...moodConfig.drained },
          ],
          trendData: [
            { date: "01/01", value: 3 },
            { date: "01/02", value: 4 },
            { date: "01/03", value: 4 },
            { date: "01/04", value: 3 },
            { date: "01/05", value: 5 },
            { date: "01/06", value: 4 },
            { date: "01/07", value: 4 },
          ],
          recentCheckIns: [
            { date: "Jan 07", mood: "good", reflection: "Had a productive day", ...moodConfig.good },
            { date: "Jan 06", mood: "great", reflection: "Feeling energized!", ...moodConfig.great },
            { date: "Jan 05", mood: "okay", reflection: null, ...moodConfig.okay },
          ],
          mostCommonMood: "good",
        });
      }
    };
    fetchData();
  }, []);

  const accentColor = "#EAB308";
  const commonMoodData = moodConfig[data.mostCommonMood];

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
              <Brain className="w-5 h-5" style={{ color: accentColor }} />
              <h1 className="text-xl font-bold text-white">Mood Insights</h1>
            </div>
          </div>
        </div>

        <div className="px-4 space-y-4">
          {/* Main Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-gradient-to-br from-yellow-500/20 to-transparent border border-yellow-500/30 relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-30 bg-yellow-500" />
            
            <div className="relative z-10">
              <p className="text-white/70 text-sm mb-2">Most Common Mood</p>
              <div className="flex items-center gap-4">
                <span className="text-5xl">{commonMoodData?.emoji}</span>
                <div>
                  <p className="text-white text-2xl font-bold">{commonMoodData?.label}</p>
                  <p className="text-white/50 text-sm">Average: {data.avgMood}/5</p>
                </div>
              </div>

              <div className="h-24 mt-4 -mx-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.trendData}>
                    <defs>
                      <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FACC15" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#FACC15" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" tick={{ fill: "#8B87A6", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis hide domain={[1, 5]} />
                    <Area type="monotone" dataKey="value" stroke="#FACC15" strokeWidth={2} fill="url(#moodGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-4 rounded-2xl bg-white/5 border border-white/10"
            >
              <Calendar className="w-5 h-5 text-yellow-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.totalCheckIns}</p>
              <p className="text-xs text-white/50">check-ins this month</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="p-4 rounded-2xl bg-white/5 border border-white/10"
            >
              <TrendingUp className="w-5 h-5 text-green-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.avgMood}/5</p>
              <p className="text-xs text-white/50">average mood</p>
            </motion.div>
          </div>

          {/* Mood Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-semibold mb-4">Mood Distribution</h3>
            <div className="flex items-center gap-4">
              <div className="w-28 h-28 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.moodDistribution}
                      innerRadius={30}
                      outerRadius={50}
                      dataKey="count"
                      startAngle={90}
                      endAngle={-270}
                      strokeWidth={0}
                    >
                      {data.moodDistribution.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl">{commonMoodData?.emoji}</span>
                </div>
              </div>
              <div className="flex-1 space-y-2">
                {data.moodDistribution.slice(0, 4).map((mood, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-lg">{mood.emoji}</span>
                    <span className="text-white/60 text-sm flex-1">{mood.label}</span>
                    <span className="text-white text-sm font-medium">{mood.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Recent Check-ins */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              Recent Check-ins
            </h3>
            <div className="space-y-3">
              {data.recentCheckIns.map((entry, i) => (
                <div key={i} className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0">
                  <span className="text-2xl">{entry.emoji}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-white font-medium text-sm">{entry.label}</p>
                      <p className="text-white/40 text-xs">{entry.date}</p>
                    </div>
                    {entry.reflection && (
                      <p className="text-white/50 text-xs mt-1 line-clamp-2">{entry.reflection}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Check-in CTA */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/check-in")}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 font-medium"
          >
            <Brain className="w-5 h-5" />
            New Check-in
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
            Export Mood Data
          </motion.button>
        </div>
      </div>
      <BottomNav />
    </MobileLayout>
  );
}
