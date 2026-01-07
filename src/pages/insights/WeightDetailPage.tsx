import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { ArrowLeft, Scale, TrendingDown, TrendingUp, Target, Calendar } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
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

export default function WeightDetailPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState("30D");
  const [data, setData] = useState({
    startWeight: 0,
    currentWeight: 0,
    change: 0,
    lowestWeight: 0,
    highestWeight: 0,
    avgWeight: 0,
    chartData: [] as { date: string; weight: number }[],
    recentLogs: [] as any[],
  });

  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data: logs } = await supabase
        .from("weight_logs")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("log_date", format(start, "yyyy-MM-dd"))
        .lte("log_date", format(end, "yyyy-MM-dd"))
        .order("log_date", { ascending: true });

      if (logs && logs.length > 0) {
        const weights = logs.map((l) => l.weight_value);
        const startWeight = logs[0].weight_value;
        const currentWeight = logs[logs.length - 1].weight_value;

        const chartData = logs.map((log) => ({
          date: format(new Date(log.log_date), "MMM d"),
          weight: log.weight_value,
        }));

        setData({
          startWeight,
          currentWeight,
          change: currentWeight - startWeight,
          lowestWeight: Math.min(...weights),
          highestWeight: Math.max(...weights),
          avgWeight: Math.round((weights.reduce((a, b) => a + b, 0) / weights.length) * 10) / 10,
          chartData,
          recentLogs: logs.slice(-5).reverse(),
        });
      } else {
        setData({
          startWeight: 186.3,
          currentWeight: 183.2,
          change: -3.1,
          lowestWeight: 182.8,
          highestWeight: 186.5,
          avgWeight: 184.2,
          chartData: [
            { date: "Jan 1", weight: 186.3 },
            { date: "Jan 8", weight: 185.8 },
            { date: "Jan 15", weight: 185.2 },
            { date: "Jan 22", weight: 184.5 },
            { date: "Jan 29", weight: 183.8 },
            { date: "Feb 5", weight: 183.2 },
          ],
          recentLogs: [],
        });
      }
    };
    fetchData();
  }, [timeFilter]);

  const isLoss = data.change <= 0;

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
              <Scale className="w-5 h-5 text-violet-400" />
              <h1 className="text-xl font-bold text-white">Weight Insights</h1>
            </div>
          </div>

          <div className="flex gap-2">
            {timeFilters.map((f) => (
              <button
                key={f.id}
                onClick={() => setTimeFilter(f.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  timeFilter === f.id
                    ? "bg-violet-500/30 text-violet-300 border border-violet-500/50"
                    : "bg-white/5 text-white/60 border border-white/10"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Current Weight Card */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-500/20 to-transparent border border-violet-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-white/60 mb-1">Current Weight</p>
                <p className="text-4xl font-bold text-white">{data.currentWeight}</p>
                <p className="text-sm text-white/50">lbs</p>
              </div>
              <div className="text-right">
                <div className={`flex items-center gap-1 ${isLoss ? "text-emerald-400" : "text-rose-400"}`}>
                  {isLoss ? <TrendingDown className="w-5 h-5" /> : <TrendingUp className="w-5 h-5" />}
                  <span className="text-xl font-bold">{Math.abs(data.change).toFixed(1)}</span>
                </div>
                <p className="text-xs text-white/50">{isLoss ? "lost" : "gained"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="px-4 mb-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl p-3 bg-white/5 border border-white/10 text-center">
              <p className="text-lg font-bold text-white">{data.startWeight}</p>
              <p className="text-[10px] text-white/50">Start</p>
            </div>
            <div className="rounded-xl p-3 bg-white/5 border border-white/10 text-center">
              <p className="text-lg font-bold text-emerald-400">{data.lowestWeight}</p>
              <p className="text-[10px] text-white/50">Lowest</p>
            </div>
            <div className="rounded-xl p-3 bg-white/5 border border-white/10 text-center">
              <p className="text-lg font-bold text-white">{data.avgWeight}</p>
              <p className="text-[10px] text-white/50">Average</p>
            </div>
          </div>
        </div>

        {/* Weight Trend Chart */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-4">Weight Trend</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.chartData}>
                  <XAxis dataKey="date" tick={{ fill: "#8B87A6", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis 
                    domain={['dataMin - 2', 'dataMax + 2']} 
                    tick={{ fill: "#8B87A6", fontSize: 10 }} 
                    axisLine={false} 
                    tickLine={false}
                    width={35}
                  />
                  <Tooltip
                    contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <ReferenceLine y={data.avgWeight} stroke="#8B87A6" strokeDasharray="3 3" />
                  <Line 
                    type="monotone" 
                    dataKey="weight" 
                    stroke="#A78BFA" 
                    strokeWidth={2} 
                    dot={{ fill: "#A78BFA", r: 3 }}
                    activeDot={{ r: 5, fill: "#8B5CF6" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-white/40 text-center mt-2">Dashed line = average weight</p>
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
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-violet-400" />
                    <p className="text-sm text-white/70">{format(new Date(log.log_date), "MMM d, yyyy")}</p>
                  </div>
                  <p className="text-sm font-bold text-white">{log.weight_value} lbs</p>
                </motion.div>
              ))
            ) : (
              <p className="text-sm text-white/40 text-center py-4">No weight entries yet</p>
            )}
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
