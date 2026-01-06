import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, TrendingUp, Calendar, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  ResponsiveContainer 
} from "recharts";

const moodConfig = {
  drained: { emoji: "😔", label: "Drained", color: "#6A6D9E", value: 1 },
  tired: { emoji: "😴", label: "Tired", color: "#5C7CFA", value: 2 },
  okay: { emoji: "😊", label: "Okay", color: "#4CAF8C", value: 3 },
  good: { emoji: "😄", label: "Good", color: "#F2C94C", value: 4 },
  great: { emoji: "🌟", label: "Great", color: "#F2994A", value: 5 },
};

interface CheckIn {
  id: string;
  mood: string;
  energy_tags: string[];
  reflection: string | null;
  check_in_date: string;
  created_at: string;
}

export function MoodInsights() {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCheckIns = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsLoading(false);
        return;
      }

      const thirtyDaysAgo = subDays(new Date(), 30);
      
      const { data, error } = await supabase
        .from("check_ins")
        .select("*")
        .eq("user_id", user.id)
        .gte("check_in_date", format(thirtyDaysAgo, "yyyy-MM-dd"))
        .order("check_in_date", { ascending: true });

      if (!error && data) {
        setCheckIns(data);
      }
      setIsLoading(false);
    };

    fetchCheckIns();
  }, []);

  // Calculate stats
  const totalCheckIns = checkIns.length;
  const avgMoodValue = totalCheckIns > 0
    ? checkIns.reduce((sum, c) => sum + (moodConfig[c.mood as keyof typeof moodConfig]?.value || 3), 0) / totalCheckIns
    : 0;
  
  const moodTrend = (() => {
    if (checkIns.length < 7) return 0;
    const recentWeek = checkIns.slice(-7);
    const previousWeek = checkIns.slice(-14, -7);
    if (previousWeek.length === 0) return 0;
    
    const recentAvg = recentWeek.reduce((sum, c) => sum + (moodConfig[c.mood as keyof typeof moodConfig]?.value || 3), 0) / recentWeek.length;
    const prevAvg = previousWeek.reduce((sum, c) => sum + (moodConfig[c.mood as keyof typeof moodConfig]?.value || 3), 0) / previousWeek.length;
    
    return ((recentAvg - prevAvg) / prevAvg) * 100;
  })();

  // Most common mood
  const moodCounts = checkIns.reduce((acc, c) => {
    acc[c.mood] = (acc[c.mood] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const mostCommonMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "okay";
  const mostCommonMoodData = moodConfig[mostCommonMood as keyof typeof moodConfig];

  // Chart data - last 14 days
  const chartData = Array.from({ length: 14 }, (_, i) => {
    const date = subDays(new Date(), 13 - i);
    const dateStr = format(date, "yyyy-MM-dd");
    const checkIn = checkIns.find(c => c.check_in_date === dateStr);
    
    return {
      day: format(date, "EEE"),
      value: checkIn ? moodConfig[checkIn.mood as keyof typeof moodConfig]?.value || 3 : null,
      mood: checkIn?.mood || null,
    };
  }).filter(d => d.value !== null);

  // Recent check-ins
  const recentCheckIns = [...checkIns].reverse().slice(0, 5);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-40 rounded-3xl bg-white/5 animate-pulse" />
        <div className="h-32 rounded-3xl bg-white/5 animate-pulse" />
      </div>
    );
  }

  if (totalCheckIns === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 text-center"
      >
        <Heart className="w-12 h-12 mx-auto mb-4 text-[hsl(330,81%,60%)] opacity-50" />
        <h3 className="text-white font-semibold mb-2">No check-ins yet</h3>
        <p className="text-muted-foreground text-sm">
          Start tracking your mood to see insights here.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Main Stats Card */}
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: `linear-gradient(135deg, ${mostCommonMoodData.color}20 0%, ${mostCommonMoodData.color}05 100%)`,
          borderColor: `${mostCommonMoodData.color}40`
        }}
      >
        <div 
          className="absolute top-0 right-0 w-40 h-40 blur-3xl opacity-20"
          style={{ background: mostCommonMoodData.color }}
        />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div 
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `${mostCommonMoodData.color}30` }}
            >
              <Heart className="w-4 h-4" style={{ color: mostCommonMoodData.color }} />
            </div>
            <span className="font-semibold text-lg" style={{ color: mostCommonMoodData.color }}>
              Mood
            </span>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-3xl">{mostCommonMoodData.emoji}</span>
                <p className="text-white text-2xl font-bold">{mostCommonMoodData.label}</p>
              </div>
              <p className="text-muted-foreground text-sm">Most common mood</p>
            </div>
            {moodTrend !== 0 && (
              <div className="flex items-center gap-1">
                <TrendingUp className={`w-4 h-4 ${moodTrend > 0 ? "text-[hsl(142,71%,45%)]" : "text-warning"}`} />
                <span className={`font-semibold ${moodTrend > 0 ? "text-[hsl(142,71%,45%)]" : "text-warning"}`}>
                  {moodTrend > 0 ? "+" : ""}{moodTrend.toFixed(0)}%
                </span>
                <span className="text-muted-foreground text-xs">vs last week</span>
              </div>
            )}
          </div>

          {/* Mood Chart */}
          {chartData.length > 3 && (
            <div className="h-32 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={mostCommonMoodData.color} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={mostCommonMoodData.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="day" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 10 }}
                  />
                  <YAxis hide domain={[1, 5]} />
                  <Area 
                    type="monotone"
                    dataKey="value" 
                    stroke={mostCommonMoodData.color}
                    strokeWidth={3}
                    fill="url(#moodGradient)"
                    connectNulls
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 rounded-2xl bg-white/5 border border-white/10"
        >
          <Calendar className="w-5 h-5 text-[hsl(217,91%,60%)] mb-2" />
          <p className="text-white font-bold text-xl">{totalCheckIns}</p>
          <p className="text-muted-foreground text-xs">Check-ins this month</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-4 rounded-2xl bg-white/5 border border-white/10"
        >
          <Sparkles className="w-5 h-5 text-[hsl(45,93%,58%)] mb-2" />
          <p className="text-white font-bold text-xl">{avgMoodValue.toFixed(1)}</p>
          <p className="text-muted-foreground text-xs">Average mood score</p>
        </motion.div>
      </div>

      {/* Recent Check-ins */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Heart className="w-4 h-4 text-[hsl(330,81%,60%)]" />
          Recent Check-ins
        </h3>
        
        <div className="space-y-3">
          {recentCheckIns.map((checkIn) => {
            const moodData = moodConfig[checkIn.mood as keyof typeof moodConfig];
            return (
              <div
                key={checkIn.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10"
              >
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: `${moodData?.color}20` }}
                >
                  <span className="text-xl">{moodData?.emoji}</span>
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium text-sm">{moodData?.label}</p>
                  <p className="text-muted-foreground text-xs">
                    {format(new Date(checkIn.check_in_date), "MMM d, yyyy")}
                  </p>
                </div>
                {checkIn.reflection && (
                  <span className="text-xs text-muted-foreground bg-white/5 px-2 py-1 rounded-full">
                    "{checkIn.reflection}"
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
